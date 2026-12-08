-- =========================================================================
-- SkillBridge V4 Schema — Student Roll Number & Institute Verification Flow
-- =========================================================================

ALTER TABLE students ADD COLUMN roll_number VARCHAR(64);

CREATE TABLE student_verification_requests (
    id                   VARCHAR(64)  PRIMARY KEY,
    full_name            VARCHAR(255) NOT NULL,
    roll_number          VARCHAR(64)  NOT NULL,
    email                VARCHAR(255) NOT NULL,
    branch               VARCHAR(64)  NOT NULL,
    college_name         VARCHAR(255) NOT NULL,
    institution_id       VARCHAR(64)  REFERENCES institutions(id) ON DELETE SET NULL,
    status               VARCHAR(32)  NOT NULL DEFAULT 'PENDING',
    verification_code    VARCHAR(32),
    email_dispatched     BOOLEAN      NOT NULL DEFAULT FALSE,
    email_preview        TEXT,
    reviewed_by_user_id  VARCHAR(64),
    reviewed_at          TIMESTAMP,
    created_at           TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_svr_institution ON student_verification_requests(institution_id);
CREATE INDEX idx_svr_email_roll  ON student_verification_requests(email, roll_number);

-- Seed sample pending verification requests for Apex Institute of Technology
INSERT INTO student_verification_requests (id, full_name, roll_number, email, branch, college_name, institution_id, status) VALUES
('svr_seed_1', 'Nikhil Verma',  '23CS104', 'nikhil.verma@apexuniv.edu',  'CSE',   'Apex Institute of Technology', 'inst_apex', 'PENDING'),
('svr_seed_2', 'Riya Deshmukh', '23AI029', 'riya.deshmukh@apexuniv.edu', 'AI/ML', 'Apex Institute of Technology', 'inst_apex', 'PENDING');
