package com.skillbridge.backend.integration;

import com.skillbridge.backend.assessment.entity.CodingProblem;
import com.skillbridge.backend.assessment.entity.McqQuestion;
import com.skillbridge.backend.assessment.repository.CodingProblemRepository;
import com.skillbridge.backend.assessment.repository.McqQuestionRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("dev")
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_CLASS)
class SkillBridgeEndToEndScenarioTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private McqQuestionRepository mcqRepository;

    @Autowired
    private CodingProblemRepository codingProblemRepository;

    @Test
    void fullMultiInstituteMultiCompanyLifecycleAndReporting() throws Exception {
        StringBuilder report = new StringBuilder();
        report.append("\n================ SKILLBRIDGE END-TO-END SIMULATION REPORT ================\n");

        // ---------------------------------------------------------------------
        // 1. Register 2 New Institutes (+ seeded Apex Institute of Technology)
        // ---------------------------------------------------------------------
        ActorSession iitMadras = registerInstitute("IIT Madras", "placement@iitm.ac.in", "Chennai, Tamil Nadu", "https://iitm.ac.in");
        ActorSession nitTrichy = registerInstitute("NIT Trichy", "tnp@nitt.edu", "Tiruchirappalli, Tamil Nadu", "https://nitt.edu");
        ActorSession apexInst = login("institute@gmail.com", "123", "INSTITUTE");
        report.append(String.format("[INSTITUTES] Registered: IIT Madras (%s), NIT Trichy (%s), Seeded: Apex (%s)%n",
                iitMadras.actorId, nitTrichy.actorId, apexInst.actorId));

        // ---------------------------------------------------------------------
        // 2. Register 2 New Companies (+ seeded ABC Tech & CyberDynamics)
        // ---------------------------------------------------------------------
        ActorSession finCore = registerCompany("FinCore Cloud", "hiring@fincore.io", "FinTech & Distributed Systems", "Mumbai / Hybrid");
        ActorSession quantumAi = registerCompany("QuantumAI Labs", "talent@quantumai.dev", "Applied AI & Cloud", "Bengaluru / Remote");
        ActorSession abcTech = login("company@gmail.com", "123", "COMPANY");

        // Tune FinCore Cloud assessment config (pass threshold 16/20, 4 max warnings)
        mockMvc.perform(put("/api/v1/companies/me/assessment-config")
                        .header("Authorization", "Bearer " + finCore.token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"maxWarnings\":4,\"passingThreshold\":16,\"examDurationMin\":25}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.passingThreshold").value(16));

        // Post diverse roles across FinCore Cloud and QuantumAI Labs
        String finCoreInternId = createOpportunity(finCore.token,
                "Junior Java Microservices Intern", "Internship", "₹35,000 / mo", "6 Months", "Mumbai",
                Map.of("Java", 16, "SQL", 10));
        String finCoreSeniorJobId = createOpportunity(finCore.token,
                "Senior Distributed Systems Engineer", "Job", "18.0 LPA", "Full-Time", "Mumbai / Hybrid",
                Map.of("Java", 800, "Spring Boot", 700, "SQL", 750));
        String quantumPythonRoleId = createOpportunity(quantumAi.token,
                "Associate Python & AI Fellow", "Internship", "₹30,000 / mo", "4 Months", "Bengaluru",
                Map.of("Python", 16));
        String quantumMlJobId = createOpportunity(quantumAi.token,
                "Applied ML Systems Engineer", "Job", "16.5 LPA", "Full-Time", "Remote",
                Map.of("Python", 820, "AI/ML Engineering", 800, "SQL", 700));
        String quantumWorkshopId = createOpportunity(quantumAi.token,
                "Cloud & Security Sandbox Workshop", "Workshop", "₹12,000 + Cert", "3 Weeks", "Virtual",
                Map.of("Python", 700, "Git", 650));

        report.append(String.format("[OPPORTUNITIES] Created 5 roles across FinCore Cloud (%s, %s) & QuantumAI Labs (%s, %s, %s)%n",
                finCoreInternId, finCoreSeniorJobId, quantumPythonRoleId, quantumMlJobId, quantumWorkshopId));

        // ---------------------------------------------------------------------
        // 3. Register Diverse Student Profiles via Institute Verification Code
        // ---------------------------------------------------------------------
        ActorSession aarav = registerStudentWithInstituteVerification(
                "Aarav Mehta", "23CS041", "aarav.mehta@iitm.ac.in", "IIT Madras", iitMadras.token, "CSE", "3rd Year");
        ActorSession diya = registerStudentWithInstituteVerification(
                "Diya Kulkarni", "22AI018", "diya.k@nitt.edu", "NIT Trichy", nitTrichy.token, "AI/ML", "4th Year");
        ActorSession karan = registerStudentWithInstituteVerification(
                "Karan Malhotra", "23EC077", "karan.m@iitm.ac.in", "IIT Madras", iitMadras.token, "ECE", "3rd Year");

        // Update profiles, add certificates, sync external coding platforms
        mockMvc.perform(put("/api/v1/students/me")
                        .header("Authorization", "Bearer " + aarav.token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"cgpa\":\"9.2\",\"bio\":\"JVM & Distributed Systems enthusiast\",\"githubUrl\":\"https://github.com/aarav-m\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.cgpa").value("9.2"));

        String certCredId = addCertificate(aarav.token, "Oracle Certified Java Professional", "Oracle", "ORA-IITM-2026");
        mockMvc.perform(get("/api/v1/certificates/verify/" + certCredId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Oracle Certified Java Professional"));

        JsonNode aaravSync = syncPlatforms(aarav.token, "https://github.com/aarav-m", "raft-kv-store",
                List.of(
                        Map.of("name", "LeetCode", "url", "https://leetcode.com/u/aarav_m"),
                        Map.of("name", "Codeforces", "url", "https://codeforces.com/profile/aarav_cf")
                ));
        JsonNode diyaSync = syncPlatforms(diya.token, "https://github.com/diya-ml", "torch-rag-bench",
                List.of(
                        Map.of("name", "LeetCode", "url", "https://leetcode.com/u/diya_ml"),
                        Map.of("name", "HackerRank", "url", "https://hackerrank.com/profile/diya_k")
                ));
        report.append(String.format("[ACTIVITY SYNC] Aarav Platform Activities=%d | Diya Platform Activities=%d%n",
                aaravSync.path("totalScore").asInt(), diyaSync.path("totalScore").asInt()));

        // ---------------------------------------------------------------------
        // 4. Matchmaking Gate Before Assessments (Verify 422 SkillGapException)
        // ---------------------------------------------------------------------
        MvcResult preGate = mockMvc.perform(post("/api/v1/applications/apply/" + finCoreInternId)
                        .header("Authorization", "Bearer " + aarav.token))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.data.matchPercentage").value(0))
                .andReturn();
        report.append("[MATCHMAKING GATE - PRE-TEST] Aarav -> FinCore Intern blocked (422), gaps="
                + objectMapper.readTree(preGate.getResponse().getContentAsString()).at("/data/gaps") + "\n");

        // ---------------------------------------------------------------------
        // 5. Real Assessments (MCQs + Live Sandbox Code Execution) to Build Skills
        // ---------------------------------------------------------------------
        // Aarav takes Java Development (solves 16 MCQs + 5 JavaScript solutions in Sandbox -> +18 pts)
        JsonNode aaravJavaRes = takeAndPassAssessment(aarav.token, "Java Development", 16, true);
        // Aarav takes SQL (solves 20 MCQs + 5 solutions -> +20 pts)
        JsonNode aaravSqlRes = takeAndPassAssessment(aarav.token, "SQL", 20, true);
        // Diya takes Python Development (solves 18 MCQs + 5 solutions -> +19 pts)
        JsonNode diyaPyRes = takeAndPassAssessment(diya.token, "Python Development", 18, true);

        report.append(String.format("[ASSESSMENTS] Aarav Java=%d (+%d), Aarav SQL=%d (+%d) | Diya Python=%d (+%d)%n",
                aaravJavaRes.path("newScore").asInt(), aaravJavaRes.path("earnedPoints").asInt(),
                aaravSqlRes.path("newScore").asInt(), aaravSqlRes.path("earnedPoints").asInt(),
                diyaPyRes.path("newScore").asInt(), diyaPyRes.path("earnedPoints").asInt()));

        assertThat(aaravJavaRes.path("newScore").asInt()).isEqualTo(18);
        assertThat(aaravSqlRes.path("newScore").asInt()).isEqualTo(20);
        assertThat(diyaPyRes.path("newScore").asInt()).isEqualTo(19);

        // Also have seeded students (Vikram, Meera, Rahul) compete across companies
        ActorSession vikram = login("vikram@iith.ac.in", "123", "STUDENT");
        ActorSession meera = login("meera.nair@apexuniv.edu", "123", "STUDENT");
        ActorSession rahul = login("student@gmail.com", "123", "STUDENT");

        // Rahul takes React assessment (+16 pts -> 600 + 16 = 616)
        JsonNode rahulReactRes = takeAndPassAssessment(rahul.token, "React", 12, true);
        assertThat(rahulReactRes.path("previousScore").asInt()).isEqualTo(600);
        assertThat(rahulReactRes.path("newScore").asInt()).isEqualTo(616);

        // ---------------------------------------------------------------------
        // 6. Match & Apply Across Different Companies and Different Roles
        // ---------------------------------------------------------------------
        // Aarav qualifies for FinCore Junior Java Intern (18 >= 16, 20 >= 10), blocked on Senior Job (800/700/750)
        mockMvc.perform(get("/api/v1/opportunities/" + finCoreInternId + "/eligibility")
                        .header("Authorization", "Bearer " + aarav.token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.eligible").value(true))
                .andExpect(jsonPath("$.data.matchPercentage").value(100));

        String aaravAppId = apply(aarav.token, finCoreInternId);
        // Diya qualifies for QuantumAI Associate Python & AI Fellow (19 >= 16)
        String diyaAppId = apply(diya.token, quantumPythonRoleId);
        // Meera qualifies for QuantumAI Applied ML Systems Engineer (Python 870>=820, AI/ML 850>=800, SQL 720>=700)
        String meeraAppId = apply(meera.token, quantumMlJobId);
        // Vikram qualifies for FinCore Senior Distributed Systems Engineer (Java 900>=800, Spring 750>=700, SQL 820>=750)
        // AND QuantumAI Cloud & Security Workshop (Python 880>=700, Git 850>=650)
        String vikramFinAppId = apply(vikram.token, finCoreSeniorJobId);
        String vikramQWorkshopAppId = apply(vikram.token, quantumWorkshopId);

        report.append(String.format("[APPLICATIONS] Aarav->FinCore(%s), Diya->QuantumAI(%s), Meera->QuantumAI-ML(%s), Vikram->FinCoreSenior(%s) & QuantumWorkshop(%s)%n",
                aaravAppId, diyaAppId, meeraAppId, vikramFinAppId, vikramQWorkshopAppId));

        // ---------------------------------------------------------------------
        // 7. Screening, Resume Unlock, Messaging, Selection & Offer Acceptance
        // ---------------------------------------------------------------------
        // FinCore invites Aarav -> Aarav scores 17/20 (>= 16 custom threshold) -> Shortlisted & Resume Unlocked
        mockMvc.perform(post("/api/v1/companies/me/applicants/" + aaravAppId + "/invite")
                        .header("Authorization", "Bearer " + finCore.token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.screeningInvited").value(true));

        JsonNode aaravScreen = completeScreening(aarav.token, aaravAppId, 17);
        assertThat(aaravScreen.path("passed").asBoolean()).isTrue();
        assertThat(aaravScreen.path("resumeUnlocked").asBoolean()).isTrue();
        assertThat(aaravScreen.path("applicationStatus").asString()).isEqualTo("Shortlisted");

        // Vikram fails FinCore Senior screening with 12/20 (< 16 threshold) -> Under Review, resume locked
        JsonNode vikramScreen = completeScreening(vikram.token, vikramFinAppId, 12);
        assertThat(vikramScreen.path("passed").asBoolean()).isFalse();
        assertThat(vikramScreen.path("resumeUnlocked").asBoolean()).isFalse();
        assertThat(vikramScreen.path("applicationStatus").asString()).isEqualTo("Under Review");

        // Meera passes QuantumAI ML screening with 19/20 -> Shortlisted -> Selected -> Offer Issued -> Accepted
        completeScreening(meera.token, meeraAppId, 19);
        mockMvc.perform(patch("/api/v1/applications/" + meeraAppId + "/status")
                        .header("Authorization", "Bearer " + quantumAi.token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"Selected\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("Selected"));

        MvcResult meeraOffers = mockMvc.perform(get("/api/v1/offers/me")
                        .header("Authorization", "Bearer " + meera.token))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode offerNode = objectMapper.readTree(meeraOffers.getResponse().getContentAsString()).at("/data/0");
        String offerId = offerNode.path("id").asString();
        String offerCode = offerNode.path("credentialCode").asString();

        mockMvc.perform(patch("/api/v1/offers/" + offerId + "/accept")
                        .header("Authorization", "Bearer " + meera.token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("ACCEPTED"));

        mockMvc.perform(get("/api/v1/offers/verify/" + offerCode))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("ACCEPTED"))
                .andExpect(jsonPath("$.data.companyName").value("QuantumAI Labs"));

        // Two-way messaging between FinCore Cloud and Aarav
        mockMvc.perform(post("/api/v1/messages/send")
                        .header("Authorization", "Bearer " + finCore.token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "candidateId", aarav.actorId,
                                "opportunityTitle", "Junior Java Microservices Intern",
                                "text", "Hi Aarav, great 17/20 screening score! Panel interview Friday 4 PM."))))
                .andExpect(status().isOk());
        mockMvc.perform(post("/api/v1/messages/send")
                        .header("Authorization", "Bearer " + aarav.token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "companyId", finCore.actorId,
                                "text", "Confirmed! Looking forward to speaking with FinCore Cloud engineering."))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.messages.length()").value(2));

        // ---------------------------------------------------------------------
        // 8. Proctoring Violations -> 10-Point Ban -> Blocked -> Institute Unban
        // ---------------------------------------------------------------------
        MvcResult karanStart = mockMvc.perform(post("/api/v1/assessments/sessions")
                        .header("Authorization", "Bearer " + karan.token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"domainName\":\"C Programming\"}"))
                .andExpect(status().isCreated())
                .andReturn();
        String karanSessId = objectMapper.readTree(karanStart.getResponse().getContentAsString()).at("/data/sessionId").asString();

        // 5 warnings in active session -> session terminated, +1 cheat point
        for (int w = 1; w <= 5; w++) {
            mockMvc.perform(post("/api/v1/proctoring/events")
                            .header("Authorization", "Bearer " + karan.token)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(Map.of(
                                    "sessionId", karanSessId,
                                    "eventType", "TAB_SWITCH",
                                    "domain", "C Programming"))))
                    .andExpect(status().isOk());
        }
        // Exhaust remaining 9 cheat points -> reaches 10/10 -> banned!
        for (int c = 2; c <= 10; c++) {
            mockMvc.perform(post("/api/v1/proctoring/events")
                            .header("Authorization", "Bearer " + karan.token)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"eventType\":\"WARNINGS_EXHAUSTED\",\"domain\":\"C Programming\"}"))
                    .andExpect(status().isOk());
        }
        // Banned student blocked with 403
        mockMvc.perform(post("/api/v1/assessments/sessions")
                        .header("Authorization", "Bearer " + karan.token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"domainName\":\"SQL\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.data.isBanned").value(true));

        // IIT Madras unbans Karan -> allowed to start assessments again
        mockMvc.perform(post("/api/v1/institutes/me/students/" + karan.actorId + "/unban")
                        .header("Authorization", "Bearer " + iitMadras.token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.isBanned").value(false))
                .andExpect(jsonPath("$.data.violations").value(0));

        // ---------------------------------------------------------------------
        // 9. Training Assignment & Completion + Multi-Dashboard Snapshots
        // ---------------------------------------------------------------------
        MvcResult trnRes = mockMvc.perform(post("/api/v1/institutes/me/students/" + diya.actorId + "/trainings")
                        .header("Authorization", "Bearer " + nitTrichy.token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"topic\":\"AI/ML Engineering Sprint\",\"note\":\"Bridge threshold for 800+ ML roles\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("IN_PROGRESS"))
                .andReturn();
        String trnId = objectMapper.readTree(trnRes.getResponse().getContentAsString()).at("/data/id").asString();

        mockMvc.perform(patch("/api/v1/students/me/trainings/" + trnId + "/complete")
                        .header("Authorization", "Bearer " + diya.token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("COMPLETED"));

        // Collect final student profiles & dashboards
        JsonNode aaravProf = getJson(aarav.token, "/api/v1/students/me").path("data");
        JsonNode diyaProf = getJson(diya.token, "/api/v1/students/me").path("data");
        JsonNode karanProf = getJson(karan.token, "/api/v1/students/me").path("data");
        JsonNode rahulProf = getJson(rahul.token, "/api/v1/students/me").path("data");
        JsonNode iitmDash = getJson(iitMadras.token, "/api/v1/institutes/me/dashboard").path("data");
        JsonNode nittDash = getJson(nitTrichy.token, "/api/v1/institutes/me/dashboard").path("data");
        JsonNode apexDash = getJson(apexInst.token, "/api/v1/institutes/me/dashboard").path("data");
        JsonNode finDash = getJson(finCore.token, "/api/v1/companies/me/dashboard").path("data");
        JsonNode qaiDash = getJson(quantumAi.token, "/api/v1/companies/me/dashboard").path("data");
        JsonNode abcDash = getJson(abcTech.token, "/api/v1/companies/me/dashboard").path("data");

        report.append(String.format("[SCREENING & OFFERS]%n"));
        report.append(String.format("  Aarav -> FinCore Intern: score=%d/20, passed=%s, resumeUnlocked=%s, status=%s%n",
                aaravScreen.path("score").asInt(), aaravScreen.path("passed").asBoolean(),
                aaravScreen.path("resumeUnlocked").asBoolean(), aaravScreen.path("applicationStatus").asString()));
        report.append(String.format("  Vikram -> FinCore Senior: score=%d/20, passed=%s, resumeUnlocked=%s, status=%s%n",
                vikramScreen.path("score").asInt(), vikramScreen.path("passed").asBoolean(),
                vikramScreen.path("resumeUnlocked").asBoolean(), vikramScreen.path("applicationStatus").asString()));
        report.append(String.format("  Meera -> QuantumAI ML: offerId=%s, credentialCode=%s, status=ACCEPTED%n",
                offerId, offerCode));
        report.append(String.format("[PROCTORING & TRAININGS]%n"));
        report.append(String.format("  Karan (IIT Madras): hit 10/10 ban (403 blocked), then unbanned -> violations=%d, banned=%s%n",
                karanProf.path("violationsCount").asInt(), karanProf.path("isBanned").asBoolean()));
        report.append(String.format("  Diya (NIT Trichy): assigned & completed training %s -> %s%n",
                trnId, diyaProf.at("/assignedTrainings/0/status").asString()));
        report.append(String.format("[STUDENT SKILL VECTORS]%n"));
        report.append(String.format("  Aarav (IIT Madras, CSE): %s%n", aaravProf.path("skills")));
        report.append(String.format("  Diya  (NIT Trichy, AI/ML): %s%n", diyaProf.path("skills")));
        report.append(String.format("  Rahul (Apex Inst, CSE): %s%n", rahulProf.path("skills")));
        report.append(String.format("[INSTITUTE DASHBOARDS]%n"));
        report.append(String.format("  IIT Madras: students=%d, mean=%d, T1/T2/T3=%d/%d/%d, dept=%s, funnel=%s%n",
                iitmDash.path("totalStudents").asInt(), iitmDash.path("meanSkillScore").asInt(),
                iitmDash.path("tier1Count").asInt(), iitmDash.path("tier2Count").asInt(), iitmDash.path("tier3Count").asInt(),
                iitmDash.path("deptBreakdown"), iitmDash.path("funnel")));
        report.append(String.format("  NIT Trichy: students=%d, mean=%d, T1/T2/T3=%d/%d/%d, dept=%s, funnel=%s%n",
                nittDash.path("totalStudents").asInt(), nittDash.path("meanSkillScore").asInt(),
                nittDash.path("tier1Count").asInt(), nittDash.path("tier2Count").asInt(), nittDash.path("tier3Count").asInt(),
                nittDash.path("deptBreakdown"), nittDash.path("funnel")));
        report.append(String.format("  Apex Inst : students=%d, mean=%d, T1/T2/T3=%d/%d/%d, funnel=%s%n",
                apexDash.path("totalStudents").asInt(), apexDash.path("meanSkillScore").asInt(),
                apexDash.path("tier1Count").asInt(), apexDash.path("tier2Count").asInt(), apexDash.path("tier3Count").asInt(),
                apexDash.path("funnel")));
        report.append(String.format("[COMPANY DASHBOARDS]%n"));
        report.append(String.format("  FinCore Cloud : listings=%d, applicants=%d, passed=%d, shortlisted=%d, avgMatch=%d%%, conv=%d%%%n",
                finDash.path("activeListings").asInt(), finDash.path("totalApplicants").asInt(),
                finDash.path("screeningPassed").asInt(), finDash.path("shortlistedCount").asInt(),
                finDash.path("avgMatchScore").asInt(), finDash.path("conversionRate").asInt()));
        report.append(String.format("  QuantumAI Labs: listings=%d, applicants=%d, passed=%d, selected=%d, avgMatch=%d%%, conv=%d%%%n",
                qaiDash.path("activeListings").asInt(), qaiDash.path("totalApplicants").asInt(),
                qaiDash.path("screeningPassed").asInt(), qaiDash.path("selectedCount").asInt(),
                qaiDash.path("avgMatchScore").asInt(), qaiDash.path("conversionRate").asInt()));
        report.append(String.format("  ABC Tech      : listings=%d, applicants=%d, shortlisted=%d, selected=%d, avgMatch=%d%%, conv=%d%%%n",
                abcDash.path("activeListings").asInt(), abcDash.path("totalApplicants").asInt(),
                abcDash.path("shortlistedCount").asInt(), abcDash.path("selectedCount").asInt(),
                abcDash.path("avgMatchScore").asInt(), abcDash.path("conversionRate").asInt()));
        report.append("==========================================================================\n");

        System.out.println(report);

        assertThat(iitmDash.path("totalStudents").asInt()).isEqualTo(2);
        assertThat(nittDash.path("totalStudents").asInt()).isEqualTo(1);
        assertThat(finDash.path("totalApplicants").asInt()).isEqualTo(2);
        assertThat(qaiDash.path("totalApplicants").asInt()).isEqualTo(3);
        assertThat(qaiDash.path("selectedCount").asInt()).isEqualTo(1);
    }

    private JsonNode takeAndPassAssessment(String token, String domainName, int targetCorrectMcqs, boolean solveCodingWithRefSolution) throws Exception {
        MvcResult startRes = mockMvc.perform(post("/api/v1/assessments/sessions")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("domainName", domainName))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.mcqs.length()").value(20))
                .andExpect(jsonPath("$.data.codingProblems.length()").value(5))
                .andReturn();

        JsonNode data = objectMapper.readTree(startRes.getResponse().getContentAsString()).path("data");
        String sessionId = data.path("sessionId").asString();
        JsonNode mcqs = data.path("mcqs");
        JsonNode codingProblems = data.path("codingProblems");

        Map<String, Integer> mcqAnswers = new LinkedHashMap<>();
        for (int i = 0; i < mcqs.size(); i++) {
            String qId = mcqs.get(i).path("id").asString();
            McqQuestion q = mcqRepository.findById(qId).orElseThrow();
            mcqAnswers.put(qId, i < targetCorrectMcqs ? q.getCorrectOptionIndex() : (q.getCorrectOptionIndex() + 1) % 4);
        }

        Map<String, Map<String, String>> codingCodeMap = new LinkedHashMap<>();
        if (solveCodingWithRefSolution) {
            for (int i = 0; i < codingProblems.size(); i++) {
                String pId = codingProblems.get(i).path("id").asString();
                CodingProblem prob = codingProblemRepository.findById(pId).orElseThrow();
                Map<String, String> solutions = objectMapper.readValue(prob.getSolutionCodeJson(), new TypeReference<>() {
                });
                String jsCode = solutions.get("javascript");
                if (jsCode != null && !jsCode.isBlank()) {
                    // Exercise live /run endpoint on the first coding problem to verify sandbox execution!
                    if (i == 0) {
                        mockMvc.perform(post("/api/v1/assessments/sessions/" + sessionId + "/run")
                                        .header("Authorization", "Bearer " + token)
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .content(objectMapper.writeValueAsString(Map.of(
                                                "problemId", pId,
                                                "language", "javascript",
                                                "sourceCode", jsCode,
                                                "fullSubmit", true))))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.data.qualified").value(true))
                                .andExpect(jsonPath("$.data.points").value(2));
                    }
                    codingCodeMap.put(pId, Map.of("javascript", jsCode));
                }
            }
        }

        MvcResult submitRes = mockMvc.perform(post("/api/v1/assessments/sessions/" + sessionId + "/submit")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "mcqAnswers", mcqAnswers,
                                "codingCodeMap", codingCodeMap,
                                "timedOut", false))))
                .andExpect(status().isOk())
                .andReturn();

        return objectMapper.readTree(submitRes.getResponse().getContentAsString()).path("data");
    }

    private JsonNode completeScreening(String token, String applicationId, int targetCorrect) throws Exception {
        MvcResult start = mockMvc.perform(post("/api/v1/applications/" + applicationId + "/screening/start")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode questions = objectMapper.readTree(start.getResponse().getContentAsString()).at("/data/questions");
        Map<String, Integer> answers = new LinkedHashMap<>();
        for (int i = 0; i < questions.size(); i++) {
            String qId = questions.get(i).path("id").asString();
            McqQuestion q = mcqRepository.findById(qId).orElseThrow();
            answers.put(qId, i < targetCorrect ? q.getCorrectOptionIndex() : (q.getCorrectOptionIndex() + 1) % 4);
        }
        MvcResult sub = mockMvc.perform(post("/api/v1/applications/" + applicationId + "/screening/submit")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("answers", answers))))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(sub.getResponse().getContentAsString()).path("data");
    }

    private ActorSession registerInstitute(String name, String email, String location, String website) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/v1/auth/register/institute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", name, "email", email, "password", "pass123",
                                "location", location, "website", website))))
                .andExpect(status().isCreated())
                .andReturn();
        return extractActor(res);
    }

    private ActorSession registerCompany(String name, String email, String industry, String location) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/v1/auth/register/company")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", name, "email", email, "password", "pass123",
                                "industry", industry, "location", location))))
                .andExpect(status().isCreated())
                .andReturn();
        return extractActor(res);
    }

    private ActorSession registerStudentWithInstituteVerification(String name, String rollNumber, String email,
                                                                  String college, String instituteToken,
                                                                  String branch, String year) throws Exception {
        // Step 1: Student sends verification request during sign up
        MvcResult reqRes = mockMvc.perform(post("/api/v1/auth/student-verification/request")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "fullName", name,
                                "rollNumber", rollNumber,
                                "email", email,
                                "branch", branch,
                                "collegeName", college))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("PENDING"))
                .andReturn();
        String requestId = objectMapper.readTree(reqRes.getResponse().getContentAsString()).at("/data/id").asString();

        // Step 2: Attempting registration before approval or with wrong code is rejected
        mockMvc.perform(post("/api/v1/auth/register/student")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", name, "email", email, "password", "pass123",
                                "college", college, "department", branch, "year", year,
                                "rollNumber", rollNumber, "verificationCode", "SBV-WRONG1"))))
                .andExpect(status().isBadRequest());

        // Step 3: Institute reviews incoming requests and approves + dispatches confirmation email with code
        mockMvc.perform(get("/api/v1/institutes/me/verifications")
                        .header("Authorization", "Bearer " + instituteToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(requestId));

        MvcResult approveRes = mockMvc.perform(post("/api/v1/institutes/me/verifications/" + requestId + "/approve")
                        .header("Authorization", "Bearer " + instituteToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("APPROVED"))
                .andExpect(jsonPath("$.data.emailDispatched").value(true))
                .andReturn();

        String code = objectMapper.readTree(approveRes.getResponse().getContentAsString())
                .at("/data/verificationCode").asString();
        assertThat(code).startsWith("SBV-");

        // Step 4: Student completes Sign Up using the confirmation code from the institute email
        MvcResult regRes = mockMvc.perform(post("/api/v1/auth/register/student")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", name, "email", email, "password", "pass123",
                                "college", college, "department", branch, "year", year,
                                "rollNumber", rollNumber, "verificationCode", code))))
                .andExpect(status().isCreated())
                .andReturn();
        return extractActor(regRes);
    }

    private ActorSession login(String email, String password, String role) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", email, "password", password, "role", role))))
                .andExpect(status().isOk())
                .andReturn();
        return extractActor(res);
    }

    private String createOpportunity(String companyToken, String title, String type, String stipend,
                                     String duration, String location, Map<String, Integer> requiredSkills) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/v1/opportunities")
                        .header("Authorization", "Bearer " + companyToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", title, "type", type, "stipend", stipend,
                                "duration", duration, "location", location,
                                "openings", 5, "requiredSkills", requiredSkills))))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).at("/data/id").asString();
    }

    private String addCertificate(String studentToken, String name, String issuer, String credId) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/v1/certificates")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", name, "issuer", issuer, "credentialId", credId))))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).at("/data/credentialId").asString();
    }

    private JsonNode syncPlatforms(String studentToken, String ghUrl, String ghRepo, List<Map<String, String>> platforms) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/v1/activities/sync")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "githubUrl", ghUrl, "githubRepo", ghRepo, "platforms", platforms))))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).path("data");
    }

    private String apply(String studentToken, String opportunityId) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/v1/applications/apply/" + opportunityId)
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).at("/data/id").asString();
    }

    private JsonNode getJson(String token, String uri) throws Exception {
        MvcResult res = mockMvc.perform(get(uri).header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString());
    }

    private ActorSession extractActor(MvcResult res) throws Exception {
        JsonNode root = objectMapper.readTree(res.getResponse().getContentAsString()).path("data");
        return new ActorSession(
                root.at("/user/actorId").asString(),
                root.path("accessToken").asString()
        );
    }

    private record ActorSession(String actorId, String token) {
    }
}
