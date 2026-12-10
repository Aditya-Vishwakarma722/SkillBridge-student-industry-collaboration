package com.skillbridge.backend.integration;

import com.skillbridge.backend.assessment.entity.McqQuestion;
import com.skillbridge.backend.assessment.repository.McqQuestionRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.LinkedHashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("dev")
class SkillBridgeFlowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private McqQuestionRepository mcqQuestionRepository;

    @Test
    void fullMatchmakingApplyScreenShortlistAndOfferFlow() throws Exception {
        // 1. Login as Rahul (student@gmail.com / 123)
        String rahulToken = loginAndGetAccessToken("student@gmail.com", "123", "STUDENT");
        String companyToken = loginAndGetAccessToken("company@gmail.com", "123", "COMPANY");
        String instituteToken = loginAndGetAccessToken("institute@gmail.com", "123", "INSTITUTE");

        // 2. Matchmaking Gate blocks opp_2 because Rahul's React score is 600 < 750
        mockMvc.perform(post("/api/v1/applications/apply/opp_2")
                        .header("Authorization", "Bearer " + rahulToken))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.data.gaps[0].skill").value("React"))
                .andExpect(jsonPath("$.data.gaps[0].gap").value(150));

        // 3. Apply to opp_1 (Java Backend Intern) where Rahul meets all thresholds
        MvcResult applyResult = mockMvc.perform(post("/api/v1/applications/apply/opp_1")
                        .header("Authorization", "Bearer " + rahulToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("Screening"))
                .andExpect(jsonPath("$.data.resumeUnlocked").value(false))
                .andReturn();

        String applicationId = objectMapper.readTree(applyResult.getResponse().getContentAsString())
                .at("/data/id").asString();
        assertThat(applicationId).isNotBlank();

        // 4. Start 20-question screening test
        MvcResult startScreeningResult = mockMvc.perform(post("/api/v1/applications/" + applicationId + "/screening/start")
                        .header("Authorization", "Bearer " + rahulToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.questions.length()").value(20))
                .andReturn();

        JsonNode questionsNode = objectMapper.readTree(startScreeningResult.getResponse().getContentAsString())
                .at("/data/questions");

        // Build answers for >= 15 correct using repository lookup (test-only verification)
        Map<String, Integer> answers = new LinkedHashMap<>();
        for (int i = 0; i < questionsNode.size(); i++) {
            String qId = questionsNode.get(i).get("id").asString();
            McqQuestion q = mcqQuestionRepository.findById(qId).orElseThrow();
            answers.put(qId, i < 18 ? q.getCorrectOptionIndex() : (q.getCorrectOptionIndex() + 1) % 4);
        }

        // 5. Submit screening -> score 18/20 >= 15 -> Shortlisted & Resume Unlocked
        mockMvc.perform(post("/api/v1/applications/" + applicationId + "/screening/submit")
                        .header("Authorization", "Bearer " + rahulToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("answers", answers))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.score").value(18))
                .andExpect(jsonPath("$.data.passed").value(true))
                .andExpect(jsonPath("$.data.resumeUnlocked").value(true))
                .andExpect(jsonPath("$.data.applicationStatus").value("Shortlisted"));

        // 6. Company marks Rahul Selected -> Offer Letter automatically generated
        mockMvc.perform(patch("/api/v1/applications/" + applicationId + "/status")
                        .header("Authorization", "Bearer " + companyToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"Selected\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("Selected"));

        mockMvc.perform(get("/api/v1/offers/me")
                        .header("Authorization", "Bearer " + rahulToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].applicationId").value(applicationId))
                .andExpect(jsonPath("$.data[0].status").value("ISSUED"));

        // 7. Institute analytics & unban flow for seeded banned student (std_rohan)
        mockMvc.perform(get("/api/v1/institutes/me/dashboard")
                        .header("Authorization", "Bearer " + instituteToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.collegeName").value("Apex Institute of Technology"))
                .andExpect(jsonPath("$.data.bannedCount").value(1));

        mockMvc.perform(post("/api/v1/institutes/me/students/std_rohan/unban")
                        .header("Authorization", "Bearer " + instituteToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.isBanned").value(false))
                .andExpect(jsonPath("$.data.violations").value(0));
    }

    @Test
    void healthAndDomainCatalogEndpointsRespondCleanly() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ok"));

        mockMvc.perform(get("/api/v1/assessments/domains"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(18));
    }

    @Test
    void assessmentSessionActivitySyncCompanyAndMessagingEndpointsWorkEndToEnd() throws Exception {
        String priyaToken = loginAndGetAccessToken("priya.patel@apexuniv.edu", "123", "STUDENT");
        String companyToken = loginAndGetAccessToken("company@gmail.com", "123", "COMPANY");

        // Start Java Development assessment -> 20 MCQs & 5 coding problems (2 Easy, 2 Medium, 1 Hard)
        MvcResult startRes = mockMvc.perform(post("/api/v1/assessments/sessions")
                        .header("Authorization", "Bearer " + priyaToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"domainName\":\"Java Development\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.mcqs.length()").value(20))
                .andExpect(jsonPath("$.data.codingProblems.length()").value(5))
                .andReturn();

        JsonNode startData = objectMapper.readTree(startRes.getResponse().getContentAsString()).path("data");
        String sessionId = startData.path("sessionId").asString();
        JsonNode mcqs = startData.path("mcqs");

        Map<String, Integer> mcqAnswers = new LinkedHashMap<>();
        for (int i = 0; i < 6; i++) {
            String qId = mcqs.get(i).get("id").asString();
            McqQuestion q = mcqQuestionRepository.findById(qId).orElseThrow();
            mcqAnswers.put(qId, q.getCorrectOptionIndex());
        }

        // Submit 6 correct MCQs -> floor(6/2) = +3 pts
        mockMvc.perform(post("/api/v1/assessments/sessions/" + sessionId + "/submit")
                        .header("Authorization", "Bearer " + priyaToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "mcqAnswers", mcqAnswers,
                                "codingCodeMap", Map.of(),
                                "timedOut", false
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.mcqPoints").value(3))
                .andExpect(jsonPath("$.data.previousScore").value(820))
                .andExpect(jsonPath("$.data.newScore").value(823));

        // Sync Platform Activities
        mockMvc.perform(post("/api/v1/activities/sync")
                        .header("Authorization", "Bearer " + priyaToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"githubUrl\":\"https://github.com/priyapatel\",\"githubRepo\":\"react-cloud-platform\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalScore").isNumber());

        // Company dashboard & recruiter message
        mockMvc.perform(get("/api/v1/companies/me/dashboard")
                        .header("Authorization", "Bearer " + companyToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.profile.name").value("ABC Tech"));

        mockMvc.perform(post("/api/v1/messages/send")
                        .header("Authorization", "Bearer " + companyToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"candidateId\":\"std_priya\",\"opportunityTitle\":\"Java Backend Intern\",\"text\":\"Interview confirmed for tomorrow.\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.studentId").value("std_priya"));
    }

    @Test
    void studentSignupLinksCollegeByCollegeEmailAndVerifiesCode() throws Exception {
        // 1. Register a distinct institute with a College Email
        String instPayload = objectMapper.writeValueAsString(Map.of(
                "name", "VIT Vellore",
                "email", "placement.vit@gmail.com",
                "password", "vit123",
                "location", "Vellore, TN",
                "website", "https://vit.ac.in"
        ));
        MvcResult instRes = mockMvc.perform(post("/api/v1/auth/register/institute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(instPayload))
                .andExpect(status().isCreated())
                .andReturn();
        String vitToken = objectMapper.readTree(instRes.getResponse().getContentAsString())
                .at("/data/accessToken").asString();

        // 2. Resolve college solely via College Email (exact match, works even for @gmail.com)
        mockMvc.perform(get("/api/v1/auth/institutes/resolve")
                        .param("collegeEmail", "placement.vit@gmail.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("VIT Vellore"));

        // 3. Submit student verification request passing ONLY collegeEmail (no collegeName)
        String verifyReqPayload = objectMapper.writeValueAsString(Map.of(
                "fullName", "Siddharth Nair",
                "rollNumber", "23BCE1042",
                "email", "siddharth@student.org",
                "branch", "CSE",
                "collegeEmail", "placement.vit@gmail.com"
        ));
        MvcResult verRes = mockMvc.perform(post("/api/v1/auth/student-verification/request")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(verifyReqPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.collegeName").value("VIT Vellore"))
                .andExpect(jsonPath("$.data.collegeEmail").value("placement.vit@gmail.com"))
                .andReturn();
        String reqId = objectMapper.readTree(verRes.getResponse().getContentAsString())
                .at("/data/id").asString();

        // 4. Institute approves & issues verification code
        MvcResult approveRes = mockMvc.perform(post("/api/v1/institutes/me/verifications/" + reqId + "/approve")
                        .header("Authorization", "Bearer " + vitToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("APPROVED"))
                .andReturn();
        String code = objectMapper.readTree(approveRes.getResponse().getContentAsString())
                .at("/data/verificationCode").asString();
        assertThat(code).startsWith("SBV-");

        // 5. Complete student sign up supplying collegeEmail instead of college name
        String regPayload = objectMapper.writeValueAsString(Map.of(
                "name", "Siddharth Nair",
                "email", "siddharth@student.org",
                "password", "stud123",
                "collegeEmail", "placement.vit@gmail.com",
                "department", "CSE",
                "rollNumber", "23BCE1042",
                "verificationCode", code
        ));
        mockMvc.perform(post("/api/v1/auth/register/student")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(regPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.user.contextLabel").value("VIT Vellore"));
    }

    @Test
    void companyInstituteLinkedInConnectionSystemWorksEndToEnd() throws Exception {
        String abcToken = loginAndGetAccessToken("company@gmail.com", "123", "COMPANY");
        String apexToken = loginAndGetAccessToken("institute@gmail.com", "123", "INSTITUTE");

        // 1. Seeded partnership between ABC Tech & Apex Institute shows CONNECTED & partner flags applicants
        mockMvc.perform(get("/api/v1/companies/me/connections")
                        .header("Authorization", "Bearer " + abcToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.connectedCount").value(1))
                .andExpect(jsonPath("$.data.directory[0].institutionName").value("Apex Institute of Technology"))
                .andExpect(jsonPath("$.data.directory[0].status").value("CONNECTED"));

        mockMvc.perform(get("/api/v1/companies/me/applicants")
                        .header("Authorization", "Bearer " + abcToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].partnerInstitute").value(true));

        // 2. Register a second institute & send connection request from ABC Tech
        MvcResult nitRes = mockMvc.perform(post("/api/v1/auth/register/institute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "NIT Warangal",
                                "email", "tpo@nitw.ac.in",
                                "password", "nit123",
                                "location", "Warangal, TS",
                                "website", "https://nitw.ac.in"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode nitNode = objectMapper.readTree(nitRes.getResponse().getContentAsString()).path("data");
        String nitToken = nitNode.path("accessToken").asString();
        String nitInstId = nitNode.path("user").path("actorId").asString();

        MvcResult reqRes = mockMvc.perform(post("/api/v1/companies/me/connections")
                        .header("Authorization", "Bearer " + abcToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "targetId", nitInstId,
                                "partnershipType", "Preferred Talent Alliance",
                                "note", "Looking to hire CSE & ECE interns for 2027."
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("PENDING"))
                .andExpect(jsonPath("$.data.direction").value("SENT"))
                .andReturn();
        String connId = objectMapper.readTree(reqRes.getResponse().getContentAsString())
                .at("/data/connectionId").asString();

        // 3. NIT Warangal sees incoming invitation and accepts -> both sides become CONNECTED
        mockMvc.perform(get("/api/v1/institutes/me/connections")
                        .header("Authorization", "Bearer " + nitToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.incomingCount").value(1));

        mockMvc.perform(post("/api/v1/institutes/me/connections/" + connId + "/accept")
                        .header("Authorization", "Bearer " + nitToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("CONNECTED"))
                .andExpect(jsonPath("$.data.direction").value("CONNECTED"));

        mockMvc.perform(get("/api/v1/companies/me/connections")
                        .header("Authorization", "Bearer " + abcToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.connectedCount").value(2));

        // 4. Apex accepts CyberDynamics's seeded pending request
        MvcResult apexConnList = mockMvc.perform(get("/api/v1/institutes/me/connections")
                        .header("Authorization", "Bearer " + apexToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.connectedCount").value(1))
                .andExpect(jsonPath("$.data.incomingCount").value(1))
                .andReturn();
        assertThat(apexConnList.getResponse().getContentAsString()).contains("conn_apex_cyber");
    }

    private String loginAndGetAccessToken(String email, String password, String role) throws Exception {
        String body = objectMapper.writeValueAsString(Map.of(
                "email", email,
                "password", password,
                "role", role
        ));
        MvcResult res = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString())
                .at("/data/accessToken").asString();
    }
}
