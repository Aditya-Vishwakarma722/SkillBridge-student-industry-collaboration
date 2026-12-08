package com.skillbridge.backend.proctoring.service;

import com.skillbridge.backend.assessment.entity.AssessmentSession;
import com.skillbridge.backend.assessment.repository.AssessmentSessionRepository;
import com.skillbridge.backend.common.exception.AccountBannedException;
import com.skillbridge.backend.common.exception.ResourceNotFoundException;
import com.skillbridge.backend.common.exception.UnauthorizedActionException;
import com.skillbridge.backend.proctoring.dto.request.ProctorEventRequest;
import com.skillbridge.backend.proctoring.dto.response.ViolationStatusResponse;
import com.skillbridge.backend.proctoring.dto.response.ViolationStatusResponse.ViolationLogItem;
import com.skillbridge.backend.proctoring.entity.ViolationLog;
import com.skillbridge.backend.proctoring.repository.ViolationLogRepository;
import com.skillbridge.backend.student.entity.Student;
import com.skillbridge.backend.student.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class ProctoringService {

    private final StudentRepository studentRepository;
    private final ViolationLogRepository violationLogRepository;
    private final AssessmentSessionRepository sessionRepository;
    private final int maxWarningsPerExam;
    private final int banThresholdPoints;

    public ProctoringService(StudentRepository studentRepository,
                             ViolationLogRepository violationLogRepository,
                             AssessmentSessionRepository sessionRepository,
                             @Value("${skillbridge.proctoring.max-warnings-per-exam:5}") int maxWarningsPerExam,
                             @Value("${skillbridge.proctoring.ban-threshold-points:10}") int banThresholdPoints) {
        this.studentRepository = studentRepository;
        this.violationLogRepository = violationLogRepository;
        this.sessionRepository = sessionRepository;
        this.maxWarningsPerExam = maxWarningsPerExam;
        this.banThresholdPoints = banThresholdPoints;
    }

    @Transactional(readOnly = true)
    public void ensureStudentNotBanned(String studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));
        if (student.isBanned() || student.getViolationsCount() >= banThresholdPoints) {
            throw new AccountBannedException(
                    "Account suspended at " + student.getViolationsCount() + "/" + banThresholdPoints + " cheat restriction points — requires Institute approval.",
                    student.getViolationsCount()
            );
        }
    }

    @Transactional(readOnly = true)
    public ViolationStatusResponse getStatus(String studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));
        return toStatusResponse(student, 0, false);
    }

    @Transactional
    public ViolationStatusResponse recordEvent(String studentId, ProctorEventRequest req) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));

        String eventType = req.eventType().trim().toUpperCase(Locale.ROOT);
        String domain = req.domain() != null && !req.domain().isBlank() ? req.domain().trim() : "Assessment";
        String reason = req.details() != null && !req.details().isBlank()
                ? req.details().trim()
                : "Proctoring event: " + eventType;

        if ("WARNINGS_EXHAUSTED".equals(eventType) || "CHEAT_POINT".equals(eventType)) {
            if (req.sessionId() != null && !req.sessionId().isBlank()) {
                sessionRepository.findById(req.sessionId()).ifPresent(session -> {
                    if (session.getStudentId().equals(studentId)) {
                        session.setWarningsCount(maxWarningsPerExam);
                        session.setStatus("TERMINATED_CHEAT");
                        sessionRepository.save(session);
                    }
                });
            }
            return addCheatPointInternal(student, req.sessionId(), domain, reason, maxWarningsPerExam, true);
        }

        if (req.sessionId() != null && !req.sessionId().isBlank()) {
            AssessmentSession session = sessionRepository.findById(req.sessionId())
                    .orElseThrow(() -> new ResourceNotFoundException("Assessment session not found: " + req.sessionId()));
            if (!session.getStudentId().equals(studentId)) {
                throw new UnauthorizedActionException("Cannot log proctoring warning for another student's session.");
            }
            if (!"ACTIVE".equals(session.getStatus())) {
                return toStatusResponse(student, session.getWarningsCount(), true);
            }

            int nextWarnings = session.getWarningsCount() + 1;
            session.setWarningsCount(nextWarnings);

            if (nextWarnings >= maxWarningsPerExam) {
                session.setStatus("TERMINATED_CHEAT");
                sessionRepository.save(session);
                String exhaustedReason = req.details() != null && !req.details().isBlank()
                        ? req.details().trim()
                        : "Tab/Window Switch (" + maxWarningsPerExam + " Warnings Exhausted)";
                return addCheatPointInternal(student, session.getId(), session.getDomainName(), exhaustedReason, nextWarnings, true);
            }

            sessionRepository.save(session);
            return toStatusResponse(student, nextWarnings, false);
        }

        return addCheatPointInternal(student, null, domain, reason, 0, false);
    }

    @Transactional
    public ViolationStatusResponse unbanStudent(String studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));
        student.setViolationsCount(0);
        student.setBanned(false);
        student.setBanStatus(null);
        studentRepository.save(student);

        ViolationLog log = new ViolationLog();
        log.setId("vlog_" + UUID.randomUUID().toString().substring(0, 8));
        log.setStudentId(studentId);
        log.setDomainName("Institute Admin");
        log.setReason("Account unbanned & restriction points cleared by Institute");
        log.setCountAtEvent(0);
        log.setOccurredAt(Instant.now());
        violationLogRepository.save(log);

        return toStatusResponse(student, 0, false);
    }

    @Transactional
    public ViolationStatusResponse resetDemoCheats(String studentId) {
        Student student = studentRepository.findByIdWithUser(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));
        boolean demo = student.isDemo()
                || "std_rahul".equals(student.getId())
                || "student@gmail.com".equalsIgnoreCase(student.getUser().getEmail());
        if (!demo) {
            throw new UnauthorizedActionException("Cheat restriction reset is only permitted on the Demo Student Account.");
        }

        student.setViolationsCount(0);
        student.setBanned(false);
        student.setBanStatus(null);
        studentRepository.save(student);

        ViolationLog log = new ViolationLog();
        log.setId("vlog_" + UUID.randomUUID().toString().substring(0, 8));
        log.setStudentId(studentId);
        log.setDomainName("Demo Account Reset");
        log.setReason("Demo account cheat restriction counter reset to 0");
        log.setCountAtEvent(0);
        log.setOccurredAt(Instant.now());
        violationLogRepository.save(log);

        return toStatusResponse(student, 0, false);
    }

    private ViolationStatusResponse addCheatPointInternal(Student student,
                                                          String sessionId,
                                                          String domain,
                                                          String reason,
                                                          int sessionWarnings,
                                                          boolean sessionTerminated) {
        int nextViolations = student.getViolationsCount() + 1;
        student.setViolationsCount(nextViolations);
        boolean banned = nextViolations >= banThresholdPoints;
        student.setBanned(banned);
        student.setBanStatus(banned
                ? "Account Banned — Contact your Institute to unban"
                : null);
        studentRepository.save(student);

        ViolationLog log = new ViolationLog();
        log.setId("vlog_" + UUID.randomUUID().toString().substring(0, 8));
        log.setStudentId(student.getId());
        log.setSessionId(sessionId);
        log.setDomainName(domain);
        log.setReason(reason);
        log.setCountAtEvent(nextViolations);
        log.setOccurredAt(Instant.now());
        violationLogRepository.save(log);

        return toStatusResponse(student, sessionWarnings, sessionTerminated);
    }

    private ViolationStatusResponse toStatusResponse(Student student, int sessionWarnings, boolean sessionTerminated) {
        boolean isBanned = student.isBanned() || student.getViolationsCount() >= banThresholdPoints;
        List<ViolationLogItem> logs = violationLogRepository.findByStudentIdOrderByOccurredAtDesc(student.getId())
                .stream()
                .map(l -> new ViolationLogItem(
                        l.getId(),
                        l.getSessionId(),
                        l.getDomainName(),
                        l.getReason(),
                        l.getCountAtEvent(),
                        l.getOccurredAt()
                ))
                .toList();

        return new ViolationStatusResponse(
                student.getViolationsCount(),
                banThresholdPoints,
                isBanned,
                student.isDemo(),
                isBanned ? (student.getBanStatus() != null ? student.getBanStatus() : "Account Banned — Contact your Institute to unban") : null,
                sessionWarnings,
                maxWarningsPerExam,
                sessionTerminated,
                logs
        );
    }
}
