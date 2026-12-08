package com.skillbridge.backend.assessment.service;

import com.skillbridge.backend.assessment.dto.request.RunProblemCodeRequest;
import com.skillbridge.backend.assessment.dto.request.SubmitAssessmentRequest;
import com.skillbridge.backend.assessment.dto.response.AssessmentResultResponse;
import com.skillbridge.backend.assessment.dto.response.AssessmentResultResponse.CodingReviewItem;
import com.skillbridge.backend.assessment.dto.response.AssessmentResultResponse.McqReviewItem;
import com.skillbridge.backend.assessment.dto.response.AssessmentSessionResponse;
import com.skillbridge.backend.assessment.dto.response.AssessmentSessionResponse.CodingProblemView;
import com.skillbridge.backend.assessment.dto.response.AssessmentSessionResponse.McqItemView;
import com.skillbridge.backend.assessment.dto.response.AssessmentSessionResponse.VisibleTestCaseView;
import com.skillbridge.backend.assessment.dto.response.DomainSummaryResponse;
import com.skillbridge.backend.assessment.dto.response.ProblemRunOutcomeResponse;
import com.skillbridge.backend.assessment.dto.response.ProblemRunOutcomeResponse.CaseResult;
import com.skillbridge.backend.assessment.entity.AssessmentAttempt;
import com.skillbridge.backend.assessment.entity.AssessmentSession;
import com.skillbridge.backend.assessment.entity.CodingProblem;
import com.skillbridge.backend.assessment.entity.CodingTestCase;
import com.skillbridge.backend.assessment.entity.McqQuestion;
import com.skillbridge.backend.assessment.entity.SkillDomain;
import com.skillbridge.backend.assessment.repository.AssessmentAttemptRepository;
import com.skillbridge.backend.assessment.repository.AssessmentSessionRepository;
import com.skillbridge.backend.assessment.repository.CodingProblemRepository;
import com.skillbridge.backend.assessment.repository.CodingTestCaseRepository;
import com.skillbridge.backend.assessment.repository.McqQuestionRepository;
import com.skillbridge.backend.assessment.repository.SkillDomainRepository;
import com.skillbridge.backend.common.exception.BusinessRuleException;
import com.skillbridge.backend.common.exception.ResourceNotFoundException;
import com.skillbridge.backend.common.exception.UnauthorizedActionException;
import com.skillbridge.backend.common.util.SkillNameNormalizer;
import com.skillbridge.backend.proctoring.service.ProctoringService;
import com.skillbridge.backend.sandbox.dto.response.CodeExecuteResponse;
import com.skillbridge.backend.sandbox.runner.TestHarnessBuilder.HarnessCaseOutput;
import com.skillbridge.backend.sandbox.service.SandboxExecutionService;
import com.skillbridge.backend.student.dto.response.SkillVectorItemResponse;
import com.skillbridge.backend.student.service.StudentService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class AssessmentSessionService {

    private final SkillDomainRepository domainRepository;
    private final McqQuestionRepository mcqRepository;
    private final CodingProblemRepository codingProblemRepository;
    private final CodingTestCaseRepository testCaseRepository;
    private final AssessmentSessionRepository sessionRepository;
    private final AssessmentAttemptRepository attemptRepository;
    private final QuestionSelectionService selectionService;
    private final SandboxExecutionService sandboxService;
    private final ProctoringService proctoringService;
    private final StudentService studentService;
    private final ObjectMapper objectMapper;
    private final int examDurationMinutes;
    private final int maxWarningsPerExam;

    public AssessmentSessionService(SkillDomainRepository domainRepository,
                                    McqQuestionRepository mcqRepository,
                                    CodingProblemRepository codingProblemRepository,
                                    CodingTestCaseRepository testCaseRepository,
                                    AssessmentSessionRepository sessionRepository,
                                    AssessmentAttemptRepository attemptRepository,
                                    QuestionSelectionService selectionService,
                                    SandboxExecutionService sandboxService,
                                    ProctoringService proctoringService,
                                    StudentService studentService,
                                    ObjectMapper objectMapper,
                                    @Value("${skillbridge.proctoring.exam-duration-minutes:60}") int examDurationMinutes,
                                    @Value("${skillbridge.proctoring.max-warnings-per-exam:5}") int maxWarningsPerExam) {
        this.domainRepository = domainRepository;
        this.mcqRepository = mcqRepository;
        this.codingProblemRepository = codingProblemRepository;
        this.testCaseRepository = testCaseRepository;
        this.sessionRepository = sessionRepository;
        this.attemptRepository = attemptRepository;
        this.selectionService = selectionService;
        this.sandboxService = sandboxService;
        this.proctoringService = proctoringService;
        this.studentService = studentService;
        this.objectMapper = objectMapper;
        this.examDurationMinutes = examDurationMinutes;
        this.maxWarningsPerExam = maxWarningsPerExam;
    }

    @Transactional(readOnly = true)
    public List<DomainSummaryResponse> listDomains() {
        return domainRepository.findAll().stream()
                .map(d -> new DomainSummaryResponse(
                        d.getId(),
                        d.getName(),
                        d.getCategory(),
                        d.getIcon(),
                        d.getDescription(),
                        mcqRepository.findByDomainId(d.getId()).size(),
                        codingProblemRepository.findByDomainId(d.getId()).size()
                ))
                .toList();
    }

    @Transactional
    public AssessmentSessionResponse startSession(String studentId, String rawDomainName) {
        proctoringService.ensureStudentNotBanned(studentId);

        String normalized = SkillNameNormalizer.normalize(rawDomainName);
        SkillDomain domain = domainRepository.findByNameIgnoreCase(normalized)
                .or(() -> domainRepository.findByNameIgnoreCase(rawDomainName.trim()))
                .orElseThrow(() -> new ResourceNotFoundException("Skill domain not found: " + rawDomainName));

        QuestionSelectionService.SelectedExamItems items = selectionService.selectForAttempt(studentId, domain);

        Instant now = Instant.now();
        Instant expiresAt = now.plus(Duration.ofMinutes(examDurationMinutes));

        AssessmentSession session = new AssessmentSession();
        session.setId("sess_" + UUID.randomUUID().toString().substring(0, 8));
        session.setStudentId(studentId);
        session.setDomainId(domain.getId());
        session.setDomainName(domain.getName());
        session.setAssignedMcqIdsJson(objectMapper.writeValueAsString(items.mcqs().stream().map(McqQuestion::getId).toList()));
        session.setAssignedCodingIdsJson(objectMapper.writeValueAsString(items.codingProblems().stream().map(CodingProblem::getId).toList()));
        session.setStartedAt(now);
        session.setExpiresAt(expiresAt);
        session.setStatus("ACTIVE");
        session.setWarningsCount(0);
        sessionRepository.save(session);

        List<McqItemView> mcqViews = new ArrayList<>();
        for (int i = 0; i < items.mcqs().size(); i++) {
            McqQuestion q = items.mcqs().get(i);
            mcqViews.add(new McqItemView(
                    q.getId(),
                    i,
                    q.getDifficulty(),
                    q.getPlatformSource(),
                    q.getQuestionText(),
                    readStringList(q.getOptionsJson())
            ));
        }

        List<CodingProblemView> codingViews = new ArrayList<>();
        for (int i = 0; i < items.codingProblems().size(); i++) {
            CodingProblem p = items.codingProblems().get(i);
            List<VisibleTestCaseView> visible = testCaseRepository.findByProblemIdAndIsHiddenFalse(p.getId()).stream()
                    .map(tc -> new VisibleTestCaseView(
                            tc.getId(),
                            tc.getLabel(),
                            sandboxService.parseJsonMap(tc.getInputJson()),
                            sandboxService.parseJsonOrRaw(tc.getExpectedOutputJson()),
                            tc.getExplanation()
                    ))
                    .toList();
            codingViews.add(new CodingProblemView(
                    p.getId(),
                    i,
                    p.getDifficulty(),
                    p.getCategory(),
                    p.getPlatformSource(),
                    p.getTitle(),
                    p.getDescriptionHtml(),
                    p.getInputFormat(),
                    p.getOutputFormat(),
                    readStringList(p.getConstraintsJson()),
                    readStringMap(p.getStarterCodeJson()),
                    visible
            ));
        }

        return new AssessmentSessionResponse(
                session.getId(),
                domain.getId(),
                domain.getName(),
                now,
                expiresAt,
                examDurationMinutes,
                0,
                maxWarningsPerExam,
                mcqViews,
                codingViews
        );
    }

    @Transactional(readOnly = true)
    public ProblemRunOutcomeResponse runProblem(String studentId, String sessionId, RunProblemCodeRequest req) {
        AssessmentSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Assessment session not found: " + sessionId));
        if (!session.getStudentId().equals(studentId)) {
            throw new UnauthorizedActionException("You do not own this assessment session.");
        }
        if (!"ACTIVE".equals(session.getStatus())) {
            throw new BusinessRuleException("Assessment session is no longer active (" + session.getStatus() + ").");
        }
        List<String> assignedCodingIds = readStringList(session.getAssignedCodingIdsJson());
        if (!assignedCodingIds.contains(req.problemId())) {
            throw new BusinessRuleException("Problem " + req.problemId() + " is not part of this assessment session.");
        }

        CodingProblem problem = codingProblemRepository.findById(req.problemId())
                .orElseThrow(() -> new ResourceNotFoundException("Coding problem not found: " + req.problemId()));

        return evaluateProblem(problem, req.language(), req.sourceCode(), req.fullSubmit());
    }

    @Transactional
    public AssessmentResultResponse submitSession(String studentId, String sessionId, SubmitAssessmentRequest req) {
        AssessmentSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Assessment session not found: " + sessionId));
        if (!session.getStudentId().equals(studentId)) {
            throw new UnauthorizedActionException("You do not own this assessment session.");
        }
        if (!"ACTIVE".equals(session.getStatus())) {
            throw new BusinessRuleException("Assessment session is already closed (" + session.getStatus() + ").");
        }

        boolean timedOut = req.timedOut() || Instant.now().isAfter(session.getExpiresAt());
        session.setStatus(timedOut ? "TIMED_OUT" : "SUBMITTED");
        if (req.dwellTimes() != null) {
            session.setDwellTimesJson(objectMapper.writeValueAsString(req.dwellTimes()));
        }
        sessionRepository.save(session);

        List<String> mcqIds = readStringList(session.getAssignedMcqIdsJson());
        Map<String, Integer> mcqAnswers = req.mcqAnswers() != null ? req.mcqAnswers() : Map.of();

        int mcqCorrect = 0;
        List<McqReviewItem> mcqReview = new ArrayList<>();
        for (int i = 0; i < mcqIds.size(); i++) {
            String id = mcqIds.get(i);
            McqQuestion q = mcqRepository.findById(id).orElse(null);
            if (q == null) continue;
            Integer picked = mcqAnswers.containsKey(id) ? mcqAnswers.get(id) : mcqAnswers.get(String.valueOf(i));
            boolean isCorrect = picked != null && picked == q.getCorrectOptionIndex();
            if (isCorrect) mcqCorrect++;
            mcqReview.add(new McqReviewItem(
                    q.getId(),
                    i + 1,
                    q.getDifficulty(),
                    q.getPlatformSource(),
                    q.getQuestionText(),
                    readStringList(q.getOptionsJson()),
                    q.getCorrectOptionIndex(),
                    picked,
                    isCorrect,
                    q.getExplanation()
            ));
        }

        int mcqPoints = calculateMcqPoints(mcqCorrect);

        List<String> codingIds = readStringList(session.getAssignedCodingIdsJson());
        Map<String, Map<String, String>> codingCodeMap = req.codingCodeMap() != null ? req.codingCodeMap() : Map.of();
        int codingQualifiedCount = 0;
        int codingPoints = 0;
        List<CodingReviewItem> codingReview = new ArrayList<>();

        for (int i = 0; i < codingIds.size(); i++) {
            String pid = codingIds.get(i);
            CodingProblem prob = codingProblemRepository.findById(pid).orElse(null);
            if (prob == null) continue;
            Map<String, String> langCode = codingCodeMap.containsKey(pid)
                    ? codingCodeMap.get(pid)
                    : codingCodeMap.getOrDefault(String.valueOf(i), Map.of());

            String chosenLang = "javascript";
            String chosenCode = "";
            if (langCode != null && !langCode.isEmpty()) {
                for (Map.Entry<String, String> entry : langCode.entrySet()) {
                    if (entry.getValue() != null && !entry.getValue().isBlank()) {
                        chosenLang = entry.getKey();
                        chosenCode = entry.getValue();
                        break;
                    }
                }
            }

            ProblemRunOutcomeResponse outcome = evaluateProblem(prob, chosenLang, chosenCode, true);
            if (outcome.qualified()) {
                codingQualifiedCount++;
                codingPoints += outcome.points();
            }

            codingReview.add(new CodingReviewItem(
                    prob.getId(),
                    i + 1,
                    prob.getTitle(),
                    prob.getDifficulty(),
                    prob.getPlatformSource(),
                    outcome.examplePassed(),
                    outcome.exampleTotal(),
                    outcome.hiddenPassed(),
                    outcome.hiddenTotal(),
                    outcome.qualified(),
                    outcome.points(),
                    chosenLang,
                    chosenCode,
                    readStringMap(prob.getSolutionCodeJson())
            ));
        }

        int totalEarned = mcqPoints + codingPoints;
        Map<String, Integer> currentSkills = studentService.getSkillMap(studentId);
        int previousScore = SkillNameNormalizer.resolveScore(currentSkills, session.getDomainName());
        int newScore = studentService.addSkillScore(studentId, session.getDomainName(), totalEarned);

        int timeUsedSeconds = (int) Math.max(0, Math.min(examDurationMinutes * 60L,
                Duration.between(session.getStartedAt(), Instant.now()).getSeconds()));

        Map<String, Object> reviewPayload = new LinkedHashMap<>();
        reviewPayload.put("mcqReview", mcqReview);
        reviewPayload.put("codingReview", codingReview);

        AssessmentAttempt attempt = new AssessmentAttempt();
        attempt.setId("att_" + UUID.randomUUID().toString().substring(0, 8));
        attempt.setSessionId(session.getId());
        attempt.setStudentId(studentId);
        attempt.setDomainName(session.getDomainName());
        attempt.setEarnedPoints(totalEarned);
        attempt.setMcqCorrect(mcqCorrect);
        attempt.setMcqPoints(mcqPoints);
        attempt.setCodingQualifiedCount(codingQualifiedCount);
        attempt.setCodingPoints(codingPoints);
        attempt.setPreviousScore(previousScore);
        attempt.setNewScore(newScore);
        attempt.setTimeUsedSeconds(timeUsedSeconds);
        attempt.setTimedOut(timedOut);
        attempt.setReviewSnapshotJson(objectMapper.writeValueAsString(reviewPayload));
        attempt.setCompletedAt(Instant.now());
        attemptRepository.save(attempt);

        List<SkillVectorItemResponse> updatedMatrix = studentService.getSkillMatrix(studentId);

        return new AssessmentResultResponse(
                attempt.getId(),
                session.getId(),
                session.getDomainName(),
                totalEarned,
                mcqCorrect,
                mcqIds.size(),
                mcqPoints,
                codingQualifiedCount,
                codingIds.size(),
                codingPoints,
                previousScore,
                newScore,
                timeUsedSeconds,
                timedOut,
                attempt.getCompletedAt(),
                mcqReview,
                codingReview,
                updatedMatrix
        );
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getHistory(String studentId) {
        return attemptRepository.findByStudentIdOrderByCompletedAtDesc(studentId).stream()
                .map(a -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("attemptId", a.getId());
                    m.put("sessionId", a.getSessionId());
                    m.put("domainName", a.getDomainName());
                    m.put("earnedPoints", a.getEarnedPoints());
                    m.put("mcqCorrect", a.getMcqCorrect());
                    m.put("mcqPoints", a.getMcqPoints());
                    m.put("codingQualifiedCount", a.getCodingQualifiedCount());
                    m.put("codingPoints", a.getCodingPoints());
                    m.put("previousScore", a.getPreviousScore());
                    m.put("newScore", a.getNewScore());
                    m.put("timeUsedSeconds", a.getTimeUsedSeconds());
                    m.put("timedOut", a.isTimedOut());
                    m.put("completedAt", a.getCompletedAt());
                    return m;
                })
                .toList();
    }

    public ProblemRunOutcomeResponse evaluateProblem(CodingProblem problem, String language, String sourceCode, boolean fullSubmit) {
        List<CodingTestCase> allCases = testCaseRepository.findByProblemId(problem.getId());
        List<CodingTestCase> visibleCases = allCases.stream().filter(c -> !c.isHidden()).toList();
        List<CodingTestCase> hiddenCases = fullSubmit ? allCases.stream().filter(CodingTestCase::isHidden).toList() : List.of();
        List<CodingTestCase> targetCases = new ArrayList<>(visibleCases);
        targetCases.addAll(hiddenCases);

        Map<String, String> starterMap = readStringMap(problem.getStarterCodeJson());
        String starterForLang = starterMap.getOrDefault(language.toLowerCase(), "");

        String trimmed = sourceCode == null ? "" : sourceCode.trim();
        String normCode = trimmed.replaceAll("\\s+", " ");
        String normStarter = starterForLang.replaceAll("\\s+", " ").trim();
        if (trimmed.isEmpty() || (!normStarter.isEmpty() && normCode.equals(normStarter))) {
            String msg = trimmed.isEmpty()
                    ? "Editor is empty. Write your solution code before running."
                    : "Starter template is unmodified. Implement the algorithm logic before running tests.";
            return buildErrorOutcome(problem.getId(), fullSubmit, "Validation", msg, visibleCases, hiddenCases);
        }

        List<Map<String, Object>> inputs = targetCases.stream()
                .map(tc -> sandboxService.parseJsonMap(tc.getInputJson()))
                .toList();

        CodeExecuteResponse exec = sandboxService.executeHarness(language, sourceCode, starterForLang, inputs);
        if (exec.compileOutput() != null && !exec.compileOutput().isBlank()) {
            return buildErrorOutcome(problem.getId(), fullSubmit, exec.engine(), exec.compileOutput(), visibleCases, hiddenCases);
        }
        if (!exec.ok() && (exec.stdout() == null || !exec.stdout().contains("__SB_CASE_"))) {
            String err = exec.stderr() != null && !exec.stderr().isBlank() ? exec.stderr() : exec.statusDescription();
            return buildErrorOutcome(problem.getId(), fullSubmit, exec.engine(), err, visibleCases, hiddenCases);
        }

        List<HarnessCaseOutput> outputs = sandboxService.parseOutputs(exec.stdout(), targetCases.size());
        List<CaseResult> visibleResults = new ArrayList<>();
        int examplePassed = 0;
        for (int i = 0; i < visibleCases.size(); i++) {
            CodingTestCase tc = visibleCases.get(i);
            HarnessCaseOutput out = outputs.get(i);
            Object expected = sandboxService.parseJsonOrRaw(tc.getExpectedOutputJson());
            boolean passed = out.ok() && sandboxService.compareOutputs(expected, out.output());
            if (passed) examplePassed++;
            visibleResults.add(new CaseResult(
                    tc.getId(),
                    tc.getLabel(),
                    sandboxService.parseJsonMap(tc.getInputJson()),
                    expected,
                    out.output(),
                    passed,
                    exec.timeMs(),
                    out.error()
            ));
        }

        int hiddenPassed = 0;
        List<Boolean> hiddenFlags = new ArrayList<>();
        for (int i = 0; i < hiddenCases.size(); i++) {
            CodingTestCase tc = hiddenCases.get(i);
            HarnessCaseOutput out = outputs.get(visibleCases.size() + i);
            Object expected = sandboxService.parseJsonOrRaw(tc.getExpectedOutputJson());
            boolean passed = out.ok() && sandboxService.compareOutputs(expected, out.output());
            if (passed) hiddenPassed++;
            hiddenFlags.add(passed);
        }

        boolean qualified = fullSubmit && isCodingQualified(examplePassed, hiddenPassed);
        int points = qualified ? 2 : 0;

        return new ProblemRunOutcomeResponse(
                problem.getId(),
                fullSubmit,
                exec.engine(),
                null,
                visibleResults,
                examplePassed,
                visibleCases.size(),
                hiddenPassed,
                hiddenCases.size(),
                hiddenFlags,
                qualified,
                points
        );
    }

    public static int calculateMcqPoints(int mcqCorrect) {
        if (mcqCorrect <= 0) return 0;
        return Math.min(10, mcqCorrect / 2);
    }

    public static boolean isCodingQualified(int examplePassed, int hiddenPassed) {
        return examplePassed >= 2 && hiddenPassed >= 2;
    }

    public static int calculateTotalAssessmentPoints(int mcqCorrect, int codingQualifiedCount) {
        int mcqPts = calculateMcqPoints(mcqCorrect);
        int codPts = Math.max(0, Math.min(5, codingQualifiedCount)) * 2;
        return mcqPts + codPts;
    }

    private ProblemRunOutcomeResponse buildErrorOutcome(String problemId,
                                                      boolean fullSubmit,
                                                      String engine,
                                                      String errMsg,
                                                      List<CodingTestCase> visibleCases,
                                                      List<CodingTestCase> hiddenCases) {
        List<CaseResult> visRes = visibleCases.stream()
                .map(tc -> new CaseResult(
                        tc.getId(),
                        tc.getLabel(),
                        sandboxService.parseJsonMap(tc.getInputJson()),
                        sandboxService.parseJsonOrRaw(tc.getExpectedOutputJson()),
                        null,
                        false,
                        0,
                        errMsg
                ))
                .toList();
        List<Boolean> hidFlags = hiddenCases.stream().map(tc -> false).toList();
        return new ProblemRunOutcomeResponse(
                problemId,
                fullSubmit,
                engine,
                errMsg,
                visRes,
                0,
                visibleCases.size(),
                0,
                hiddenCases.size(),
                hidFlags,
                false,
                0
        );
    }

    private List<String> readStringList(String json) {
        if (json == null || json.isBlank()) return List.of();
        return objectMapper.readValue(json, new TypeReference<>() {
        });
    }

    private Map<String, String> readStringMap(String json) {
        if (json == null || json.isBlank()) return Map.of();
        return objectMapper.readValue(json, new TypeReference<>() {
        });
    }
}
