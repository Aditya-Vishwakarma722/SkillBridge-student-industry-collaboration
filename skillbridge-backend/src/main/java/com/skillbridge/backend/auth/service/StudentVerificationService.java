package com.skillbridge.backend.auth.service;

import com.skillbridge.backend.auth.dto.request.CreateStudentVerificationRequest;
import com.skillbridge.backend.auth.dto.response.StudentVerificationResponse;
import com.skillbridge.backend.auth.entity.StudentVerificationRequest;
import com.skillbridge.backend.auth.repository.StudentVerificationRequestRepository;
import com.skillbridge.backend.auth.repository.UserRepository;
import com.skillbridge.backend.common.exception.BusinessRuleException;
import com.skillbridge.backend.common.exception.ResourceNotFoundException;
import com.skillbridge.backend.common.exception.UnauthorizedActionException;
import com.skillbridge.backend.institute.entity.Institution;
import com.skillbridge.backend.institute.repository.InstitutionRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class StudentVerificationService {

    private static final Logger log = LoggerFactory.getLogger(StudentVerificationService.class);
    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final Set<String> PUBLIC_EMAIL_DOMAINS = Set.of(
            "gmail.com", "googlemail.com", "yahoo.com", "outlook.com",
            "hotmail.com", "icloud.com", "live.com", "proton.me", "protonmail.com"
    );

    private final StudentVerificationRequestRepository requestRepository;
    private final InstitutionRepository institutionRepository;
    private final UserRepository userRepository;
    private final SecureRandom random = new SecureRandom();

    public StudentVerificationService(StudentVerificationRequestRepository requestRepository,
                                      InstitutionRepository institutionRepository,
                                      UserRepository userRepository) {
        this.requestRepository = requestRepository;
        this.institutionRepository = institutionRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public Institution resolveInstitutionByCollegeEmail(String rawCollegeEmail) {
        if (rawCollegeEmail == null || rawCollegeEmail.isBlank()) {
            throw new BusinessRuleException("College Email is required to resolve your college.");
        }
        String cleanEmail = rawCollegeEmail.trim().toLowerCase(Locale.ROOT);
        Institution exact = institutionRepository.findByUserEmailIgnoreCase(cleanEmail).orElse(null);
        if (exact != null) {
            return exact;
        }

        int atIdx = cleanEmail.indexOf('@');
        if (atIdx > 0 && atIdx < cleanEmail.length() - 1) {
            String domain = cleanEmail.substring(atIdx + 1).trim();
            if (!domain.isEmpty() && !PUBLIC_EMAIL_DOMAINS.contains(domain)) {
                for (Institution candidate : institutionRepository.findAllWithUser()) {
                    String instEmail = candidate.getUser().getEmail();
                    if (instEmail != null) {
                        int instAt = instEmail.indexOf('@');
                        if (instAt > 0 && instEmail.substring(instAt + 1).trim().equalsIgnoreCase(domain)) {
                            return candidate;
                        }
                    }
                    String siteHost = extractHost(candidate.getWebsite());
                    if (siteHost != null && siteHost.equalsIgnoreCase(domain)) {
                        return candidate;
                    }
                }
            }
        }

        throw new ResourceNotFoundException("No registered institute found for College Email: " + cleanEmail);
    }

    private String extractHost(String website) {
        if (website == null || website.isBlank()) return null;
        try {
            String normalized = website.contains("://") ? website.trim() : "https://" + website.trim();
            String host = URI.create(normalized).getHost();
            if (host == null) return null;
            return host.toLowerCase(Locale.ROOT).replaceFirst("^www\\.", "");
        } catch (IllegalArgumentException ignored) {
            return null;
        }
    }

    @Transactional
    public StudentVerificationResponse submitRequest(CreateStudentVerificationRequest req) {
        String email = req.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new BusinessRuleException("An account is already registered with email: " + email);
        }

        String roll = req.rollNumber().trim();
        Institution inst;
        String resolvedCollegeName;
        String resolvedCollegeEmail;

        if (req.collegeEmail() != null && !req.collegeEmail().isBlank()) {
            inst = resolveInstitutionByCollegeEmail(req.collegeEmail());
            resolvedCollegeName = inst.getName();
            resolvedCollegeEmail = inst.getUser().getEmail();
        } else if (req.collegeName() != null && !req.collegeName().isBlank()) {
            String college = req.collegeName().trim();
            inst = institutionRepository.findByNameIgnoreCase(college).orElse(null);
            resolvedCollegeName = inst != null ? inst.getName() : college;
            resolvedCollegeEmail = (inst != null && inst.getUser() != null) ? inst.getUser().getEmail() : null;
        } else {
            throw new BusinessRuleException("College Email is required to link your college.");
        }

        StudentVerificationRequest entity = requestRepository
                .findTopByEmailIgnoreCaseAndRollNumberIgnoreCaseOrderByCreatedAtDesc(email, roll)
                .filter(existing -> "PENDING".equalsIgnoreCase(existing.getStatus()))
                .orElseGet(() -> {
                    StudentVerificationRequest created = new StudentVerificationRequest();
                    created.setId("svr_" + UUID.randomUUID().toString().substring(0, 8));
                    return created;
                });

        entity.setFullName(req.fullName().trim());
        entity.setRollNumber(roll);
        entity.setEmail(email);
        entity.setBranch(req.branch().trim());
        entity.setCollegeName(resolvedCollegeName);
        entity.setCollegeEmail(resolvedCollegeEmail);
        entity.setInstitutionId(inst != null ? inst.getId() : null);
        entity.setStatus("PENDING");
        entity.setVerificationCode(null);
        entity.setEmailDispatched(false);
        entity.setEmailPreview(null);

        return toPublicView(requestRepository.save(entity));
    }

    @Transactional(readOnly = true)
    public StudentVerificationResponse getPublicStatus(String email, String rollNumber) {
        String cleanEmail = email.trim().toLowerCase(Locale.ROOT);
        StudentVerificationRequest req = (rollNumber != null && !rollNumber.isBlank())
                ? requestRepository.findTopByEmailIgnoreCaseAndRollNumberIgnoreCaseOrderByCreatedAtDesc(cleanEmail, rollNumber.trim())
                        .orElseThrow(() -> new ResourceNotFoundException("No verification request found for " + cleanEmail))
                : requestRepository.findTopByEmailIgnoreCaseOrderByCreatedAtDesc(cleanEmail)
                        .orElseThrow(() -> new ResourceNotFoundException("No verification request found for " + cleanEmail));
        return toPublicView(req);
    }

    @Transactional(readOnly = true)
    public List<StudentVerificationResponse> listForInstitution(String institutionId) {
        Institution inst = institutionRepository.findById(institutionId)
                .orElseThrow(() -> new ResourceNotFoundException("Institution not found: " + institutionId));
        return requestRepository
                .findByInstitutionIdOrCollegeNameIgnoreCaseOrderByCreatedAtDesc(inst.getId(), inst.getName())
                .stream()
                .map(this::toInstituteView)
                .toList();
    }

    @Transactional
    public StudentVerificationResponse approveAndSendEmail(String institutionId, String reviewerUserId, String requestId) {
        Institution inst = institutionRepository.findById(institutionId)
                .orElseThrow(() -> new ResourceNotFoundException("Institution not found: " + institutionId));
        StudentVerificationRequest req = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Verification request not found: " + requestId));

        if (!belongsToInstitution(req, inst)) {
            throw new UnauthorizedActionException("This verification request belongs to another college.");
        }
        if ("CONSUMED".equalsIgnoreCase(req.getStatus())) {
            throw new BusinessRuleException("This verification code has already been used to create an account.");
        }

        String code = generateCode();
        String emailBody = String.format(
                "To: %s%nSubject: SkillBridge Institute Verification Approved — Code %s%n%n" +
                        "Hello %s,%n%n%s has verified your enrollment (Roll No: %s, Branch: %s).%n" +
                        "Enter this confirmation code during SkillBridge Student Sign Up:%n%n    %s%n%n" +
                        "Regards,%n%s Placement Cell",
                req.getEmail(), code, req.getFullName(), inst.getName(),
                req.getRollNumber(), req.getBranch(), code, inst.getName()
        );

        req.setInstitutionId(inst.getId());
        req.setCollegeName(inst.getName());
        if (req.getCollegeEmail() == null || req.getCollegeEmail().isBlank()) {
            institutionRepository.findById(inst.getId())
                    .map(i -> i.getUser() != null ? i.getUser().getEmail() : null)
                    .ifPresent(req::setCollegeEmail);
        }
        req.setStatus("APPROVED");
        req.setVerificationCode(code);
        req.setEmailDispatched(true);
        req.setEmailPreview(emailBody);
        req.setReviewedByUserId(reviewerUserId);
        req.setReviewedAt(Instant.now());

        StudentVerificationRequest saved = requestRepository.save(req);
        log.info("Dispatched SkillBridge verification email to {} with code {} from {}",
                saved.getEmail(), code, inst.getName());
        return toInstituteView(saved);
    }

    @Transactional
    public StudentVerificationResponse rejectRequest(String institutionId, String reviewerUserId, String requestId) {
        Institution inst = institutionRepository.findById(institutionId)
                .orElseThrow(() -> new ResourceNotFoundException("Institution not found: " + institutionId));
        StudentVerificationRequest req = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Verification request not found: " + requestId));

        if (!belongsToInstitution(req, inst)) {
            throw new UnauthorizedActionException("This verification request belongs to another college.");
        }
        req.setStatus("REJECTED");
        req.setVerificationCode(null);
        req.setEmailDispatched(false);
        req.setReviewedByUserId(reviewerUserId);
        req.setReviewedAt(Instant.now());
        return toInstituteView(requestRepository.save(req));
    }

    @Transactional
    public StudentVerificationRequest verifyAndConsumeCode(String email, String rollNumber, String collegeEmail, String collegeName, String code) {
        String cleanEmail = email.trim().toLowerCase(Locale.ROOT);
        String cleanRoll = rollNumber.trim();
        String cleanCode = code.trim().toUpperCase(Locale.ROOT);

        StudentVerificationRequest req = requestRepository
                .findTopByEmailIgnoreCaseAndRollNumberIgnoreCaseOrderByCreatedAtDesc(cleanEmail, cleanRoll)
                .orElseThrow(() -> new BusinessRuleException(
                        "No institute verification request found for " + cleanEmail + " and roll number " + cleanRoll + "."));

        if ("PENDING".equalsIgnoreCase(req.getStatus())) {
            throw new BusinessRuleException("Your institute (" + req.getCollegeName() + ") has not verified your request yet.");
        }
        if ("REJECTED".equalsIgnoreCase(req.getStatus())) {
            throw new UnauthorizedActionException("Your institute verification request was declined by " + req.getCollegeName() + ".");
        }
        if ("CONSUMED".equalsIgnoreCase(req.getStatus())) {
            throw new BusinessRuleException("This verification code has already been used.");
        }
        if (collegeEmail != null && !collegeEmail.isBlank()) {
            Institution resolved = resolveInstitutionByCollegeEmail(collegeEmail);
            boolean idMatch = req.getInstitutionId() != null && req.getInstitutionId().equals(resolved.getId());
            boolean emailMatch = req.getCollegeEmail() != null && req.getCollegeEmail().equalsIgnoreCase(resolved.getUser().getEmail());
            if (!idMatch && !emailMatch && !req.getCollegeName().equalsIgnoreCase(resolved.getName())) {
                throw new BusinessRuleException("College Email does not match the verified request (" + req.getCollegeName() + ").");
            }
        } else if (collegeName == null || collegeName.isBlank() || !req.getCollegeName().equalsIgnoreCase(collegeName.trim())) {
            throw new BusinessRuleException("College name does not match the verified request (" + req.getCollegeName() + ").");
        }
        if (req.getVerificationCode() == null || !req.getVerificationCode().equalsIgnoreCase(cleanCode)) {
            throw new BusinessRuleException("Invalid confirmation code. Please check the confirmation email from your institute.");
        }

        req.setStatus("CONSUMED");
        return requestRepository.save(req);
    }

    private boolean belongsToInstitution(StudentVerificationRequest req, Institution inst) {
        if (req.getInstitutionId() != null && req.getInstitutionId().equals(inst.getId())) {
            return true;
        }
        return req.getCollegeName() != null && req.getCollegeName().equalsIgnoreCase(inst.getName());
    }

    private String generateCode() {
        StringBuilder sb = new StringBuilder("SBV-");
        for (int i = 0; i < 6; i++) {
            sb.append(CODE_CHARS.charAt(random.nextInt(CODE_CHARS.length())));
        }
        return sb.toString();
    }

    private StudentVerificationResponse toPublicView(StudentVerificationRequest r) {
        return new StudentVerificationResponse(
                r.getId(),
                r.getFullName(),
                r.getRollNumber(),
                r.getEmail(),
                r.getBranch(),
                r.getCollegeName(),
                r.getCollegeEmail(),
                r.getInstitutionId(),
                r.getStatus(),
                null,
                r.isEmailDispatched(),
                null,
                r.getCreatedAt(),
                r.getReviewedAt()
        );
    }

    private StudentVerificationResponse toInstituteView(StudentVerificationRequest r) {
        return new StudentVerificationResponse(
                r.getId(),
                r.getFullName(),
                r.getRollNumber(),
                r.getEmail(),
                r.getBranch(),
                r.getCollegeName(),
                r.getCollegeEmail(),
                r.getInstitutionId(),
                r.getStatus(),
                r.getVerificationCode(),
                r.isEmailDispatched(),
                r.getEmailPreview(),
                r.getCreatedAt(),
                r.getReviewedAt()
        );
    }
}
