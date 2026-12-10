package com.skillbridge.backend.company.service;

import com.skillbridge.backend.application.entity.Application;
import com.skillbridge.backend.application.repository.ApplicationRepository;
import com.skillbridge.backend.common.exception.ResourceNotFoundException;
import com.skillbridge.backend.common.exception.UnauthorizedActionException;
import com.skillbridge.backend.company.dto.request.UpdateAssessmentConfigRequest;
import com.skillbridge.backend.company.dto.request.UpdateAtsSettingsRequest;
import com.skillbridge.backend.company.dto.request.UpdateCompanyProfileRequest;
import com.skillbridge.backend.company.dto.response.CompanyApplicantResponse;
import com.skillbridge.backend.company.dto.response.CompanyDashboardResponse;
import com.skillbridge.backend.company.dto.response.CompanyDashboardResponse.AssessmentConfigView;
import com.skillbridge.backend.company.dto.response.CompanyDashboardResponse.AtsSettingsView;
import com.skillbridge.backend.company.dto.response.CompanyDashboardResponse.CompanyProfileView;
import com.skillbridge.backend.company.entity.Company;
import com.skillbridge.backend.company.entity.CompanyAssessmentConfig;
import com.skillbridge.backend.company.entity.CompanyAtsSettings;
import com.skillbridge.backend.company.repository.CompanyAssessmentConfigRepository;
import com.skillbridge.backend.company.repository.CompanyAtsSettingsRepository;
import com.skillbridge.backend.company.repository.CompanyRepository;
import com.skillbridge.backend.opportunity.dto.response.OpportunityResponse;
import com.skillbridge.backend.opportunity.entity.Opportunity;
import com.skillbridge.backend.opportunity.repository.OpportunityRepository;
import com.skillbridge.backend.opportunity.service.OpportunityService;
import com.skillbridge.backend.partnership.service.ConnectionService;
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

@Service
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final CompanyAssessmentConfigRepository configRepository;
    private final CompanyAtsSettingsRepository atsRepository;
    private final OpportunityRepository opportunityRepository;
    private final OpportunityService opportunityService;
    private final ApplicationRepository applicationRepository;
    private final StudentRepository studentRepository;
    private final StudentService studentService;
    private final ConnectionService connectionService;
    private final ObjectMapper objectMapper;

    public CompanyService(CompanyRepository companyRepository,
                          CompanyAssessmentConfigRepository configRepository,
                          CompanyAtsSettingsRepository atsRepository,
                          OpportunityRepository opportunityRepository,
                          OpportunityService opportunityService,
                          ApplicationRepository applicationRepository,
                          StudentRepository studentRepository,
                          StudentService studentService,
                          ConnectionService connectionService,
                          ObjectMapper objectMapper) {
        this.companyRepository = companyRepository;
        this.configRepository = configRepository;
        this.atsRepository = atsRepository;
        this.opportunityRepository = opportunityRepository;
        this.opportunityService = opportunityService;
        this.applicationRepository = applicationRepository;
        this.studentRepository = studentRepository;
        this.studentService = studentService;
        this.connectionService = connectionService;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public CompanyDashboardResponse getDashboard(String companyId) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found: " + companyId));
        CompanyAssessmentConfig cfg = configRepository.findById(companyId).orElseGet(CompanyAssessmentConfig::new);
        CompanyAtsSettings ats = atsRepository.findById(companyId).orElseGet(CompanyAtsSettings::new);

        List<Opportunity> opps = opportunityRepository.findByCompanyIdOrderByPostedAtDesc(companyId);
        Map<String, Opportunity> oppMap = new LinkedHashMap<>();
        opps.forEach(o -> oppMap.put(o.getId(), o));

        List<Application> rawApps = opps.isEmpty()
                ? List.of()
                : applicationRepository.findByOpportunityIdInOrderByCreatedAtDesc(
                opps.stream().map(Opportunity::getId).toList());

        int passThreshold = cfg.getPassingThreshold();
        var connectedInstIds = connectionService.getConnectedInstitutionIdsForCompany(companyId);
        List<CompanyApplicantResponse> applicants = rawApps.stream()
                .map(a -> toApplicantResponse(a, oppMap.get(a.getOpportunityId()), passThreshold, connectedInstIds))
                .toList();

        int activeListings = (int) opps.stream().filter(Opportunity::isActive).count();
        int openPositions = opps.stream().filter(Opportunity::isActive).mapToInt(Opportunity::getOpenings).sum();
        int totalApplicants = applicants.size();
        int screeningPending = (int) applicants.stream()
                .filter(a -> "Screening".equalsIgnoreCase(a.status()) && a.screeningScore() == null)
                .count();
        int screeningPassed = (int) applicants.stream().filter(CompanyApplicantResponse::resumeUnlocked).count();
        int shortlisted = (int) applicants.stream().filter(a -> "Shortlisted".equalsIgnoreCase(a.status())).count();
        int selected = (int) applicants.stream().filter(a -> "Selected".equalsIgnoreCase(a.status())).count();
        int rejected = (int) applicants.stream().filter(a -> "Rejected".equalsIgnoreCase(a.status())).count();
        int avgMatch = totalApplicants > 0
                ? (int) Math.round(applicants.stream().mapToInt(CompanyApplicantResponse::matchScore).average().orElse(0))
                : 0;
        int conversion = totalApplicants > 0
                ? (int) Math.round(((shortlisted + selected) * 100.0) / totalApplicants)
                : 0;

        List<OpportunityResponse> oppDtos = opps.stream().map(opportunityService::toResponse).toList();

        return new CompanyDashboardResponse(
                toProfileView(company),
                toConfigView(cfg),
                toAtsView(ats),
                activeListings,
                openPositions,
                totalApplicants,
                screeningPending,
                screeningPassed,
                shortlisted,
                selected,
                rejected,
                avgMatch,
                conversion,
                oppDtos,
                applicants
        );
    }

    @Transactional(readOnly = true)
    public List<CompanyApplicantResponse> listApplicants(String companyId) {
        return getDashboard(companyId).applicants();
    }

    @Transactional
    public CompanyProfileView updateProfile(String companyId, UpdateCompanyProfileRequest req) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found: " + companyId));
        if (req.name() != null && !req.name().isBlank()) {
            company.setName(req.name().trim());
            company.getUser().setFullName(req.name().trim());
        }
        if (req.industry() != null) company.setIndustry(req.industry().trim());
        if (req.location() != null) company.setLocation(req.location().trim());
        if (req.website() != null) company.setWebsite(req.website().trim());
        if (req.description() != null) company.setDescription(req.description().trim());
        if (req.techStack() != null) company.setTechStack(req.techStack().trim());
        if (req.hiringTrack() != null) company.setHiringTrack(req.hiringTrack().trim());
        if (req.recruiterEmail() != null) company.setRecruiterEmail(req.recruiterEmail().trim());
        return toProfileView(companyRepository.save(company));
    }

    @Transactional
    public AssessmentConfigView updateAssessmentConfig(String companyId, UpdateAssessmentConfigRequest req) {
        CompanyAssessmentConfig cfg = configRepository.findById(companyId).orElseGet(() -> {
            CompanyAssessmentConfig c = new CompanyAssessmentConfig();
            c.setCompanyId(companyId);
            return c;
        });
        if (req.maxWarnings() != null) cfg.setMaxWarnings(req.maxWarnings());
        if (req.penaltyPerWarning() != null) cfg.setPenaltyPerWarning(req.penaltyPerWarning());
        if (req.examDurationMin() != null) cfg.setExamDurationMin(req.examDurationMin());
        if (req.dwellMinSec() != null) cfg.setDwellMinSec(req.dwellMinSec());
        if (req.passingThreshold() != null) cfg.setPassingThreshold(req.passingThreshold());
        if (req.webcamProctoring() != null) cfg.setWebcamProctoring(req.webcamProctoring());
        if (req.clipboardLock() != null) cfg.setClipboardLock(req.clipboardLock());
        return toConfigView(configRepository.save(cfg));
    }

    @Transactional
    public AtsSettingsView updateAtsSettings(String companyId, UpdateAtsSettingsRequest req) {
        CompanyAtsSettings ats = atsRepository.findById(companyId).orElseGet(() -> {
            CompanyAtsSettings s = new CompanyAtsSettings();
            s.setCompanyId(companyId);
            return s;
        });
        if (req.webhookActive() != null) ats.setWebhookActive(req.webhookActive());
        if (req.webhookUrl() != null) ats.setWebhookUrl(req.webhookUrl().trim());
        if (req.atsProvider() != null) ats.setAtsProvider(req.atsProvider().trim());
        if (req.autoShortlistScore() != null) ats.setAutoShortlistScore(req.autoShortlistScore());
        if (req.requireResumeUnlock() != null) ats.setRequireResumeUnlock(req.requireResumeUnlock());
        return toAtsView(atsRepository.save(ats));
    }

    @Transactional
    public CompanyApplicantResponse sendScreeningInvite(String companyId, String applicationId) {
        Application app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found: " + applicationId));
        Opportunity opp = opportunityRepository.findById(app.getOpportunityId())
                .orElseThrow(() -> new ResourceNotFoundException("Opportunity not found: " + app.getOpportunityId()));
        if (!opp.getCompanyId().equals(companyId)) {
            throw new UnauthorizedActionException("You cannot invite an applicant for another company's listing.");
        }
        app.setScreeningInvited(true);
        app.setScreeningInvitedAt(LocalDate.now().toString());
        if (app.getStatus() == null || app.getStatus().isBlank()) {
            app.setStatus("Screening");
        }
        Application saved = applicationRepository.save(app);
        int passThreshold = configRepository.findById(companyId)
                .map(CompanyAssessmentConfig::getPassingThreshold)
                .orElse(15);
        return toApplicantResponse(saved, opp, passThreshold, connectionService.getConnectedInstitutionIdsForCompany(companyId));
    }

    private CompanyApplicantResponse toApplicantResponse(Application app,
                                                         Opportunity opp,
                                                         int passThreshold,
                                                         java.util.Set<String> connectedInstIds) {
        Student student = studentRepository.findByIdWithUser(app.getStudentId()).orElse(null);
        boolean unlocked = app.isResumeUnlocked()
                || (app.getScreeningScore() != null && app.getScreeningScore() >= passThreshold)
                || "Shortlisted".equalsIgnoreCase(app.getStatus())
                || "Selected".equalsIgnoreCase(app.getStatus());

        Map<String, Integer> candidateSkills = new LinkedHashMap<>();
        if (student != null) {
            candidateSkills.putAll(studentService.getSkillMap(student.getId()));
        }
        if (app.getSkillScoresSnapshotJson() != null && !app.getSkillScoresSnapshotJson().isBlank()) {
            Map<String, Integer> snap = objectMapper.readValue(app.getSkillScoresSnapshotJson(), new TypeReference<>() {
            });
            candidateSkills.putAll(snap);
        }

        Map<String, Integer> requiredSkills = opp != null ? opportunityService.toSkillMap(opp) : Map.of();
        boolean partnerInstitute = student != null
                && student.getInstitutionId() != null
                && connectedInstIds != null
                && connectedInstIds.contains(student.getInstitutionId());

        return new CompanyApplicantResponse(
                app.getId(),
                app.getStudentId(),
                student != null ? student.getUser().getFullName() : "",
                student != null ? student.getCollegeName() : "",
                student != null ? student.getDepartment() : "",
                student != null ? student.getAcademicYear() : "",
                student != null ? student.getCgpa() : "",
                app.getOpportunityId(),
                opp != null ? opp.getTitle() : "",
                app.getAppliedDate(),
                app.getMatchScore(),
                app.getStatus(),
                app.getScreeningScore(),
                app.getScreeningTotal(),
                app.isScreeningInvited(),
                app.getScreeningInvitedAt(),
                unlocked,
                unlocked && student != null ? student.getResumeFileName() : null,
                student != null ? student.getViolationsCount() : 0,
                student != null && student.isBanned(),
                passThreshold,
                requiredSkills,
                candidateSkills,
                partnerInstitute
        );
    }

    private CompanyProfileView toProfileView(Company c) {
        return new CompanyProfileView(
                c.getId(),
                c.getName(),
                c.getUser().getEmail(),
                c.getIndustry(),
                c.getLocation(),
                c.getWebsite(),
                c.getDescription(),
                c.getTechStack(),
                c.getHiringTrack(),
                c.getRecruiterEmail(),
                c.getUser().getAvatarUrl()
        );
    }

    private AssessmentConfigView toConfigView(CompanyAssessmentConfig c) {
        return new AssessmentConfigView(
                c.getMaxWarnings(),
                c.getPenaltyPerWarning(),
                c.getExamDurationMin(),
                c.getDwellMinSec(),
                c.getPassingThreshold(),
                c.isWebcamProctoring(),
                c.isClipboardLock()
        );
    }

    private AtsSettingsView toAtsView(CompanyAtsSettings s) {
        return new AtsSettingsView(
                s.isWebhookActive(),
                s.getWebhookUrl(),
                s.getAtsProvider(),
                s.getAutoShortlistScore(),
                s.isRequireResumeUnlock()
        );
    }
}
