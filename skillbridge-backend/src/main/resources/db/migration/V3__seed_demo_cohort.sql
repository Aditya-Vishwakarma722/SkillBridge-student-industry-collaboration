-- =========================================================================
-- SkillBridge V3 Seed — Demo Cohort, Opportunities, Applications & Threads
-- Demo Password for all seeded accounts: "123"
-- =========================================================================

-- Users
INSERT INTO users (id, email, password_hash, role, full_name, avatar_url) VALUES
('usr_inst_apex', 'institute@gmail.com',          '$2a$10$0N7iIDx.ZN9boBMWj6pMqunGEIHWKeUZ1DXGhU0KWePZfhkmJ0Lhm', 'INSTITUTE', 'Apex Institute of Technology', 'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?w=150&auto=format&fit=crop&q=80'),
('usr_comp_abc',  'company@gmail.com',            '$2a$10$0N7iIDx.ZN9boBMWj6pMqunGEIHWKeUZ1DXGhU0KWePZfhkmJ0Lhm', 'COMPANY',   'ABC Tech',                     'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&auto=format&fit=crop&q=80'),
('usr_comp_cyber','recruitment@cyberdynamics.io', '$2a$10$0N7iIDx.ZN9boBMWj6pMqunGEIHWKeUZ1DXGhU0KWePZfhkmJ0Lhm', 'COMPANY',   'CyberDynamics Systems',        'https://images.unsplash.com/photo-1497366216548-37526070297c?w=150&auto=format&fit=crop&q=80'),
('usr_std_rahul', 'student@gmail.com',            '$2a$10$0N7iIDx.ZN9boBMWj6pMqunGEIHWKeUZ1DXGhU0KWePZfhkmJ0Lhm', 'STUDENT',   'Rahul Sharma',                 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&auto=format&fit=crop&q=80'),
('usr_std_priya', 'priya.patel@apexuniv.edu',     '$2a$10$0N7iIDx.ZN9boBMWj6pMqunGEIHWKeUZ1DXGhU0KWePZfhkmJ0Lhm', 'STUDENT',   'Priya Patel',                  'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=300&auto=format&fit=crop&q=80'),
('usr_std_ananya','ananya.rao@apexuniv.edu',      '$2a$10$0N7iIDx.ZN9boBMWj6pMqunGEIHWKeUZ1DXGhU0KWePZfhkmJ0Lhm', 'STUDENT',   'Ananya Rao',                   'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&auto=format&fit=crop&q=80'),
('usr_std_vikram','vikram@iith.ac.in',            '$2a$10$0N7iIDx.ZN9boBMWj6pMqunGEIHWKeUZ1DXGhU0KWePZfhkmJ0Lhm', 'STUDENT',   'Vikram Verma',                 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80'),
('usr_std_kabir', 'kabir.mehta@apexuniv.edu',     '$2a$10$0N7iIDx.ZN9boBMWj6pMqunGEIHWKeUZ1DXGhU0KWePZfhkmJ0Lhm', 'STUDENT',   'Kabir Mehta',                  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80'),
('usr_std_sneha', 'sneha.iyer@apexuniv.edu',      '$2a$10$0N7iIDx.ZN9boBMWj6pMqunGEIHWKeUZ1DXGhU0KWePZfhkmJ0Lhm', 'STUDENT',   'Sneha Iyer',                   'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80'),
('usr_std_arjun', 'arjun.reddy@apexuniv.edu',     '$2a$10$0N7iIDx.ZN9boBMWj6pMqunGEIHWKeUZ1DXGhU0KWePZfhkmJ0Lhm', 'STUDENT',   'Arjun Reddy',                  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&auto=format&fit=crop&q=80'),
('usr_std_meera', 'meera.nair@apexuniv.edu',      '$2a$10$0N7iIDx.ZN9boBMWj6pMqunGEIHWKeUZ1DXGhU0KWePZfhkmJ0Lhm', 'STUDENT',   'Meera Nair',                   'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80'),
('usr_std_rohan', 'rohan.das@apexuniv.edu',       '$2a$10$0N7iIDx.ZN9boBMWj6pMqunGEIHWKeUZ1DXGhU0KWePZfhkmJ0Lhm', 'STUDENT',   'Rohan Das',                    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&auto=format&fit=crop&q=80'),
('usr_std_ishita','ishita.kapoor@apexuniv.edu',   '$2a$10$0N7iIDx.ZN9boBMWj6pMqunGEIHWKeUZ1DXGhU0KWePZfhkmJ0Lhm', 'STUDENT',   'Ishita Kapoor',                'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&auto=format&fit=crop&q=80'),
('usr_std_devansh','devansh.joshi@apexuniv.edu',  '$2a$10$0N7iIDx.ZN9boBMWj6pMqunGEIHWKeUZ1DXGhU0KWePZfhkmJ0Lhm', 'STUDENT',   'Devansh Joshi',                'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=300&auto=format&fit=crop&q=80'),
('usr_std_tanya', 'tanya.verma@apexuniv.edu',     '$2a$10$0N7iIDx.ZN9boBMWj6pMqunGEIHWKeUZ1DXGhU0KWePZfhkmJ0Lhm', 'STUDENT',   'Tanya Verma',                  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=300&auto=format&fit=crop&q=80'),
('usr_std_karthik','karthik.rao@apexuniv.edu',    '$2a$10$0N7iIDx.ZN9boBMWj6pMqunGEIHWKeUZ1DXGhU0KWePZfhkmJ0Lhm', 'STUDENT',   'Karthik Rao',                  'https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=300&auto=format&fit=crop&q=80');

-- Institutions
INSERT INTO institutions (id, user_id, name, location, website, total_students_capacity) VALUES
('inst_apex', 'usr_inst_apex', 'Apex Institute of Technology', 'Bengaluru, Karnataka', 'https://apexuniv.edu', 1450);

-- Companies & Configs
INSERT INTO companies (id, user_id, name, industry, location, website, description, tech_stack, hiring_track, recruiter_email) VALUES
('comp_abc',   'usr_comp_abc',   'ABC Tech',              'Enterprise Software & Cloud', 'Hyderabad / Remote',  'https://abctech.example.com', 'Leading provider of enterprise backend systems and high-throughput microservices.', 'Java 17, Spring Boot, PostgreSQL, Docker, Python', 'Internship to PPO (Pre-Placement Offer)', 'recruitment@abctech.example.com'),
('comp_cyber', 'usr_comp_cyber', 'CyberDynamics Systems', 'Cybersecurity & Web Dev',     'Bangalore / Hybrid',  'https://cyberdynamics.io',    'Building secure web platforms, modern cloud applications, and distributed edge infrastructure.', 'React, Java, Spring Boot, PostgreSQL', 'Direct Full-Time & Fellowship', 'recruitment@cyberdynamics.io');

INSERT INTO company_assessment_config (company_id, max_warnings, penalty_per_warning, exam_duration_min, dwell_min_sec, passing_threshold, webcam_proctoring, clipboard_lock) VALUES
('comp_abc',   5, 50, 20, 10, 15, TRUE, TRUE),
('comp_cyber', 5, 50, 20, 10, 15, TRUE, TRUE);

INSERT INTO company_ats_settings (company_id, webhook_active, webhook_url, ats_provider, auto_shortlist_score, require_resume_unlock) VALUES
('comp_abc',   TRUE,  'https://hooks.abctech.example.com/skillbridge/resume-delivery', 'Workday & Greenhouse', 17, TRUE),
('comp_cyber', FALSE, NULL, 'Greenhouse', 17, TRUE);

-- Students
INSERT INTO students (id, user_id, institution_id, college_name, department, academic_year, cgpa, phone, bio, resume_file_name, github_url, github_repo_url, leetcode_url, hackerrank_url, linkedin_url, violations_count, is_banned, ban_status, is_demo) VALUES
('std_rahul',  'usr_std_rahul',  'inst_apex', 'Apex Institute of Technology', 'CSE',   '3rd Year', '8.7', '+91 98765 43210', 'Passionate Backend Engineering student exploring microservices, Spring Boot, and cloud architecture.', 'Rahul_Sharma_Resume.pdf', 'https://github.com/rahul-sharma', 'https://github.com/rahul-sharma/microservice-orders', 'https://leetcode.com/u/rahul_sharma', 'https://hackerrank.com/profile/rahul_sharma', 'https://linkedin.com/in/rahulsharma-dev', 0, FALSE, NULL, TRUE),
('std_priya',  'usr_std_priya',  'inst_apex', 'Apex Institute of Technology', 'CSE',   '4th Year', '9.1', '+91 98123 45678', 'Full Stack & Cloud developer specializing in React and Node.js.',                                  'Priya_Patel_Resume.pdf',  'https://github.com/priyapatel',   'https://github.com/priyapatel/react-cloud-platform',   'https://leetcode.com/u/priya_code',   'https://hackerrank.com/profile/priya_dev',    'https://linkedin.com/in/priya-patel',     0, FALSE, NULL, FALSE),
('std_ananya', 'usr_std_ananya', 'inst_apex', 'Apex Institute of Technology', 'ECE',   '3rd Year', '8.4', '+91 97890 12345', 'Embedded Systems & IoT enthusiast transitioning to Data Analytics.',                                'Ananya_Rao_Resume.pdf',   'https://github.com/ananyarao',    'https://github.com/ananyarao/iot-data-pipeline',       'https://leetcode.com/u/ananya_r',     'https://hackerrank.com/profile/ananya_r',     'https://linkedin.com/in/ananyarao',       0, FALSE, NULL, FALSE),
('std_vikram', 'usr_std_vikram', NULL,        'IIT Hyderabad',                'CSE',   '4th Year', '9.4', '+91 96543 21098', 'Algorithms & AI Systems developer.',                                                                'Vikram_Resume.pdf',       'https://github.com/vikramverma',  'https://github.com/vikramverma/ai-reasoning-engine',   'https://leetcode.com/u/vikram_v',     'https://hackerrank.com/profile/vikram_v',     'https://linkedin.com/in/vikram-verma',    0, FALSE, NULL, FALSE),
('std_kabir',  'usr_std_kabir',  'inst_apex', 'Apex Institute of Technology', 'IT',    '4th Year', '8.9', '+91 98201 44112', 'Cloud infrastructure & Spring Boot developer building resilient containerized services.',           'Kabir_Mehta_Resume.pdf',  'https://github.com/kabirmehta',   NULL,                                                   'https://leetcode.com/u/kabir_m',      'https://hackerrank.com/profile/kabir_hr',     'https://linkedin.com/in/kabirmehta',      0, FALSE, NULL, FALSE),
('std_sneha',  'usr_std_sneha',  'inst_apex', 'Apex Institute of Technology', 'IT',    '3rd Year', '9.0', '+91 98450 22319', 'Database architect and Python ETL pipeline developer focused on analytical workloads.',             'Sneha_Iyer_Resume.pdf',   'https://github.com/snehaiyer',    NULL,                                                   'https://leetcode.com/u/sneha_iyer',   'https://hackerrank.com/profile/sneha_dev',    'https://linkedin.com/in/sneha-iyer',      0, FALSE, NULL, FALSE),
('std_arjun',  'usr_std_arjun',  'inst_apex', 'Apex Institute of Technology', 'CSE',   '4th Year', '8.6', '+91 97112 88940', 'Systems engineer specializing in low-latency concurrency, DSA, and backend APIs.',                 'Arjun_Reddy_Resume.pdf',  'https://github.com/arjunreddy',   NULL,                                                   'https://leetcode.com/u/arjun_r',      'https://hackerrank.com/profile/arjun_r',      'https://linkedin.com/in/arjun-reddy',     0, FALSE, NULL, FALSE),
('std_meera',  'usr_std_meera',  'inst_apex', 'Apex Institute of Technology', 'AI/ML', '4th Year', '9.3', '+91 99001 56421', 'Machine learning researcher building reproducible PyTorch pipelines and vector retrieval engines.',  'Meera_Nair_Resume.pdf',   'https://github.com/meeranair',    NULL,                                                   'https://leetcode.com/u/meera_n',      'https://hackerrank.com/profile/meera_ml',     'https://linkedin.com/in/meera-nair',      0, FALSE, NULL, FALSE),
('std_rohan',  'usr_std_rohan',  'inst_apex', 'Apex Institute of Technology', 'ECE',   '3rd Year', '7.6', '+91 96321 77401', 'Embedded firmware student improving foundational web and SQL engineering benchmarks.',              'Rohan_Das_Resume.pdf',    'https://github.com/rohandas',     NULL,                                                   'https://leetcode.com/u/rohan_d',      'https://hackerrank.com/profile/rohan_d',      'https://linkedin.com/in/rohan-das',      10, TRUE,  'Account suspended at 10/10 cheat restriction points — requires Institute approval.', FALSE),
('std_ishita', 'usr_std_ishita', 'inst_apex', 'Apex Institute of Technology', 'IT',    '3rd Year', '8.5', '+91 98114 33920', 'Frontend & UI Systems engineer focused on React accessibility and clean state architecture.',       'Ishita_Kapoor_Resume.pdf','https://github.com/ishitakapoor', NULL,                                                   'https://leetcode.com/u/ishita_k',     'https://hackerrank.com/profile/ishita_k',     'https://linkedin.com/in/ishita-kapoor',   0, FALSE, NULL, FALSE),
('std_devansh','usr_std_devansh','inst_apex', 'Apex Institute of Technology', 'CSE',   '4th Year', '8.8', '+91 97654 11890', 'Security-focused backend engineer specializing in OWASP hardening, C systems programming, and Cloud.','Devansh_Joshi_Resume.pdf','https://github.com/devanshjoshi', NULL,                                                 'https://leetcode.com/u/devansh_j',    'https://hackerrank.com/profile/devansh_j',    'https://linkedin.com/in/devansh-joshi',   0, FALSE, NULL, FALSE),
('std_tanya',  'usr_std_tanya',  'inst_apex', 'Apex Institute of Technology', 'AI/ML', '3rd Year', '8.3', '+91 98992 60144', 'Quality automation and Python data validation engineer streamlining CI regression suites.',         'Tanya_Verma_Resume.pdf',  'https://github.com/tanyaverma',   NULL,                                                   'https://leetcode.com/u/tanya_v',      'https://hackerrank.com/profile/tanya_v',      'https://linkedin.com/in/tanya-verma',     0, FALSE, NULL, FALSE),
('std_karthik','usr_std_karthik','inst_apex', 'Apex Institute of Technology', 'ECE',   '4th Year', '7.9', '+91 97400 81234', 'Robotics & edge hardware developer strengthening core Python and Git workflows.',                   'Karthik_Rao_Resume.pdf',  'https://github.com/karthikrao',   NULL,                                                   'https://leetcode.com/u/karthik_r',    'https://hackerrank.com/profile/karthik_r',    'https://linkedin.com/in/karthik-rao',     3, FALSE, NULL, FALSE);

-- Student Skills
INSERT INTO student_skills (id, student_id, skill_name, score) VALUES
('sk_r_1', 'std_rahul', 'Java Development', 780),
('sk_r_2', 'std_rahul', 'SQL', 650),
('sk_r_3', 'std_rahul', 'Spring Boot', 600),
('sk_r_4', 'std_rahul', 'Git', 720),
('sk_r_5', 'std_rahul', 'Python Development', 550),
('sk_r_6', 'std_rahul', 'React', 600),
('sk_r_7', 'std_rahul', 'Platform Activities', 725),

('sk_p_1', 'std_priya', 'Java Development', 820),
('sk_p_2', 'std_priya', 'SQL', 780),
('sk_p_3', 'std_priya', 'Spring Boot', 700),
('sk_p_4', 'std_priya', 'React', 880),
('sk_p_5', 'std_priya', 'Git', 800),
('sk_p_6', 'std_priya', 'Platform Activities', 760),

('sk_an_1', 'std_ananya', 'Python Development', 740),
('sk_an_2', 'std_ananya', 'SQL', 680),
('sk_an_3', 'std_ananya', 'Java Development', 580),
('sk_an_4', 'std_ananya', 'Git', 650),
('sk_an_5', 'std_ananya', 'IoT & Edge Computing', 710),
('sk_an_6', 'std_ananya', 'Platform Activities', 690),

('sk_v_1', 'std_vikram', 'Java Development', 900),
('sk_v_2', 'std_vikram', 'Python Development', 880),
('sk_v_3', 'std_vikram', 'SQL', 820),
('sk_v_4', 'std_vikram', 'Spring Boot', 750),
('sk_v_5', 'std_vikram', 'Git', 850),
('sk_v_6', 'std_vikram', 'Platform Activities', 810),

('sk_k_1', 'std_kabir', 'Java Development', 790),
('sk_k_2', 'std_kabir', 'Spring Boot', 740),
('sk_k_3', 'std_kabir', 'SQL', 710),
('sk_k_4', 'std_kabir', 'Git', 770),
('sk_k_5', 'std_kabir', 'Cloud Computing', 760),
('sk_k_6', 'std_kabir', 'Platform Activities', 740),

('sk_s_1', 'std_sneha', 'SQL', 840),
('sk_s_2', 'std_sneha', 'Python Development', 810),
('sk_s_3', 'std_sneha', 'Data Analytics', 790),
('sk_s_4', 'std_sneha', 'Git', 740),
('sk_s_5', 'std_sneha', 'Platform Activities', 730),

('sk_ar_1', 'std_arjun', 'Java Development', 860),
('sk_ar_2', 'std_arjun', 'DSA (Data Structures & Algorithms)', 830),
('sk_ar_3', 'std_arjun', 'SQL', 730),
('sk_ar_4', 'std_arjun', 'Spring Boot', 720),
('sk_ar_5', 'std_arjun', 'Git', 790),
('sk_ar_6', 'std_arjun', 'Platform Activities', 770),

('sk_m_1', 'std_meera', 'Python Development', 870),
('sk_m_2', 'std_meera', 'AI/ML Engineering', 850),
('sk_m_3', 'std_meera', 'SQL', 720),
('sk_m_4', 'std_meera', 'Data Analytics', 780),
('sk_m_5', 'std_meera', 'Git', 750),
('sk_m_6', 'std_meera', 'Platform Activities', 780),

('sk_ro_1', 'std_rohan', 'Python Development', 540),
('sk_ro_2', 'std_rohan', 'SQL', 520),
('sk_ro_3', 'std_rohan', 'Git', 580),
('sk_ro_4', 'std_rohan', 'IoT & Edge Computing', 620),
('sk_ro_5', 'std_rohan', 'Platform Activities', 610),

('sk_is_1', 'std_ishita', 'React', 790),
('sk_is_2', 'std_ishita', 'Web Development', 760),
('sk_is_3', 'std_ishita', 'UI/UX Design', 740),
('sk_is_4', 'std_ishita', 'Git', 710),
('sk_is_5', 'std_ishita', 'SQL', 610),
('sk_is_6', 'std_ishita', 'Platform Activities', 710),

('sk_de_1', 'std_devansh', 'Java Development', 770),
('sk_de_2', 'std_devansh', 'Cybersecurity', 820),
('sk_de_3', 'std_devansh', 'C Programming', 790),
('sk_de_4', 'std_devansh', 'Git', 760),
('sk_de_5', 'std_devansh', 'SQL', 680),
('sk_de_6', 'std_devansh', 'Platform Activities', 735),

('sk_ta_1', 'std_tanya', 'Python Development', 720),
('sk_ta_2', 'std_tanya', 'Software Testing / QA Engineering', 770),
('sk_ta_3', 'std_tanya', 'SQL', 660),
('sk_ta_4', 'std_tanya', 'Git', 690),
('sk_ta_5', 'std_tanya', 'Platform Activities', 705),

('sk_ka_1', 'std_karthik', 'C Programming', 710),
('sk_ka_2', 'std_karthik', 'Robotics & Automation', 740),
('sk_ka_3', 'std_karthik', 'Python Development', 590),
('sk_ka_4', 'std_karthik', 'Git', 630),
('sk_ka_5', 'std_karthik', 'Platform Activities', 650);

-- Certificates
INSERT INTO certificates (id, student_id, name, issuer, issue_date, credential_id, verification_url) VALUES
('cert_1',  'std_rahul',   'Java SE 17 Developer Certification',          'Oracle',              'Jan 2026', 'ORA-984210', 'https://oracle.com/verify/ORA-984210'),
('cert_2',  'std_rahul',   'SQL & Database Design Foundations',           'Meta',                'Nov 2025', 'UDE-552194', 'https://coursera.org/verify/UDE-552194'),
('cert_3',  'std_priya',   'Meta Certified Front-End Developer',          'Meta',                'Dec 2025', 'META-77123', 'https://coursera.org/verify/META-77123'),
('cert_4',  'std_ananya',  'Google Data Analytics Professional',          'Google',              'Oct 2025', 'GOOG-88124', 'https://coursera.org/verify/GOOG-88124'),
('cert_5',  'std_vikram',  'AWS Certified Solutions Architect',           'Amazon Web Services', 'Feb 2026', 'AWS-44192',  'https://aws.amazon.com/verification'),
('cert_6',  'std_kabir',   'AWS Certified Cloud Practitioner',            'Amazon Web Services', 'Jan 2026', 'AWS-77310',  'https://aws.amazon.com/verification'),
('cert_7',  'std_sneha',   'Oracle Database SQL Certified Associate',     'Oracle',              'Feb 2026', 'ORA-441098', 'https://oracle.com/verify/ORA-441098'),
('cert_8',  'std_arjun',   'Spring Professional Develop Certification',   'VMware',              'Dec 2025', 'VMW-66201',  'https://vmware.com/verify/VMW-66201'),
('cert_9',  'std_meera',   'DeepLearning.AI TensorFlow Developer',        'DeepLearning.AI',     'Jan 2026', 'DLAI-19044', 'https://coursera.org/verify/DLAI-19044'),
('cert_10', 'std_ishita',  'Meta Front-End Professional',                 'Meta',                'Nov 2025', 'META-99102', 'https://coursera.org/verify/META-99102'),
('cert_11', 'std_devansh', 'CompTIA Security+ Prep Verified',             'CompTIA',             'Jan 2026', 'CMP-51209',  'https://comptia.org/verify'),
('cert_12', 'std_tanya',   'ISTQB Certified Tester Foundation',           'ISTQB',               'Dec 2025', 'IST-33418',  'https://istqb.org/verify');

-- Seed Violation Logs
INSERT INTO violation_logs (id, student_id, domain_name, reason, count_at_event, occurred_at) VALUES
('vlog_ro_1', 'std_rohan',   'Python Development', 'Tab/Window Switch (5 Warnings Exhausted)', 5,  TIMESTAMP '2026-12-02 14:22:00'),
('vlog_ro_2', 'std_rohan',   'SQL',                'Tab/Window Switch (5 Warnings Exhausted)', 10, TIMESTAMP '2026-12-03 10:05:00'),
('vlog_ka_1', 'std_karthik', 'Python Development', 'Tab/Window Switch (5 Warnings Exhausted)', 3,  TIMESTAMP '2026-12-03 16:10:00');

-- Opportunities (matching store.js)
INSERT INTO opportunities (id, company_id, company_name, company_logo_icon, title, type, category, stipend, duration, location, deadline, description, openings) VALUES
('opp_1',  'comp_abc',   'ABC Tech',                 'terminal',        'Java Backend Intern',                 'Internship', 'internships', '₹25,000 / mo',          '6 Months',  'Remote',              '15 Nov 2026', 'Build enterprise microservices, optimize SQL queries, and implement RESTful APIs using Java 17 and Spring Boot.', 5),
('opp_16', 'comp_abc',   'ABC Tech',                 'layers',          'Associate Full-Stack Engineer',       'Job',        'jobs',        '8.8 LPA',               'Full-Time', 'Hyderabad / Remote',  '22 Dec 2026', 'Full-stack product engineering across Java services, React frontends, SQL schemas, Python tooling, and Spring Boot APIs.', 4),
('opp_2',  'comp_cyber', 'CyberDynamics Systems',    'security',        'Full Stack Engineer',                 'Job',        'jobs',        '8.5 LPA',               'Full-Time', 'Hyderabad / Hybrid',  '20 Nov 2026', 'Develop frontend user interfaces using modern React and robust backend APIs with Spring Boot and PostgreSQL.', 3),
('opp_3',  'comp_abc',   'ABC Tech',                 'database',        'Data & SQL Analyst Intern',           'Internship', 'internships', '₹20,000 / mo',          '3 Months',  'Bangalore',           '25 Nov 2026', 'Perform query optimization, data modeling, and performance tuning for production enterprise databases.', 4),
('opp_4',  'comp_cyber', 'CyberDynamics Systems',    'hub',             'Cloud & DevOps Workshop Fellow',      'Workshop',   'workshops',   'Certificate + Stipend', '4 Weeks',   'Virtual',             '10 Nov 2026', 'Intensive industry workshop on container orchestration, CI/CD pipeline automation, and cloud security.', 25),
('opp_5',  'comp_abc',   'Vanguard FinTech',         'account_balance', 'Core Java Developer Intern',          'Internship', 'internships', '₹30,000 / mo',          '6 Months',  'Mumbai / Hybrid',     '28 Nov 2026', 'Build low-latency ledger services, concurrency-safe settlement engines, and clean JDBC persistence modules.', 6),
('opp_6',  'comp_cyber', 'NovaCloud Infrastructure', 'web',             'Frontend React Engineering Intern',   'Internship', 'internships', '₹22,000 / mo',          '4 Months',  'Remote',              '30 Nov 2026', 'Craft high-throughput cloud telemetry consoles, accessible design systems, and state-driven UI modules in React.', 5),
('opp_7',  'comp_abc',   'Apex Labs',                'science',         'Python Automation & QA Intern',       'Internship', 'internships', '₹18,000 / mo',          '3 Months',  'Pune / Hybrid',       '02 Dec 2026', 'Develop automated API regression harnesses, data validation scripts, and SQL integrity verification pipelines.', 4),
('opp_8',  'comp_abc',   'ABC Tech',                 'dns',             'Microservices Spring Intern',         'Internship', 'internships', '₹28,000 / mo',          '6 Months',  'Bangalore / On-site', '05 Dec 2026', 'Implement service discovery, distributed tracing, and Spring Boot REST endpoints for high-scale retail systems.', 3),
('opp_9',  'comp_abc',   'ABC Tech',                 'code',            'Junior Software Engineer (Java)',     'Job',        'jobs',        '7.5 LPA',               'Full-Time', 'Hyderabad',           '10 Dec 2026', 'Own backend feature delivery across core identity and order workflows using Java 17, PostgreSQL, and Git.', 8),
('opp_10', 'comp_cyber', 'NovaCloud Infrastructure', 'cloud',           'Backend Platform Developer',          'Job',        'jobs',        '11.0 LPA',              'Full-Time', 'Bangalore / Hybrid',  '12 Dec 2026', 'Architect fault-tolerant Spring Boot microservices, event buses, and high-availability relational data tiers.', 4),
('opp_11', 'comp_cyber', 'CyberDynamics Systems',    'devices',         'UI & React Systems Engineer',         'Job',        'jobs',        '9.2 LPA',               'Full-Time', 'Remote',              '14 Dec 2026', 'Lead frontend architecture, client-side performance profiling, and modular React component libraries.', 3),
('opp_12', 'comp_abc',   'QuantEdge Analytics',      'analytics',       'Applied Data & BI Engineer',          'Job',        'jobs',        '10.5 LPA',              'Full-Time', 'Gurgaon / Hybrid',    '18 Dec 2026', 'Design dimensional warehouse schemas, Python ETL jobs, and real-time executive scoring pipelines.', 5),
('opp_13', 'comp_abc',   'Vanguard FinTech',         'storage',         'Enterprise Database Engineer',        'Job',        'jobs',        '8.0 LPA',               'Full-Time', 'Chennai / On-site',   '20 Dec 2026', 'Tune high-concurrency SQL query execution plans, partitioning schemes, and automated schema migrations.', 4),
('opp_14', 'comp_cyber', 'NovaCloud Infrastructure', 'architecture',    'Distributed Systems Architecture Lab','Workshop',   'workshops',   '₹10,000 Stipend',       '2 Weeks',   'Virtual',             '08 Dec 2026', 'Hands-on technical fellowship covering Java concurrency primitives, consensus protocols, and service resilience.', 30),
('opp_15', 'comp_abc',   'Apex Labs',                'model_training',  'AI & Python Pipeline Bootcamp',       'Workshop',   'workshops',   'Certificate + PPO Track','3 Weeks',  'Bengaluru / Hybrid',  '15 Dec 2026', 'Intensive engineering workshop building reproducible Python feature stores and SQL analytical benchmarks.', 20);

-- Required Skills per Opportunity
INSERT INTO opportunity_required_skills (id, opportunity_id, skill_name, required_score) VALUES
('ors_1_1',  'opp_1',  'Java', 700), ('ors_1_2', 'opp_1', 'SQL', 500), ('ors_1_3', 'opp_1', 'Spring Boot', 600), ('ors_1_4', 'opp_1', 'Git', 500),
('ors_16_1', 'opp_16', 'Java', 750), ('ors_16_2','opp_16','SQL', 650), ('ors_16_3','opp_16','Git', 700), ('ors_16_4','opp_16','React', 600), ('ors_16_5','opp_16','Python', 550), ('ors_16_6','opp_16','Spring Boot', 400),
('ors_2_1',  'opp_2',  'React', 750),('ors_2_2', 'opp_2', 'Java', 750),('ors_2_3', 'opp_2', 'SQL', 650), ('ors_2_4', 'opp_2', 'Git', 600),
('ors_3_1',  'opp_3',  'SQL', 600),  ('ors_3_2', 'opp_3', 'Python', 500),('ors_3_3','opp_3','Git', 400),
('ors_4_1',  'opp_4',  'Git', 600),  ('ors_4_2', 'opp_4', 'Python', 500),
('ors_5_1',  'opp_5',  'Java', 750), ('ors_5_2', 'opp_5', 'SQL', 600), ('ors_5_3', 'opp_5', 'Git', 650),
('ors_6_1',  'opp_6',  'React', 600),('ors_6_2', 'opp_6', 'Git', 600),
('ors_7_1',  'opp_7',  'Python', 650),('ors_7_2','opp_7', 'Git', 600), ('ors_7_3', 'opp_7', 'SQL', 550),
('ors_8_1',  'opp_8',  'Java', 700), ('ors_8_2', 'opp_8', 'Spring Boot', 650), ('ors_8_3', 'opp_8', 'SQL', 600),
('ors_9_1',  'opp_9',  'Java', 750), ('ors_9_2', 'opp_9', 'SQL', 650), ('ors_9_3', 'opp_9', 'Git', 700),
('ors_10_1', 'opp_10', 'Java', 750), ('ors_10_2','opp_10','Spring Boot', 700), ('ors_10_3','opp_10','SQL', 650), ('ors_10_4','opp_10','Git', 700),
('ors_11_1', 'opp_11', 'React', 700),('ors_11_2','opp_11','Web Development', 650), ('ors_11_3','opp_11','Git', 650),
('ors_12_1', 'opp_12', 'SQL', 700),  ('ors_12_2','opp_12','Python', 650),
('ors_13_1', 'opp_13', 'SQL', 650),  ('ors_13_2','opp_13','Git', 650),
('ors_14_1', 'opp_14', 'Java', 700), ('ors_14_2','opp_14','Git', 650),
('ors_15_1', 'opp_15', 'Python', 650),('ors_15_2','opp_15','SQL', 600);

-- Applications
INSERT INTO applications (id, student_id, opportunity_id, match_score, status, screening_score, screening_total, resume_unlocked, applied_date, skill_scores_snapshot_json) VALUES
('app_101', 'std_priya',   'opp_1',  92, 'Shortlisted', 18,   20, TRUE,  '2026-11-28', '{"Java":820,"SQL":780,"Spring Boot":700,"Git":800}'),
('app_102', 'std_arjun',   'opp_9',  95, 'Selected',    19,   20, TRUE,  '2026-11-30', '{"Java":860,"SQL":730,"Git":790}'),
('app_103', 'std_kabir',   'opp_10', 89, 'Shortlisted', 17,   20, TRUE,  '2026-12-01', '{"Java":790,"Spring Boot":740,"SQL":710,"Git":770}'),
('app_104', 'std_sneha',   'opp_12', 96, 'Selected',    19,   20, TRUE,  '2026-12-02', '{"SQL":840,"Python":810}'),
('app_105', 'std_ishita',  'opp_11', 88, 'Screening',   NULL, 20, FALSE, '2026-12-03', '{"React":790,"Web Development":760,"Git":710}'),
('app_106', 'std_devansh', 'opp_9',  91, 'Screening',   17,   20, TRUE,  '2026-12-03', '{"Java Development":770,"SQL":680,"Git":760}'),
('app_107', 'std_tanya',   'opp_7',  89, 'Screening',   NULL, 20, FALSE, '2026-12-04', '{"Python Development":720,"Git":690,"SQL":660}');

-- Offer Letters for Selected Candidates
INSERT INTO offer_letters (id, application_id, credential_code, compensation_package, status) VALUES
('off_102', 'app_102', 'SB-OFF-2026-ARJUN-09',  '7.5 LPA',  'ISSUED'),
('off_104', 'app_104', 'SB-OFF-2026-SNEHA-12',  '10.5 LPA', 'ISSUED');

-- Message Threads & Chat Messages
INSERT INTO message_threads (id, company_id, student_id, opportunity_title, status) VALUES
('msg_1', 'comp_abc', 'std_priya',   'Java Backend Intern',             'Shortlisted'),
('msg_2', 'comp_abc', 'std_devansh', 'Junior Software Engineer (Java)', 'Screening'),
('msg_3', 'comp_abc', 'std_arjun',   'Junior Software Engineer (Java)', 'Selected');

INSERT INTO chat_messages (id, thread_id, sender_role, body, sent_at) VALUES
('cm_1', 'msg_1', 'CANDIDATE', 'Hello ABC Tech team, I completed the proctored Java screening assessment with 18/20. Looking forward to discussing the backend architecture internship.', TIMESTAMP '2026-12-04 10:30:00'),
('cm_2', 'msg_1', 'COMPANY',   'Hi Priya, we reviewed your verified Java & SQL scores and proctored assessment result (18/20). Your technical panel interview is scheduled for Friday 3:00 PM IST.', TIMESTAMP '2026-12-04 11:15:00'),
('cm_3', 'msg_2', 'CANDIDATE', 'Completed the proctored screening with 17/20 and zero integrity strikes. Verified PDF resume is now unlocked for engineering review.', TIMESTAMP '2026-12-03 16:00:00'),
('cm_4', 'msg_3', 'COMPANY',   'Congratulations Arjun! Your formal Full-Time Offer Letter (7.5 LPA) has been released in SkillBridge.', TIMESTAMP '2026-12-02 09:00:00'),
('cm_5', 'msg_3', 'CANDIDATE', 'Thank you ABC Tech team! Reviewed the offer credentials and excited to join.', TIMESTAMP '2026-12-02 09:45:00');
