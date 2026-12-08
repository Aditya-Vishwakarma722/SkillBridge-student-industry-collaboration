package com.skillbridge.backend.application.service;

import com.skillbridge.backend.application.dto.response.ApplicationResponse;
import com.skillbridge.backend.application.entity.Application;
import com.skillbridge.backend.application.repository.ApplicationRepository;
import com.skillbridge.backend.common.exception.BusinessRuleException;
import com.skillbridge.backend.common.exception.ResourceNotFoundException;
import com.skillbridge.backend.common.exception.SkillGapException;
import com.skillbridge.backend.common.exception.UnauthorizedActionException;
import com.skillbridge.backend.company.service.AtsWebhookService;
import com.skillbridge.backend.opportunity.dto.response.EligibilityResponse;
import com.skillbridge.backend.opportunity.dto.response.SkillGapItemDto;
import com.skillbridge.backend.opportunity.entity.Opportunity;
import com.skillbridge.backend.opportunity.repository.OpportunityRepository;
import com.skillbridge.backend.opportunity.service.EligibilityEngineService;
import com.skillbridge.backend.opportunity.service.OpportunityService;
import com.skillbridge.backend.proctoring.service.ProctoringService;
import com.skillbridge.backend.student.entity.Student;
import com.skillbridge.backend.student.repository.StudentRepository;
import com.skillbridge.backend.student.service.StudentService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final OpportunityRepository opportunityRepository;
    private final StudentRepository studentRepository;
    private final StudentService studentService;
    private final OpportunityService opportunityService;
    private final EligibilityEngineService eligibilityEngine;
    private final ProctoringService proctoringService;
    private final OfferService offerService;
    private final AtsWebhookService atsWebhookService;
    private final ObjectMapper objectMapper;

    public ApplicationService(ApplicationRepository applicationRepository,
                              OpportunityRepository opportunityRepository,
                              StudentRepository studentRepository,
                              StudentService studentService,
                              OpportunityService opportunityService,
                              EligibilityEngineService eligibilityEngine,
                              ProctoringService proctoringService,
                              OfferService offerService,
                              AtsWebhookService atsWebhookService,
                              ObjectMapper objectMapper) {
        this.applicationRepository = applicationRepository;
        this.opportunityRepository = opportunityRepository;
        this.studentRepository = studentRepository;
        this.studentService = studentService;
        this.opportunityService = opportunityService;
        this.eligibilityEngine = eligibilityEngine;
        this.proctoringService = proctoringService;
        this.offerService = offerService;
        this.atsWebhookService = atsWebhookService;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public ApplicationResponse apply(String studentId, String opportunityId) {
        proctoringService.ensureStudentNotBanned(studentId);

        Student student = studentRepository.findByIdWithUser(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));
        Opportunity opp = opportunityRepository.findById(opportunityId)
                .orElseThrow(() -> new ResourceNotFoundException("Opportunity not found: " + opportunityId));

        if (!opp.isActive()) {
            throw new BusinessRuleException("This opportunity is no longer accepting applications.");
        }
        if (applicationRepository.existsByStudentIdAndOpportunityId(studentId, opportunityId)) {
            throw new BusinessRuleException("You have already submitted an application for this opportunity.");
        }

        Map<String, Integer> studentSkills = studentService.getSkillMap(studentId);
        Map<String, Integer> requiredSkills = opportunityService.toSkillMap(opp);
        EligibilityResponse eval = eligibilityEngine.evaluate(studentSkills, requiredSkills);

        if (!eval.eligible()) {
            List<Map<String, Object>> gapMaps = eval.gaps().stream()
                    .map(g -> {
                        Map<String, Object> m = new LinkedHashMap<>();
                        m.put("skill", g.skill());
                        m.put("currentScore", g.currentScore());
                        m.put("requiredScore", g.requiredScore());
                        m.put("gap", g.gap());
                        return m;
                    })
                    .toList();
            throw new SkillGapException(
                    "Skill gap detected! Complete the recommended skill assessment to qualify for this role.",
                    eval.matchPercentage(),
                    gapMaps
            );
        }

        Application app = new Application();
        app.setId("app_" + UUID.randomUUID().toString().substring(0, 8));
        app.setStudentId(studentId);
        app.setOpportunityId(opportunityId);
        app.setMatchScore(eval.matchPercentage());
        app.setStatus("Screening");
        app.setScreeningTotal(20);
        app.setResumeUnlocked(false);
        app.setAppliedDate(LocalDate.now().toString());
        app.setSkillScoresSnapshotJson(objectMapper.writeValueAsString(studentSkills));

        Application saved = applicationRepository.save(app);
        return toResponse(saved, student, opp);
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> listForStudent(String studentId) {
        Student student = studentRepository.findByIdWithUser(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));
        return applicationRepository.findByStudentIdOrderByCreatedAtDesc(studentId).stream()
                .map(a -> toResponse(a, student, opportunityRepository.findById(a.getOpportunityId()).orElse(null)))
                .toList();
    }

    @Transactional
    public ApplicationResponse updateStatus(String companyId, String applicationId, String newStatus) {
        Application app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found: " + applicationId));
        Opportunity opp = opportunityRepository.findById(app.getOpportunityId())
                .orElseThrow(() -> new ResourceNotFoundException("Opportunity not found: " + app.getOpportunityId()));
        if (!opp.getCompanyId().equals(companyId)) {
            throw new UnauthorizedActionException("You cannot update an application for another company's listing.");
        }

        String normalizedStatus = normalizeStatus(newStatus);
        app.setStatus(normalizedStatus);
        if ("Shortlisted".equalsIgnoreCase(normalizedStatus) || "Selected".equalsIgnoreCase(normalizedStatus)) {
            app.setResumeUnlocked(true);
        }
        Application saved = applicationRepository.save(app);

        Student student = studentRepository.findByIdWithUser(app.getStudentId()).orElse(null);
        if ("Selected".equalsIgnoreCase(normalizedStatus)) {
            offerService.issueOfferForApplication(saved, opp);
        }
        if ("Shortlisted".equalsIgnoreCase(normalizedStatus) || "Selected".equalsIgnoreCase(normalizedStatus)) {
            atsWebhookService.dispatchApplicationEvent(
                    opp.getCompanyId(),
                    "APPLICATION_" + normalizedStatus.toUpperCase(),
                    saved.getId(),
                    saved.getStudentId(),
                    student != null ? student.getUser().getFullName() : "",
                    opp.getTitle(),
                    saved.getMatchScore(),
                    saved.getScreeningScore(),
                    saved.isResumeUnlocked()
            );
        }

        return toResponse(saved, student, opp);
    }

    public ApplicationResponse toResponse(Application a, Student student, Opportunity opp) {
        Map<String, Integer> snapshot = Map.of();
        if (a.getSkillScoresSnapshotJson() != null && !a.getSkillScoresSnapshotJson().isBlank()) {
            snapshot = objectMapper.readValue(a.getSkillScoresSnapshotJson(), new TypeReference<>() {
            });
        }
        return new ApplicationResponse(
                a.getId(),
                a.getStudentId(),
                student != null ? student.getUser().getFullName() : "",
                student != null ? student.getCollegeName() : "",
                student != null ? student.getDepartment() : "",
                a.getOpportunityId(),
                opp != null ? opp.getTitle() : "",
                opp != null ? opp.getCompanyId() : "",
                opp != null ? opp.getCompanyName() : "",
                a.getAppliedDate(),
                a.getMatchScore(),
                a.getStatus(),
                a.getScreeningScore(),
                a.getScreeningTotal(),
                a.isScreeningInvited(),
                a.getScreeningInvitedAt(),
                a.isResumeUnlocked(),
                snapshot
        );
    }

    private String normalizeStatus(String raw) {
        String s = raw == null ? "" : raw.trim();
        return switch (s.toLowerCase()) {
            case "screening" -> "Screening";
            case "under review", "under_review" -> "Under Review";
            case "shortlisted" -> "Shortlisted";
            case "selected" -> "Selected";
            case "rejected" -> "Rejected";
            default -> throw new BusinessRuleException("Invalid application status: " + raw);
        };
    }
}
