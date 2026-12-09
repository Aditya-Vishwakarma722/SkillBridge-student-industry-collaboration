-- =========================================================================
-- SkillBridge V5 Schema — Link Student Sign Up via College Email
-- =========================================================================

ALTER TABLE student_verification_requests ADD COLUMN college_email VARCHAR(255);

UPDATE student_verification_requests
SET college_email = 'institute@gmail.com'
WHERE institution_id = 'inst_apex' AND college_email IS NULL;

CREATE INDEX idx_svr_college_email ON student_verification_requests(college_email);
