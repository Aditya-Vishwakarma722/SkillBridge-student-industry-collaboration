-- =========================================================================
-- SkillBridge V1 Schema — PostgreSQL 16 & H2 (PostgreSQL Mode) Compatible
-- =========================================================================

CREATE TABLE users (
    id              VARCHAR(64)  PRIMARY KEY,
    email           VARCHAR(255) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    role            VARCHAR(32)  NOT NULL,
    full_name       VARCHAR(255) NOT NULL,
    avatar_url      VARCHAR(512),
    enabled         BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE institutions (
    id                      VARCHAR(64)  PRIMARY KEY,
    user_id                 VARCHAR(64)  NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    name                    VARCHAR(255) NOT NULL,
    location                VARCHAR(255),
    website                 VARCHAR(512),
    total_students_capacity INTEGER      DEFAULT 1500,
    created_at              TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE students (
    id                  VARCHAR(64)  PRIMARY KEY,
    user_id             VARCHAR(64)  NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    institution_id      VARCHAR(64)  REFERENCES institutions(id) ON DELETE SET NULL,
    college_name        VARCHAR(255) NOT NULL,
    department          VARCHAR(64)  NOT NULL DEFAULT 'CSE',
    academic_year       VARCHAR(64),
    cgpa                VARCHAR(16),
    phone               VARCHAR(64),
    bio                 TEXT,
    resume_file_name    VARCHAR(255),
    resume_storage_path VARCHAR(512),
    github_url          VARCHAR(512),
    github_repo_url     VARCHAR(512),
    leetcode_url        VARCHAR(512),
    hackerrank_url      VARCHAR(512),
    linkedin_url        VARCHAR(512),
    violations_count    INTEGER      NOT NULL DEFAULT 0,
    is_banned           BOOLEAN      NOT NULL DEFAULT FALSE,
    ban_status          VARCHAR(512),
    is_demo             BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_students_college ON students(college_name);
CREATE INDEX idx_students_dept    ON students(department);

CREATE TABLE student_skills (
    id          VARCHAR(64)  PRIMARY KEY,
    student_id  VARCHAR(64)  NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    skill_name  VARCHAR(128) NOT NULL,
    score       INTEGER      NOT NULL DEFAULT 0,
    updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_student_skill UNIQUE (student_id, skill_name)
);

CREATE TABLE certificates (
    id                VARCHAR(64)  PRIMARY KEY,
    student_id        VARCHAR(64)  NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    name              VARCHAR(255) NOT NULL,
    issuer            VARCHAR(255) NOT NULL,
    issue_date        VARCHAR(64)  NOT NULL,
    credential_id     VARCHAR(128) NOT NULL,
    verification_url  VARCHAR(512),
    file_name         VARCHAR(255),
    file_storage_path VARCHAR(512),
    created_at        TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_certificates_credential ON certificates(credential_id);

CREATE TABLE connected_platforms (
    id            VARCHAR(64)  PRIMARY KEY,
    student_id    VARCHAR(64)  NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    platform_name VARCHAR(128) NOT NULL,
    profile_url   VARCHAR(512) NOT NULL,
    username      VARCHAR(128),
    score         INTEGER      NOT NULL DEFAULT 0,
    details_json  TEXT,
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE platform_metrics (
    id              VARCHAR(64) PRIMARY KEY,
    student_id      VARCHAR(64) NOT NULL UNIQUE REFERENCES students(id) ON DELETE CASCADE,
    total_score     INTEGER     NOT NULL DEFAULT 0,
    github_json     TEXT,
    leetcode_json   TEXT,
    hackerrank_json TEXT,
    last_synced_at  TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE assigned_trainings (
    id                        VARCHAR(64)  PRIMARY KEY,
    student_id                VARCHAR(64)  NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    assigned_by_institution_id VARCHAR(64) REFERENCES institutions(id) ON DELETE SET NULL,
    topic                     VARCHAR(255) NOT NULL,
    note                      TEXT,
    assigned_date             VARCHAR(32)  NOT NULL,
    status                    VARCHAR(32)  NOT NULL DEFAULT 'IN_PROGRESS',
    created_at                TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at                TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE companies (
    id              VARCHAR(64)  PRIMARY KEY,
    user_id         VARCHAR(64)  NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    name            VARCHAR(255) NOT NULL,
    industry        VARCHAR(255),
    location        VARCHAR(255),
    website         VARCHAR(512),
    description     TEXT,
    tech_stack      VARCHAR(512),
    hiring_track    VARCHAR(255),
    recruiter_email VARCHAR(255),
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE company_assessment_config (
    company_id          VARCHAR(64) PRIMARY KEY REFERENCES companies(id) ON DELETE CASCADE,
    max_warnings        INTEGER     NOT NULL DEFAULT 5,
    penalty_per_warning INTEGER     NOT NULL DEFAULT 50,
    exam_duration_min   INTEGER     NOT NULL DEFAULT 20,
    dwell_min_sec       INTEGER     NOT NULL DEFAULT 10,
    passing_threshold   INTEGER     NOT NULL DEFAULT 15,
    webcam_proctoring   BOOLEAN     NOT NULL DEFAULT TRUE,
    clipboard_lock      BOOLEAN     NOT NULL DEFAULT TRUE
);

CREATE TABLE company_ats_settings (
    company_id           VARCHAR(64)  PRIMARY KEY REFERENCES companies(id) ON DELETE CASCADE,
    webhook_active       BOOLEAN      NOT NULL DEFAULT FALSE,
    webhook_url          VARCHAR(512),
    ats_provider         VARCHAR(128),
    auto_shortlist_score INTEGER      NOT NULL DEFAULT 17,
    require_resume_unlock BOOLEAN     NOT NULL DEFAULT TRUE
);

CREATE TABLE opportunities (
    id                VARCHAR(64)  PRIMARY KEY,
    company_id        VARCHAR(64)  NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    company_name      VARCHAR(255) NOT NULL,
    company_logo_icon VARCHAR(64)  DEFAULT 'work',
    title             VARCHAR(255) NOT NULL,
    type              VARCHAR(32)  NOT NULL,
    category          VARCHAR(32)  NOT NULL,
    stipend           VARCHAR(128),
    duration          VARCHAR(128),
    location          VARCHAR(255),
    deadline          VARCHAR(64),
    description       TEXT,
    openings          INTEGER      NOT NULL DEFAULT 1,
    active            BOOLEAN      NOT NULL DEFAULT TRUE,
    posted_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at        TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_opportunities_category ON opportunities(category);
CREATE INDEX idx_opportunities_company  ON opportunities(company_id);

CREATE TABLE opportunity_required_skills (
    id             VARCHAR(64)  PRIMARY KEY,
    opportunity_id VARCHAR(64)  NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
    skill_name     VARCHAR(128) NOT NULL,
    required_score INTEGER      NOT NULL,
    CONSTRAINT uk_opp_skill UNIQUE (opportunity_id, skill_name)
);

CREATE TABLE applications (
    id                         VARCHAR(64) PRIMARY KEY,
    student_id                 VARCHAR(64) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    opportunity_id             VARCHAR(64) NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
    match_score                INTEGER     NOT NULL,
    status                     VARCHAR(32) NOT NULL DEFAULT 'SCREENING',
    screening_score            INTEGER,
    screening_total            INTEGER     NOT NULL DEFAULT 20,
    screening_invited          BOOLEAN     NOT NULL DEFAULT FALSE,
    screening_invited_at       VARCHAR(32),
    resume_unlocked            BOOLEAN     NOT NULL DEFAULT FALSE,
    skill_scores_snapshot_json TEXT,
    applied_date               VARCHAR(32) NOT NULL,
    created_at                 TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at                 TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_student_opportunity UNIQUE (student_id, opportunity_id)
);

CREATE INDEX idx_applications_student ON applications(student_id);
CREATE INDEX idx_applications_opp     ON applications(opportunity_id);

CREATE TABLE screening_sessions (
    id                     VARCHAR(64) PRIMARY KEY,
    application_id         VARCHAR(64) NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
    assigned_mcq_ids_json  TEXT        NOT NULL,
    started_at             TIMESTAMP   NOT NULL,
    expires_at             TIMESTAMP   NOT NULL,
    status                 VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    score                  INTEGER,
    dwell_times_json       TEXT,
    submitted_at           TIMESTAMP
);

CREATE TABLE offer_letters (
    id                   VARCHAR(64)  PRIMARY KEY,
    application_id       VARCHAR(64)  NOT NULL UNIQUE REFERENCES applications(id) ON DELETE CASCADE,
    credential_code      VARCHAR(128) NOT NULL UNIQUE,
    compensation_package VARCHAR(128),
    issued_at            TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status               VARCHAR(32)  NOT NULL DEFAULT 'ISSUED'
);

CREATE TABLE skill_domains (
    id          VARCHAR(64)  PRIMARY KEY,
    name        VARCHAR(128) NOT NULL UNIQUE,
    category    VARCHAR(128) NOT NULL,
    icon        VARCHAR(64)  NOT NULL,
    description TEXT
);

CREATE TABLE mcq_questions (
    id                   VARCHAR(64)  PRIMARY KEY,
    domain_id            VARCHAR(64)  NOT NULL REFERENCES skill_domains(id) ON DELETE CASCADE,
    difficulty           VARCHAR(16)  NOT NULL,
    platform_source      VARCHAR(128),
    question_text        TEXT         NOT NULL,
    options_json         TEXT         NOT NULL,
    correct_option_index INTEGER      NOT NULL,
    explanation          TEXT
);

CREATE INDEX idx_mcq_domain_diff ON mcq_questions(domain_id, difficulty);

CREATE TABLE coding_problems (
    id                 VARCHAR(64)  PRIMARY KEY,
    domain_id          VARCHAR(64)  NOT NULL REFERENCES skill_domains(id) ON DELETE CASCADE,
    difficulty         VARCHAR(16)  NOT NULL,
    category           VARCHAR(128),
    platform_source    VARCHAR(128),
    title              VARCHAR(255) NOT NULL,
    description_html   TEXT         NOT NULL,
    input_format       TEXT,
    output_format      TEXT,
    constraints_json   TEXT,
    starter_code_json  TEXT         NOT NULL,
    solution_code_json TEXT         NOT NULL
);

CREATE TABLE coding_test_cases (
    id                   VARCHAR(64)  PRIMARY KEY,
    problem_id           VARCHAR(64)  NOT NULL REFERENCES coding_problems(id) ON DELETE CASCADE,
    label                VARCHAR(128) NOT NULL,
    is_hidden            BOOLEAN      NOT NULL DEFAULT FALSE,
    input_json           TEXT         NOT NULL,
    expected_output_json TEXT         NOT NULL,
    explanation          TEXT
);

CREATE TABLE assessment_sessions (
    id                      VARCHAR(64)  PRIMARY KEY,
    student_id              VARCHAR(64)  NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    domain_id               VARCHAR(64)  NOT NULL REFERENCES skill_domains(id),
    domain_name             VARCHAR(128) NOT NULL,
    assigned_mcq_ids_json   TEXT         NOT NULL,
    assigned_coding_ids_json TEXT        NOT NULL,
    started_at              TIMESTAMP    NOT NULL,
    expires_at              TIMESTAMP    NOT NULL,
    status                  VARCHAR(32)  NOT NULL DEFAULT 'ACTIVE',
    warnings_count          INTEGER      NOT NULL DEFAULT 0,
    dwell_times_json        TEXT
);

CREATE TABLE assessment_attempts (
    id                     VARCHAR(64)  PRIMARY KEY,
    session_id             VARCHAR(64)  REFERENCES assessment_sessions(id) ON DELETE SET NULL,
    student_id             VARCHAR(64)  NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    domain_name            VARCHAR(128) NOT NULL,
    earned_points          INTEGER      NOT NULL,
    mcq_correct            INTEGER      NOT NULL,
    mcq_points             INTEGER      NOT NULL,
    coding_qualified_count INTEGER      NOT NULL,
    coding_points          INTEGER      NOT NULL,
    previous_score         INTEGER      NOT NULL,
    new_score              INTEGER      NOT NULL,
    time_used_seconds      INTEGER      NOT NULL,
    timed_out              BOOLEAN      NOT NULL DEFAULT FALSE,
    review_snapshot_json   TEXT,
    completed_at           TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE seen_assessment_items (
    id                   VARCHAR(64)  PRIMARY KEY,
    student_id           VARCHAR(64)  NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    domain_name          VARCHAR(128) NOT NULL,
    seen_mcq_ids_json    TEXT         NOT NULL DEFAULT '[]',
    seen_coding_ids_json TEXT         NOT NULL DEFAULT '[]',
    attempts_count       INTEGER      NOT NULL DEFAULT 0,
    CONSTRAINT uk_seen_student_domain UNIQUE (student_id, domain_name)
);

CREATE TABLE violation_logs (
    id             VARCHAR(64)  PRIMARY KEY,
    student_id     VARCHAR(64)  NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    session_id     VARCHAR(64),
    domain_name    VARCHAR(128),
    reason         VARCHAR(512) NOT NULL,
    count_at_event INTEGER      NOT NULL,
    occurred_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE message_threads (
    id                VARCHAR(64)  PRIMARY KEY,
    company_id        VARCHAR(64)  NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    student_id        VARCHAR(64)  NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    opportunity_title VARCHAR(255),
    status            VARCHAR(32)  NOT NULL DEFAULT 'Active',
    updated_at        TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_thread_company_student UNIQUE (company_id, student_id)
);

CREATE TABLE chat_messages (
    id          VARCHAR(64) PRIMARY KEY,
    thread_id   VARCHAR(64) NOT NULL REFERENCES message_threads(id) ON DELETE CASCADE,
    sender_role VARCHAR(32) NOT NULL,
    body        TEXT        NOT NULL,
    sent_at     TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP
);
