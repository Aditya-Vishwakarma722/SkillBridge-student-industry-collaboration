-- =========================================================================
-- SkillBridge V6 Schema — Company-Institute LinkedIn-Style Connections
-- =========================================================================

CREATE TABLE company_institute_connections (
    id                VARCHAR(64)  PRIMARY KEY,
    company_id        VARCHAR(64)  NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    institution_id    VARCHAR(64)  NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
    initiated_by      VARCHAR(32)  NOT NULL,
    status            VARCHAR(32)  NOT NULL DEFAULT 'PENDING',
    partnership_type  VARCHAR(128) NOT NULL DEFAULT 'Campus Hiring Partner',
    note              TEXT,
    responded_at      TIMESTAMP,
    created_at        TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_company_institution UNIQUE (company_id, institution_id)
);

CREATE INDEX idx_conn_company     ON company_institute_connections(company_id, status);
CREATE INDEX idx_conn_institution ON company_institute_connections(institution_id, status);

-- Seed active partnership between ABC Tech and Apex Institute of Technology
INSERT INTO company_institute_connections
    (id, company_id, institution_id, initiated_by, status, partnership_type, note, responded_at)
VALUES
    ('conn_apex_abc', 'comp_abc', 'inst_apex', 'COMPANY', 'CONNECTED',
     'Campus Hiring Partner',
     'Verified priority pipeline for Java, Spring Boot, and SQL cohorts from Apex Institute.',
     CURRENT_TIMESTAMP),
    ('conn_apex_cyber', 'comp_cyber', 'inst_apex', 'COMPANY', 'PENDING',
     'Internship & Fellowship Pipeline',
     'Inviting Apex Institute placement cell to partner on our 2026 Security & Full-Stack track.',
     NULL);
