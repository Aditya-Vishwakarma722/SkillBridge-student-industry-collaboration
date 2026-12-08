package com.skillbridge.backend.application.service;

import com.skillbridge.backend.application.dto.request.SubmitScreeningRequest;
import com.skillbridge.backend.application.dto.response.ScreeningResultResponse;
import com.skillbridge.backend.application.dto.response.ScreeningStartResponse;
import com.skillbridge.backend.application.entity.Application;
import com.skillbridge.backend.application.entity.ScreeningSession;
import com.skillbridge.backend.application.repository.ApplicationRepository;
import com.skillbridge.backend.application.repository.ScreeningSessionRepository;
import com.skillbridge.backend.assessment.dto.response.AssessmentSessionResponse.McqItemView;
import com.skillbridge.backend.assessment.entity.McqQuestion;
import com.skillbridge.backend.assessment.entity.SkillDomain;
import com.skillbridge.backend.assessment.repository.McqQuestionRepository;
import com.skillbridge.backend.assessment.repository.SkillDomainRepository;
import com.skillbridge.backend.assessment.service.QuestionSelectionService;
import com.skillbridge.backend.common.exception.BusinessRuleException;
import com.skillbridge.backend.common.exception.ResourceNotFoundException;
import com.skillbridge.backend.common.exception.UnauthorizedActionException;
import com.skillbridge.backend.common.util.SkillNameNormalizer;
import com.skillbridge.backend.company.entity.CompanyAssessmentConfig;
import com.skillbridge.backend.company.repository.CompanyAssessmentConfigRepository;
import com.skillbridge.backend.company.service.AtsWebhookService;
import com.skillbridge.backend.opportunity.entity.Opportunity;
import com.skillbridge.backend.opportunity.entity.OpportunityRequiredSkill;
import com.skillbridge.backend.opportunity.repository.OpportunityRepository;
import com.skillbridge.backend.proctoring.service.ProctoringService;
import com.skillbridge.backend.student.entity.Student;
import com.skillbridge.backend.student.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class ScreeningService {

    private final ApplicationRepository applicationRepository;
    private final ScreeningSessionRepository screeningSessionRepository;
    private final OpportunityRepository opportunityRepository;
    private final SkillDomainRepository skillDomainRepository;
    private final McqQuestionRepository mcqRepository;
    private final QuestionSelectionService questionSelectionService;
    private final CompanyAssessmentConfigRepository assessmentConfigRepository;
    private final ProctoringService proctoringService;
    private final AtsWebhookService atsWebhookService;
    private final StudentRepository studentRepository;
    private final ObjectMapper objectMapper;

    public ScreeningService(ApplicationRepository applicationRepository,
                            ScreeningSessionRepository screeningSessionRepository,
                            OpportunityRepository opportunityRepository,
                            SkillDomainRepository skillDomainRepository,
                            McqQuestionRepository mcqRepository,
                            QuestionSelectionService questionSelectionService,
                            CompanyAssessmentConfigRepository assessmentConfigRepository,
                            ProctoringService proctoringService,
                            AtsWebhookService atsWebhookService,
                            StudentRepository studentRepository,
                            ObjectMapper objectMapper) {
        this.applicationRepository = applicationRepository;
        this.screeningSessionRepository = screeningSessionRepository;
        this.opportunityRepository = opportunityRepository;
        this.skillDomainRepository = skillDomainRepository;
        this.mcqRepository = mcqRepository;
        this.questionSelectionService = questionSelectionService;
        this.assessmentConfigRepository = assessmentConfigRepository;
        this.proctoringService = proctoringService;
        this.atsWebhookService = atsWebhookService;
        this.studentRepository = studentRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public ScreeningStartResponse startScreening(String studentId, String applicationId) {
        proctoringService.ensureStudentNotBanned(studentId);

        Application app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found: " + applicationId));
        if (!app.getStudentId().equals(studentId)) {
            throw new UnauthorizedActionException("You do not own this application.");
        }

        Opportunity opp = opportunityRepository.findById(app.getOpportunityId())
                .orElseThrow(() -> new ResourceNotFoundException("Opportunity not found: " + app.getOpportunityId()));

        CompanyAssessmentConfig cfg = assessmentConfigRepository.findById(opp.getCompanyId())
                .orElseGet(CompanyAssessmentConfig::new);

        String primaryDomain = resolvePrimaryDomain(opp);
        SkillDomain domain = skillDomainRepository.findByNameIgnoreCase(primaryDomain)
                .orElseGet(() -> skillDomainRepository.findAll().stream().findFirst()
                        .orElseThrow(() -> new ResourceNotFoundException("No skill domains configured")));

        QuestionSelectionService.SelectedExamItems selected = questionSelectionService.selectForAttempt(studentId, domain);
        List<McqQuestion> mcqs = selected.mcqs();

        Instant now = Instant.now();
        Instant expiresAt = now.plus(Duration.ofMinutes(cfg.getExamDurationMin()));

        ScreeningSession session = new ScreeningSession();
        session.setId("scr_" + UUID.randomUUID().toString().substring(0, 8));
        session.setApplicationId(applicationId);
        session.setAssignedMcqIdsJson(objectMapper.writeValueAsString(mcqs.stream().map(McqQuestion::getId).toList()));
        session.setStartedAt(now);
        session.setExpiresAt(expiresAt);
        session.setStatus("ACTIVE");
        screeningSessionRepository.save(session);

        List<McqItemView> views = new ArrayList<>();
        for (int i = 0; i < mcqs.size(); i++) {
            McqQuestion q = mcqs.get(i);
            views.add(new McqItemView(
                    q.getId(),
                    i,
                    q.getDifficulty(),
                    q.getPlatformSource(),
                    q.getQuestionText(),
                    objectMapper.readValue(q.getOptionsJson(), new TypeReference<>() {
                    })
            ));
        }

        return new ScreeningStartResponse(
                session.getId(),
                applicationId,
                domain.getName(),
                now,
                expiresAt,
                cfg.getExamDurationMin(),
                cfg.getPassingThreshold(),
                cfg.getMaxWarnings(),
                views
        );
    }

    @Transactional
    public ScreeningResultResponse submitScreening(String studentId, String applicationId, SubmitScreeningRequest req) {
        Application app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found: " + applicationId));
        if (!app.getStudentId().equals(studentId)) {
            throw new UnauthorizedActionException("You do not own this application.");
        }

        Opportunity opp = opportunityRepository.findById(app.getOpportunityId())
                .orElseThrow(() -> new ResourceNotFoundException("Opportunity not found: " + app.getOpportunityId()));
        CompanyAssessmentConfig cfg = assessmentConfigRepository.findById(opp.getCompanyId())
                .orElseGet(CompanyAssessmentConfig::new);

        ScreeningSession session = screeningSessionRepository.findTopByApplicationIdOrderByStartedAtDesc(applicationId)
                .orElseThrow(() -> new BusinessRuleException("No active screening session found for application: " + applicationId));
        if (!"ACTIVE".equals(session.getStatus())) {
            throw new BusinessRuleException("Screening session already completed.");
        }

        List<String> mcqIds = objectMapper.readValue(session.getAssignedMcqIdsJson(), new TypeReference<>() {
        });
        Map<String, Integer> answers = req.answers() != null ? req.answers() : Map.of();

        int correct = 0;
        for (int i = 0; i < mcqIds.size(); i++) {
            String id = mcqIds.get(i);
            McqQuestion q = mcqRepository.findById(id).orElse(null);
            if (q == null) continue;
            Integer picked = answers.containsKey(id) ? answers.get(id) : answers.get(String.valueOf(i));
            if (picked != null && picked == q.getCorrectOptionIndex()) {
                correct++;
            }
        }

        int passingThreshold = cfg.getPassingThreshold();
        boolean passed = correct >= passingThreshold;

        session.setStatus("SUBMITTED");
        session.setScore(correct);
        if (req.dwellTimes() != null) {
            session.setDwellTimesJson(objectMapper.writeValueAsString(req.dwellTimes()));
        }
        session.setSubmittedAt(Instant.now());
        screeningSessionRepository.save(session);

        app.setScreeningScore(correct);
        app.setScreeningTotal(mcqIds.size());
        app.setResumeUnlocked(passed);
        app.setStatus(passed ? "Shortlisted" : "Under Review");
        applicationRepository.save(app);

        if (passed) {
            Student student = studentRepository.findByIdWithUser(studentId).orElse(null);
            atsWebhookService.dispatchApplicationEvent(
                    opp.getCompanyId(),
                    "SCREENING_PASSED_RESUME_UNLOCKED",
                    app.getId(),
                    studentId,
                    student != null ? student.getUser().getFullName() : "",
                    opp.getTitle(),
                    app.getMatchScore(),
                    correct,
                    true
            );
        }

        return new ScreeningResultResponse(
                session.getId(),
                applicationId,
                correct,
                mcqIds.size(),
                passingThreshold,
                passed,
                passed,
                app.getStatus()
        );
    }

    private String resolvePrimaryDomain(Opportunity opp) {
        if (opp.getRequiredSkills() == null || opp.getRequiredSkills().isEmpty()) {
            return "Java Development";
        }
        OpportunityRequiredSkill top = opp.getRequiredSkills().stream()
                .max((a, b) -> Integer.compare(a.getRequiredScore(), b.getRequiredScore()))
                .orElse(opp.getRequiredSkills().get(0));
        return SkillNameNormalizer.normalize(top.getSkillName());
    }
}
