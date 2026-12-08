package com.skillbridge.backend.institute.service;

import com.skillbridge.backend.application.dto.response.ApplicationResponse;
import com.skillbridge.backend.application.entity.Application;
import com.skillbridge.backend.application.repository.ApplicationRepository;
import com.skillbridge.backend.application.service.ApplicationService;
import com.skillbridge.backend.common.exception.ResourceNotFoundException;
import com.skillbridge.backend.common.util.SkillNameNormalizer;
import com.skillbridge.backend.institute.dto.request.AssignTrainingRequest;
import com.skillbridge.backend.institute.dto.response.DepartmentBreakdownDto;
import com.skillbridge.backend.institute.dto.response.IndustryDemandDto;
import com.skillbridge.backend.institute.dto.response.InstituteDashboardResponse;
import com.skillbridge.backend.institute.dto.response.InstituteDashboardResponse.SkillAggregateDto;
import com.skillbridge.backend.institute.dto.response.PlacementFunnelDto;
import com.skillbridge.backend.institute.entity.Institution;
import com.skillbridge.backend.institute.repository.InstitutionRepository;
import com.skillbridge.backend.opportunity.entity.Opportunity;
import com.skillbridge.backend.opportunity.entity.OpportunityRequiredSkill;
import com.skillbridge.backend.opportunity.repository.OpportunityRepository;
import com.skillbridge.backend.proctoring.dto.response.ViolationStatusResponse;
import com.skillbridge.backend.proctoring.service.ProctoringService;
import com.skillbridge.backend.student.dto.response.StudentProfileResponse;
import com.skillbridge.backend.student.dto.response.TrainingModuleResponse;
import com.skillbridge.backend.student.entity.AssignedTraining;
import com.skillbridge.backend.student.entity.Student;
import com.skillbridge.backend.student.entity.StudentSkill;
import com.skillbridge.backend.student.repository.AssignedTrainingRepository;
import com.skillbridge.backend.student.repository.StudentRepository;
import com.skillbridge.backend.student.repository.StudentSkillRepository;
import com.skillbridge.backend.student.service.StudentService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class InstituteAnalyticsService {

    private final InstitutionRepository institutionRepository;
    private final StudentRepository studentRepository;
    private final StudentSkillRepository studentSkillRepository;
    private final AssignedTrainingRepository trainingRepository;
    private final ApplicationRepository applicationRepository;
    private final OpportunityRepository opportunityRepository;
    private final StudentService studentService;
    private final ApplicationService applicationService;
    private final ProctoringService proctoringService;

    public InstituteAnalyticsService(InstitutionRepository institutionRepository,
                                     StudentRepository studentRepository,
                                     StudentSkillRepository studentSkillRepository,
                                     AssignedTrainingRepository trainingRepository,
                                     ApplicationRepository applicationRepository,
                                     OpportunityRepository opportunityRepository,
                                     StudentService studentService,
                                     ApplicationService applicationService,
                                     ProctoringService proctoringService) {
        this.institutionRepository = institutionRepository;
        this.studentRepository = studentRepository;
        this.studentSkillRepository = studentSkillRepository;
        this.trainingRepository = trainingRepository;
        this.applicationRepository = applicationRepository;
        this.opportunityRepository = opportunityRepository;
        this.studentService = studentService;
        this.applicationService = applicationService;
        this.proctoringService = proctoringService;
    }

    @Transactional(readOnly = true)
    public InstituteDashboardResponse getDashboard(String institutionId) {
        Institution inst = institutionRepository.findById(institutionId)
                .orElseThrow(() -> new ResourceNotFoundException("Institution not found: " + institutionId));

        List<Student> cohort = studentRepository.findCohortWithUser(inst.getId(), inst.getName());
        List<String> studentIds = cohort.stream().map(Student::getId).toList();

        Map<String, Map<String, Integer>> skillsByStudent = new HashMap<>();
        if (!studentIds.isEmpty()) {
            for (StudentSkill sk : studentSkillRepository.findByStudentIdIn(studentIds)) {
                skillsByStudent.computeIfAbsent(sk.getStudentId(), k -> new LinkedHashMap<>())
                        .put(sk.getSkillName(), sk.getScore());
            }
        }

        List<Application> cohortApps = studentIds.isEmpty()
                ? List.of()
                : applicationRepository.findByStudentIdInOrderByCreatedAtDesc(studentIds);

        Map<String, Opportunity> oppCache = new HashMap<>();
        opportunityRepository.findAll().forEach(o -> oppCache.put(o.getId(), o));
        Map<String, Student> studentMap = new HashMap<>();
        cohort.forEach(s -> studentMap.put(s.getId(), s));

        Map<String, int[]> skillTotalsMutable = new LinkedHashMap<>();
        List<Integer> studentMeans = new ArrayList<>();
        int tier1Count = 0;
        int tier2Count = 0;
        int tier3Count = 0;
        int flaggedCount = 0;
        int bannedCount = 0;

        Map<String, DeptAccumulator> deptMap = new LinkedHashMap<>();

        for (Student s : cohort) {
            int vCount = s.getViolationsCount();
            boolean banned = s.isBanned() || vCount >= 10;
            if (vCount > 0) flaggedCount++;
            if (banned) bannedCount++;

            Map<String, Integer> sSkills = skillsByStudent.getOrDefault(s.getId(), Map.of());
            int sSum = 0;
            int sCount = 0;
            List<Map.Entry<String, Integer>> techEntries = new ArrayList<>();

            for (Map.Entry<String, Integer> entry : sSkills.entrySet()) {
                if ("Platform Activities".equalsIgnoreCase(entry.getKey()) || entry.getValue() == null) {
                    continue;
                }
                String normSkill = SkillNameNormalizer.normalize(entry.getKey());
                int score = entry.getValue();
                int[] agg = skillTotalsMutable.computeIfAbsent(normSkill, k -> new int[4]); // ready, needImp, totalScore, count
                agg[3]++;
                agg[2] += score;
                if (score >= 700) agg[0]++;
                else agg[1]++;

                sSum += score;
                sCount++;
                techEntries.add(Map.entry(normSkill, score));
            }

            int sMean = sCount > 0 ? Math.round((float) sSum / sCount) : 0;
            studentMeans.add(sMean);
            if (sMean >= 700) tier1Count++;
            else if (sMean >= 600) tier2Count++;
            else tier3Count++;

            String dept = s.getDepartment() != null && !s.getDepartment().isBlank() ? s.getDepartment() : "CSE";
            DeptAccumulator acc = deptMap.computeIfAbsent(dept, DeptAccumulator::new);
            acc.enrolled++;
            acc.meanSum += sMean;
            acc.platformSum += sSkills.getOrDefault("Platform Activities", 700);
            if (sMean >= 700) acc.readyCount++;
            for (Map.Entry<String, Integer> te : techEntries) {
                acc.skillScores.computeIfAbsent(te.getKey(), k -> new ArrayList<>()).add(te.getValue());
            }
        }

        Map<String, SkillAggregateDto> skillTotals = new LinkedHashMap<>();
        skillTotalsMutable.forEach((k, v) -> skillTotals.put(k, new SkillAggregateDto(v[0], v[1], v[2], v[3])));

        List<DepartmentBreakdownDto> deptBreakdown = deptMap.values().stream()
                .map(d -> {
                    List<Application> deptApps = cohortApps.stream()
                            .filter(a -> {
                                Student st = studentMap.get(a.getStudentId());
                                String stDept = st != null && st.getDepartment() != null ? st.getDepartment() : "CSE";
                                return stDept.equals(d.department);
                            })
                            .toList();
                    long shortlistedOrSel = deptApps.stream()
                            .filter(a -> "Shortlisted".equalsIgnoreCase(a.getStatus()) || "Selected".equalsIgnoreCase(a.getStatus()))
                            .count();
                    List<String> topSkills = d.skillScores.entrySet().stream()
                            .map(e -> Map.entry(e.getKey(), e.getValue().stream().mapToInt(Integer::intValue).average().orElse(0)))
                            .sorted((a, b) -> Double.compare(b.getValue(), a.getValue()))
                            .limit(4)
                            .map(e -> e.getKey().replace(" Development", ""))
                            .toList();

                    return new DepartmentBreakdownDto(
                            d.department,
                            d.enrolled,
                            d.enrolled > 0 ? Math.round((float) d.meanSum / d.enrolled) : 0,
                            d.enrolled > 0 ? Math.round((float) d.platformSum / d.enrolled) : 0,
                            d.readyCount,
                            d.enrolled > 0 ? Math.round((d.readyCount * 100.0f) / d.enrolled) : 0,
                            deptApps.size(),
                            (int) shortlistedOrSel,
                            topSkills
                    );
                })
                .sorted((a, b) -> Integer.compare(b.meanSkillScore(), a.meanSkillScore()))
                .toList();

        // Industry Demand Comparison
        Map<String, int[]> demandMap = new LinkedHashMap<>(); // [reqSum, reqCount, maxReq]
        for (Opportunity opp : opportunityRepository.findByActiveTrueOrderByPostedAtDesc()) {
            if (opp.getRequiredSkills() == null) continue;
            for (OpportunityRequiredSkill rs : opp.getRequiredSkills()) {
                String norm = SkillNameNormalizer.normalize(rs.getSkillName());
                int[] dm = demandMap.computeIfAbsent(norm, k -> new int[3]);
                dm[0] += rs.getRequiredScore();
                dm[1]++;
                if (rs.getRequiredScore() > dm[2]) dm[2] = rs.getRequiredScore();
            }
        }

        List<IndustryDemandDto> demandComparison = demandMap.entrySet().stream()
                .map(e -> {
                    String skill = e.getKey();
                    int[] dm = e.getValue();
                    int avgReq = Math.round((float) dm[0] / dm[1]);
                    int[] supply = skillTotalsMutable.get(skill);
                    int evaluated = supply != null ? supply[3] : 0;
                    int avgCohort = (supply != null && supply[3] > 0) ? Math.round((float) supply[2] / supply[3]) : 0;
                    int delta = avgCohort - avgReq;

                    int meetingDemand = 0;
                    for (Student s : cohort) {
                        int sc = SkillNameNormalizer.resolveScore(skillsByStudent.getOrDefault(s.getId(), Map.of()), skill);
                        if (sc >= avgReq) meetingDemand++;
                    }
                    int meetingPct = !cohort.isEmpty() ? Math.round((meetingDemand * 100.0f) / cohort.size()) : 0;
                    return new IndustryDemandDto(skill, dm[1], avgReq, dm[2], avgCohort, delta, evaluated, meetingDemand, meetingPct);
                })
                .sorted(Comparator.comparingInt(IndustryDemandDto::demandRoles).reversed()
                        .thenComparingInt(IndustryDemandDto::delta))
                .toList();

        int screeningCount = (int) cohortApps.stream().filter(a -> "Screening".equalsIgnoreCase(a.getStatus())).count();
        int shortlistedCount = (int) cohortApps.stream().filter(a -> "Shortlisted".equalsIgnoreCase(a.getStatus())).count();
        int selectedCount = (int) cohortApps.stream().filter(a -> "Selected".equalsIgnoreCase(a.getStatus())).count();
        int meanSkillScore = !studentMeans.isEmpty()
                ? (int) Math.round(studentMeans.stream().mapToInt(Integer::intValue).average().orElse(0))
                : 0;
        int readyPct = !cohort.isEmpty() ? Math.round((tier1Count * 100.0f) / cohort.size()) : 0;

        List<StudentProfileResponse> studentProfiles = cohort.stream().map(studentService::toProfileResponse).toList();
        List<ApplicationResponse> appResponses = cohortApps.stream()
                .map(a -> applicationService.toResponse(a, studentMap.get(a.getStudentId()), oppCache.get(a.getOpportunityId())))
                .toList();

        return new InstituteDashboardResponse(
                inst.getId(),
                inst.getName(),
                inst.getLocation(),
                inst.getWebsite(),
                inst.getTotalStudentsCapacity(),
                cohort.size(),
                meanSkillScore,
                tier1Count,
                tier2Count,
                tier3Count,
                readyPct,
                readyPct + "%",
                flaggedCount,
                bannedCount,
                skillTotals,
                deptBreakdown,
                demandComparison,
                new PlacementFunnelDto(cohortApps.size(), screeningCount, shortlistedCount, selectedCount),
                studentProfiles,
                appResponses
        );
    }

    @Transactional(readOnly = true)
    public List<StudentProfileResponse> listCohortStudents(String institutionId) {
        Institution inst = institutionRepository.findById(institutionId)
                .orElseThrow(() -> new ResourceNotFoundException("Institution not found: " + institutionId));
        return studentRepository.findCohortWithUser(inst.getId(), inst.getName()).stream()
                .map(studentService::toProfileResponse)
                .toList();
    }

    @Transactional
    public TrainingModuleResponse assignTraining(String institutionId, String studentId, AssignTrainingRequest req) {
        studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));
        String topic = req.topic().trim();
        AssignedTraining training = trainingRepository.findByStudentIdAndTopicIgnoreCase(studentId, topic)
                .orElseGet(() -> {
                    AssignedTraining t = new AssignedTraining();
                    t.setId("trn_" + UUID.randomUUID().toString().substring(0, 8));
                    t.setStudentId(studentId);
                    return t;
                });
        training.setAssignedByInstitutionId(institutionId);
        training.setTopic(topic);
        training.setNote(req.note() != null && !req.note().isBlank()
                ? req.note().trim()
                : "Assigned by Academic Placement Cell to bridge threshold gap.");
        training.setAssignedDate(LocalDate.now().toString());
        training.setStatus("IN_PROGRESS");

        return studentService.toTrainingResponse(trainingRepository.save(training));
    }

    @Transactional
    public ViolationStatusResponse unbanStudent(String studentId) {
        return proctoringService.unbanStudent(studentId);
    }

    private static final class DeptAccumulator {
        final String department;
        int enrolled = 0;
        int meanSum = 0;
        int platformSum = 0;
        int readyCount = 0;
        final Map<String, List<Integer>> skillScores = new LinkedHashMap<>();

        DeptAccumulator(String department) {
            this.department = department;
        }
    }
}
