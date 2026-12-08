# SkillBridge Backend — Spring Boot Architecture & Module Blueprint

Enterprise REST backend for **SkillBridge** (Academic & Industry Collaboration Platform), built with **Java 21+ / Spring Boot**, **Spring Security (Stateless JWT)**, **Spring Data JPA (Hibernate)**, **PostgreSQL 16**, and **Flyway**.

---

## 1. Complete Directory & Package Layout

```text
skillbridge-backend/
├── pom.xml                                              # Maven dependencies (Spring Web, Security, JPA, Postgres, Flyway, JWT)
├── Dockerfile                                           # Instructions to package the app into a container
├── docker-compose.yml                                   # Starts PostgreSQL 16 + Spring Boot together with one command
│
└── src/
    ├── main/
    │   ├── resources/
    │   │   ├── application.yml                          # Shared settings (app name, virtual threads, Jackson, Flyway)
    │   │   ├── application-dev.yml                      # Local dev settings (local Postgres/H2 URL, demo-mode=true)
    │   │   ├── application-prod.yml                     # Production settings (SSL DB, strict CORS, demo-mode=false)
    │   │   └── db/
    │   │       └── migration/
    │   │           ├── V1__init_schema.sql              # Creates all 22 PostgreSQL tables & indexes
    │   │           ├── V2__seed_domains_and_questions.sql # Loads the 18 skill domains, MCQs & coding problems
    │   │           └── V3__seed_demo_cohort.sql         # Loads Rahul, Priya, ABC Tech, Apex Inst, opportunities
    │   │
    │   └── java/com/skillbridge/backend/
    │       ├── SkillBridgeBackendApplication.java       # The main() entry point that boots Spring
    │       │
    │       ├── common/                                  # Shared utilities used by ALL modules
    │       │   ├── model/
    │       │   │   ├── ApiResponse.java                 # Standard JSON wrapper { success, message, data, timestamp }
    │       │   │   └── BaseAuditEntity.java             # Auto-tracks createdAt & updatedAt on DB rows
    │       │   ├── util/
    │       │   │   └── SkillNameNormalizer.java         # Maps "Java" <-> "Java Development", "Python" <-> "Python Development"
    │       │   └── exception/
    │       │       ├── SkillBridgeException.java        # Base custom error class
    │       │       ├── ResourceNotFoundException.java   # 404 Not Found (missing student/job/app)
    │       │       ├── BusinessRuleException.java       # 400 Bad Request (duplicate apply, invalid status)
    │       │       ├── UnauthorizedActionException.java # 403 Forbidden (wrong role or owner)
    │       │       ├── AccountBannedException.java      # 403 Forbidden (student hit 10 cheat points)
    │       │       ├── SkillGapException.java           # 422 Unprocessable (fails matchmaking gate, returns gaps[])
    │       │       └── GlobalExceptionHandler.java      # Catches all errors and formats clean JSON responses
    │       │
    │       ├── config/                                  # Global Spring setup (runs at startup)
    │       │   ├── SecurityConfig.java                  # Configures URL rules, password encoder, and JWT filter
    │       │   ├── CorsConfig.java                      # Allows your HTML/JS frontend ports to talk to Spring Boot
    │       │   ├── RestClientConfig.java                # Creates HTTP clients for Judge0 CE and ATS Webhooks
    │       │   ├── AsyncConfig.java                     # Enables background threads (@Async) for webhooks
    │       │   ├── JpaAuditConfig.java                  # Activates automatic @CreatedDate / @LastModifiedDate
    │       │   └── OpenApiConfig.java                   # Sets up Swagger UI (/swagger-ui.html) with JWT login button
    │       │
    │       ├── security/                                # The JWT "Bouncer" & User Identity
    │       │   ├── UserRole.java                        # Enum: STUDENT, COMPANY, INSTITUTE
    │       │   ├── UserPrincipal.java                   # Holds logged-in user's userId, actorId, email, and role
    │       │   ├── JwtProperties.java                   # Reads secret key & expiration times from application.yml
    │       │   ├── JwtTokenProvider.java                # Creates and verifies signed JWT tokens
    │       │   ├── JwtAuthenticationFilter.java         # Runs on every request to read "Authorization: Bearer <token>"
    │       │   └── CustomUserDetailsService.java        # Tells Spring Security how to load a User from PostgreSQL
    │       │
    │       ├── auth/                                    # Login, Signup & Demo Role Switcher
    │       │   ├── entity/
    │       │   │   └── User.java                        # Table: users (email, passwordHash, role, fullName, avatarUrl)
    │       │   ├── repository/
    │       │   │   └── UserRepository.java              # Finds users by email
    │       │   ├── dto/
    │       │   │   ├── request/
    │       │   │   │   ├── LoginRequest.java            # { email, password, role }
    │       │   │   │   ├── RegisterStudentRequest.java  # { name, email, password, college, department, year }
    │       │   │   │   ├── RegisterCompanyRequest.java  # { name, email, password, industry, location }
    │       │   │   │   ├── RegisterInstituteRequest.java# { name, email, password, location, website }
    │       │   │   │   ├── RefreshTokenRequest.java     # { refreshToken }
    │       │   │   │   └── DemoSwitchRequest.java       # { role, specificId }
    │       │   │   └── response/
    │       │   │       ├── AuthResponse.java            # { accessToken, refreshToken, user }
    │       │   │       └── UserSummaryResponse.java     # Safe user info (never includes passwordHash!)
    │       │   ├── service/
    │       │   │   └── AuthService.java                 # Verifies passwords, creates accounts, mints JWTs
    │       │   └── controller/
    │       │       └── AuthController.java              # /api/v1/auth/* endpoints
    │       │
    │       ├── student/                                 # Student Profile, Skill Matrix, Certificates & Resumes
    │       │   ├── entity/
    │       │   │   ├── Student.java                     # Table: students (college, cgpa, links, violations, isBanned)
    │       │   │   ├── StudentSkill.java                # Table: student_skills (skillName, uncapped score)
    │       │   │   ├── Certificate.java                 # Table: certificates (name, issuer, credentialId, filePath)
    │       │   │   └── AssignedTraining.java            # Table: assigned_trainings (topic, note, status)
    │       │   ├── repository/
    │       │   │   ├── StudentRepository.java           # Queries students by user, college, department, ban status
    │       │   │   ├── StudentSkillRepository.java      # Fetches/updates a student's skill scores
    │       │   │   ├── CertificateRepository.java       # Lists/verifies student certificates
    │       │   │   └── AssignedTrainingRepository.java  # Lists training sprints assigned to a student
    │       │   ├── dto/
    │       │   │   ├── request/
    │       │   │   │   ├── UpdateStudentProfileRequest.java
    │       │   │   │   └── CreateCertificateRequest.java
    │       │   │   └── response/
    │       │   │       ├── StudentProfileResponse.java
    │       │   │       ├── SkillVectorItemResponse.java # { skillName, score, tier ("Tier 1"|"Tier 2"|"Tier 3") }
    │       │   │       ├── CertificateResponse.java
    │       │   │       └── TrainingModuleResponse.java
    │       │   ├── service/
    │       │   │   ├── StudentService.java              # Profile CRUD, Skill Vector calculation & tiering
    │       │   │   ├── CertificateService.java          # Add/delete/verify certificates
    │       │   │   └── FileStorageService.java          # Saves & serves uploaded Resume PDFs & Certificate files
    │       │   └── controller/
    │       │       ├── StudentController.java           # /api/v1/students/*
    │       │       └── CertificateController.java       # /api/v1/certificates/*
    │       │
    │       ├── activity/                                # GitHub, LeetCode, HackerRank Sync Engine
    │       │   ├── entity/
    │       │   │   ├── ConnectedPlatform.java           # Table: connected_platforms (CodeChef, Codeforces, etc.)
    │       │   │   └── PlatformMetricsSnapshot.java     # Table: platform_metrics (cached GitHub/LC/HR JSON + totalScore)
    │       │   ├── repository/
    │       │   │   ├── ConnectedPlatformRepository.java
    │       │   │   └── PlatformMetricsSnapshotRepository.java
    │       │   ├── dto/
    │       │   │   ├── request/
    │       │   │   │   └── PlatformSyncRequest.java     # { githubUrl, githubRepo, platforms[] }
    │       │   │   └── response/
    │       │   │       ├── PlatformMetricsResponse.java # Matches JS store's platformActivities shape
    │       │   │       └── CustomPlatformEntryDto.java
    │       │   ├── client/
    │       │   │   └── ExternalPlatformSyncClient.java  # Fetches/computes GitHub & LeetCode stats safely
    │       │   ├── service/
    │       │   │   └── PlatformSyncService.java         # Updates metrics & syncs "Platform Activities" skill score
    │       │   └── controller/
    │       │       └── PlatformActivityController.java  # /api/v1/activities/*
    │       │
    │       ├── assessment/                              # 18-Domain Question Bank, Exam Sessions & 20-pt Scoring
    │       │   ├── entity/
    │       │   │   ├── SkillDomain.java                 # Table: skill_domains (Java Development, SQL, React, etc.)
    │       │   │   ├── McqQuestion.java                 # Table: mcq_questions (question, 4 options, correctIndex)
    │       │   │   ├── CodingProblem.java               # Table: coding_problems (difficulty, starterCode, solutionCode)
    │       │   │   ├── CodingTestCase.java              # Table: coding_test_cases (input, expectedOutput, isHidden)
    │       │   │   ├── AssessmentSession.java           # Table: assessment_sessions (active 60-min exam state)
    │       │   │   ├── AssessmentAttempt.java           # Table: assessment_attempts (completed score + review snapshot)
    │       │   │   └── SeenAssessmentItem.java          # Table: seen_assessment_items (prevents repeat questions)
    │       │   ├── repository/
    │       │   │   ├── SkillDomainRepository.java
    │       │   │   ├── McqQuestionRepository.java
    │       │   │   ├── CodingProblemRepository.java
    │       │   │   ├── CodingTestCaseRepository.java
    │       │   │   ├── AssessmentSessionRepository.java
    │       │   │   ├── AssessmentAttemptRepository.java
    │       │   │   └── SeenAssessmentItemRepository.java
    │       │   ├── dto/
    │       │   │   ├── request/
    │       │   │   │   ├── StartAssessmentRequest.java  # { domainName }
    │       │   │   │   ├── RunProblemCodeRequest.java   # { problemId, language, sourceCode }
    │       │   │   │   └── SubmitAssessmentRequest.java # { mcqAnswers, codingCodeMap, dwellTimes, timedOut }
    │       │   │   └── response/
    │       │   │       ├── DomainSummaryResponse.java
    │       │   │       ├── AssessmentSessionResponse.java # Sends 20 MCQs (no answers) + 5 problems (visible cases only)
    │       │   │       ├── ProblemRunOutcomeResponse.java # Visible pass/fail + Hidden pass count (no hidden inputs!)
    │       │   │       └── AssessmentResultResponse.java  # Score (+0..+20), new skill vector, full post-test review
    │       │   ├── service/
    │       │   │   ├── QuestionSelectionService.java    # Picks 20 unseen MCQs + 5 coding (2 Easy, 2 Med, 1 Hard)
    │       │   │   ├── AssessmentSessionService.java    # Starts exam, runs problems, grades & updates skill score
    │       │   │   └── AssessmentTimeoutScheduler.java  # Background timer that auto-expires timed-out exams
    │       │   └── controller/
    │       │       └── AssessmentController.java        # /api/v1/assessments/*
    │       │
    │       ├── proctoring/                              # Anti-Cheat Engine, Dwell Tracking & Account Bans
    │       │   ├── entity/
    │       │   │   └── ViolationLog.java                # Table: violation_logs (reason, domain, countAtEvent)
    │       │   ├── repository/
    │       │   │   └── ViolationLogRepository.java
    │       │   ├── dto/
    │       │   │   ├── request/
    │       │   │   │   └── ProctorEventRequest.java     # { sessionId, eventType, domain, details }
    │       │   │   └── response/
    │       │   │       └── ViolationStatusResponse.java # { violations, threshold: 10, isBanned, banStatus, logs[] }
    │       │   ├── service/
    │       │   │   └── ProctoringService.java           # 5 warnings -> +1 cheat point; 10 points -> Ban; Unban logic
    │       │   └── controller/
    │       │       └── ProctoringController.java        # /api/v1/proctoring/*
    │       │
    │       ├── sandbox/                                 # Real-Time Code Execution (replaces Node.js server.js)
    │       │   ├── dto/
    │       │   │   ├── request/
    │       │   │   │   └── CodeExecuteRequest.java      # { language, sourceCode, stdin }
    │       │   │   └── response/
    │       │   │       └── CodeExecuteResponse.java     # { ok, statusDescription, stdout, stderr, compileOutput, timeMs, engine }
    │       │   ├── runner/
    │       │   │   ├── Judge0Client.java                # Calls https://ce.judge0.com API
    │       │   │   ├── NativeProcessSandboxRunner.java  # Fallback using local gcc/g++/javac/python/node via ProcessBuilder
    │       │   │   └── TestHarnessBuilder.java          # Wraps student's solve() with test-case runner code per language
    │       │   ├── service/
    │       │   │   └── SandboxExecutionService.java     # Runs Judge0 -> falls back to native -> compares outputs
    │       │   └── controller/
    │       │       └── SandboxController.java           # /api/health & /api/execute (plus /api/v1/sandbox/*)
    │       │
    │       ├── opportunity/                             # Jobs, Internships, Workshops & Matchmaking Gate
    │       │   ├── entity/
    │       │   │   ├── Opportunity.java                 # Table: opportunities (title, type, stipend, openings, etc.)
    │       │   │   └── OpportunityRequiredSkill.java    # Table: opportunity_required_skills (skillName, minScore)
    │       │   ├── repository/
    │       │   │   └── OpportunityRepository.java       # Search/filter listings
    │       │   ├── dto/
    │       │   │   ├── request/
    │       │   │   │   └── CreateOpportunityRequest.java
    │       │   │   └── response/
    │       │   │       ├── OpportunityResponse.java
    │       │   │       ├── SkillGapItemDto.java         # { skill, currentScore, requiredScore, gap }
    │       │   │       └── EligibilityResponse.java     # { eligible, matchPercentage, gaps[], learningResources[] }
    │       │   ├── service/
    │       │   │   ├── EligibilityEngineService.java    # Compares student skills vs required skills (Matchmaking Gate)
    │       │   │   └── OpportunityService.java          # Create, list, filter, delete opportunities
    │       │   └── controller/
    │       │       └── OpportunityController.java       # /api/v1/opportunities/*
    │       │
    │       ├── application/                             # Apply Pipeline, Proctored Screening & Offer Letters
    │       │   ├── entity/
    │       │   │   ├── Application.java                 # Table: applications (status, matchScore, screeningScore, resumeUnlocked)
    │       │   │   ├── ScreeningSession.java            # Table: screening_sessions (20-question company screening test)
    │       │   │   └── OfferLetter.java                 # Table: offer_letters (credentialCode, package, status)
    │       │   ├── repository/
    │       │   │   ├── ApplicationRepository.java
    │       │   │   ├── ScreeningSessionRepository.java
    │       │   │   └── OfferLetterRepository.java
    │       │   ├── dto/
    │       │   │   ├── request/
    │       │   │   │   ├── SubmitScreeningRequest.java
    │       │   │   │   └── UpdateApplicationStatusRequest.java
    │       │   │   └── response/
    │       │   │       ├── ApplicationResponse.java
    │       │   │       ├── ScreeningStartResponse.java
    │       │   │       ├── ScreeningResultResponse.java
    │       │   │       └── OfferLetterResponse.java
    │       │   ├── service/
    │       │   │   ├── ApplicationService.java          # Enforces Eligibility Gate on apply + manages status pipeline
    │       │   │   ├── ScreeningService.java            # Grades 20-Q screening (>=15 unlocks resume & shortlists)
    │       │   │   └── OfferService.java                # Generates verifiable Offer Credentials when status = SELECTED
    │       │   └── controller/
    │       │       ├── ApplicationController.java       # /api/v1/applications/*
    │       │       └── OfferController.java             # /api/v1/offers/*
    │       │
    │       ├── company/                                 # Corporate Console, Rules & ATS Webhooks
    │       │   ├── entity/
    │       │   │   ├── Company.java                     # Table: companies (name, industry, stack, hiringTrack)
    │       │   │   ├── CompanyAssessmentConfig.java     # Table: company_assessment_config (passingThreshold, maxWarnings)
    │       │   │   └── CompanyAtsSettings.java          # Table: company_ats_settings (webhookUrl, autoShortlistScore)
    │       │   ├── repository/
    │       │   │   ├── CompanyRepository.java
    │       │   │   ├── CompanyAssessmentConfigRepository.java
    │       │   │   └── CompanyAtsSettingsRepository.java
    │       │   ├── dto/
    │       │   │   ├── request/
    │       │   │   │   ├── UpdateCompanyProfileRequest.java
    │       │   │   │   ├── UpdateAssessmentConfigRequest.java
    │       │   │   │   └── UpdateAtsSettingsRequest.java
    │       │   │   └── response/
    │       │   │       ├── CompanyDashboardResponse.java # KPIs: activeListings, conversionRate, avgMatchScore, etc.
    │       │   │       └── CompanyApplicantResponse.java # Applicant + resumeUnlocked + skill breakdown
    │       │   ├── service/
    │       │   │   ├── CompanyService.java              # Dashboard stats, applicant list, config updates
    │       │   │   └── AtsWebhookService.java           # @Async POST to Workday/Greenhouse webhook URL
    │       │   └── controller/
    │       │       └── CompanyController.java           # /api/v1/companies/*
    │       │
    │       ├── messaging/                               # Recruiter <-> Candidate Chat Threads
    │       │   ├── entity/
    │       │   │   ├── MessageThread.java               # Table: message_threads (company, student, role, status)
    │       │   │   └── ChatMessage.java                 # Table: chat_messages (senderRole, body, sentAt)
    │       │   ├── repository/
    │       │   │   ├── MessageThreadRepository.java
    │       │   │   └── ChatMessageRepository.java
    │       │   ├── dto/
    │       │   │   ├── request/
    │       │   │   │   └── SendMessageRequest.java      # { candidateId, opportunityTitle, text }
    │       │   │   └── response/
    │       │   │       └── MessageThreadResponse.java
    │       │   ├── service/
    │       │   │   └── MessagingService.java
    │       │   └── controller/
    │       │       └── MessagingController.java         # /api/v1/messages/*
    │       │
    │       └── institute/                               # Academic Placement Cell & Analytics Console
    │           ├── entity/
    │           │   └── Institution.java                 # Table: institutions (name, location, website)
    │           ├── repository/
    │           │   └── InstitutionRepository.java
    │           ├── dto/
    │           │   ├── request/
    │           │   │   └── AssignTrainingRequest.java   # { topic, note }
    │           │   └── response/
    │           │       ├── InstituteDashboardResponse.java # Tier 1/2/3 counts, meanScore, flagged/banned counts
    │           │       ├── DepartmentBreakdownDto.java     # CSE vs IT vs ECE vs AI/ML stats
    │           │       ├── IndustryDemandDto.java          # Cohort supply vs company demand delta
    │           │       └── PlacementFunnelDto.java         # Applied -> Screening -> Shortlisted -> Selected
    │           ├── service/
    │           │   └── InstituteAnalyticsService.java   # Aggregates cohort data, assigns trainings, unbans students
    │           └── controller/
    │               └── InstituteController.java         # /api/v1/institutes/*
    │
    └── test/
        └── java/com/skillbridge/backend/
            ├── assessment/
            │   └── AssessmentScoringTest.java           # Verifies floor(mcq/2) + 2*coding scoring rules
            ├── opportunity/
            │   └── EligibilityEngineServiceTest.java    # Verifies matchmaking gate & gap math
            ├── proctoring/
            │   └── ProctoringServiceTest.java           # Verifies 5 warnings -> +1 cheat -> 10 ban
            └── integration/
                └── SkillBridgeFlowIntegrationTest.java  # Full Apply -> Screen -> Shortlist test with Postgres
```

---

## 2. MVC & Architecture Overview

- **Controller (`controller/`)**: Thin `@RestController` endpoints under `/api/v1/**` (plus `/api/health` and `/api/execute` aliases for `sandbox`). Validates `@Valid` DTOs and extracts `@AuthenticationPrincipal UserPrincipal`.
- **Service (`service/`)**: Business logic, `@Transactional` boundaries, matchmaking gate, proctored 20-pt scoring, and `@Async` webhook dispatch.
- **Repository (`repository/`)**: Spring Data `JpaRepository` interfaces over PostgreSQL 16 (with H2 PostgreSQL-compatibility mode supported for local test execution).
- **Model (`entity/` & `dto/`)**: Clean separation between database `@Entity` models and immutable Java `record` DTOs wrapped in `ApiResponse<T>`.

---

## 3. Running the Backend

### Option A: Docker Compose (PostgreSQL 16 + Spring Boot)
```bash
cd skillbridge-backend
docker compose up --build
```

### Option B: Local Maven Run
Set PostgreSQL connection variables (or run the `local` / `dev` profile):
```bash
# With PostgreSQL 16
export DB_URL=jdbc:postgresql://localhost:5432/skillbridge_db
export DB_USERNAME=skillbridge
export DB_PASSWORD=skillbridge_dev
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

### Key Endpoints
- **Swagger UI**: `http://localhost:8080/swagger-ui.html`
- **Health Check**: `GET /api/health`
- **Code Execution**: `POST /api/execute`
- **Auth**: `POST /api/v1/auth/login`, `POST /api/v1/auth/demo-switch`
- **Students & Certificates**: `/api/v1/students/**`, `/api/v1/certificates/**`
- **Activities Sync**: `/api/v1/activities/**`
- **Assessments & Proctoring**: `/api/v1/assessments/**`, `/api/v1/proctoring/**`
- **Opportunities & Applications**: `/api/v1/opportunities/**`, `/api/v1/applications/**`, `/api/v1/offers/**`
- **Company, Messaging & Institute**: `/api/v1/companies/**`, `/api/v1/messages/**`, `/api/v1/institutes/**`
