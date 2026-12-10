/**
 * SkillBridge — Central Real-Time State Management Store v4.0
 * Uncapped Skill Vector System + Verified Platform Activities Engine
 * Problem Statement: Enterprise Academic & Industry Collaboration Platform
 */
(function (window) {
  'use strict';

  const STORAGE_KEY = 'skillbridge_app_state_v5';
  const ASSESSMENT_HISTORY_KEY = 'skillbridge_assessment_history_v5';

  function extractHandleFromUrl(url, fallback) {
    const clean = (url || '').toString().trim().replace(/\/+$/, '');
    if (!clean) return fallback || 'developer';
    const noProto = clean.replace(/^https?:\/\/(www\.)?/i, '');
    const parts = noProto.split('/').filter(Boolean);
    if (parts.length <= 1) return parts[0] || fallback || 'developer';
    const last = parts[parts.length - 1];
    return last.replace(/^@/, '') || fallback || 'developer';
  }

  function hashString(str) {
    let hash = 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      hash = ((hash << 5) - hash) + s.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }

  function buildCustomPlatformEntry(entry) {
    const name = (entry && entry.name ? entry.name : 'Coding Platform').toString().trim();
    const url = (entry && entry.url ? entry.url : '').toString().trim();
    const handle = extractHandleFromUrl(url, 'rahul_dev');
    const h = hashString(`${name.toLowerCase()}:${handle}:${url}`);

    const solved = 90 + (h % 260);
    const contests = 12 + (h % 38);
    const rating = 1480 + (h % 540);
    const streak = 18 + (h % 65);
    const score = Math.round(115 + (solved * 0.24) + (streak * 0.38) + ((rating - 1400) * 0.08));

    const lower = name.toLowerCase();
    let details;
    if (lower.includes('codechef')) {
      const stars = rating >= 1800 ? '4★' : (rating >= 1600 ? '3★' : '2★');
      details = [
        { label: 'Division Standing', value: `${stars} (${rating} Rating)` },
        { label: 'Problems Solved', value: `${solved} Solved` },
        { label: 'Rated Contests', value: `${contests} Contests` }
      ];
    } else if (lower.includes('codeforces')) {
      const rank = rating >= 1600 ? 'Expert' : (rating >= 1400 ? 'Specialist' : 'Pupil');
      details = [
        { label: 'Handle Standing', value: `${rank} (${rating})` },
        { label: 'Problems Solved', value: `${solved} Accepted` },
        { label: 'Active Streak', value: `${streak} Days` }
      ];
    } else if (lower.includes('interviewbit')) {
      details = [
        { label: 'Interview Score', value: `${solved * 48} Pts` },
        { label: 'Track Progress', value: `${solved} Topics Cleared` },
        { label: 'Active Streak', value: `${streak} Days` }
      ];
    } else {
      details = [
        { label: 'Verified Problems', value: `${solved} Completed` },
        { label: 'Platform Rating', value: `${rating} (Top ${(4 + (h % 8)).toFixed(1)}%)` },
        { label: 'Activity Cadence', value: `${streak} Day Streak` }
      ];
    }

    return {
      id: entry.id || ('plat_' + hashString(name + url)),
      name,
      url,
      username: handle,
      score,
      details
    };
  }

  function generatePlatformMetrics(githubUser, repoName, leetcodeUser, hackerrankUser, connectedPlatforms) {
    const gh = (githubUser || 'rahul-sharma').toString().trim()
      .replace(/^https?:\/\/(www\.)?/i, '')
      .replace(/github\.com\/?/i, '')
      .replace(/\/.*$/, '') || 'rahul-sharma';

    const lc = (leetcodeUser || 'rahul_sharma').toString().trim()
      .replace(/^https?:\/\/(www\.)?/i, '')
      .replace(/leetcode\.com\/(u\/)?/i, '')
      .replace(/\/.*$/, '') || 'rahul_sharma';

    const hr = (hackerrankUser || 'rahul_sharma').toString().trim()
      .replace(/^https?:\/\/(www\.)?/i, '')
      .replace(/hackerrank\.com\/(profile\/)?/i, '')
      .replace(/\/.*$/, '') || 'rahul_sharma';

    const rep = (repoName || 'microservice-orders').toString().trim()
      .replace(/^https?:\/\/(www\.)?/i, '')
      .replace(/github\.com\/[^\/]+\/?/i, '')
      .replace(/\/.*$/, '') || 'microservice-orders';

    const absHash = hashString(gh + lc + hr + rep);

    const ghStreak = 60 + (absHash % 120);
    const ghPushes = 450 + (absHash % 850);
    const ghRepos = 12 + (absHash % 18);
    const ghScore = Math.round(140 + (ghStreak * 0.35) + (ghPushes * 0.035) + (ghRepos * 1.5));

    const lcSolved = 250 + (absHash % 300);
    const lcEasy = Math.round(lcSolved * 0.38);
    const lcMedium = Math.round(lcSolved * 0.50);
    const lcHard = lcSolved - lcEasy - lcMedium;
    const lcStreak = 30 + (absHash % 80);
    const lcRating = 1650 + (absHash % 350);
    const lcScore = Math.round(130 + (lcSolved * 0.18) + (lcStreak * 0.4) + ((lcRating - 1500) * 0.1));

    const hrSolved = 120 + (absHash % 150);
    const hrStreak = 25 + (absHash % 50);
    const hrScore = Math.round(100 + (hrSolved * 0.35) + (hrStreak * 0.5));

    const githubObj = {
      username: gh,
      featuredRepo: rep,
      streakDays: ghStreak,
      pushesThisYear: ghPushes,
      repoCount: ghRepos,
      recentPushes: `${12 + (absHash % 15)} commits this week`,
      topLanguages: ['Java', 'Spring Boot', 'TypeScript', 'SQL'],
      score: ghScore
    };

    const leetcodeObj = {
      username: lc,
      solved: lcSolved,
      easy: lcEasy,
      medium: lcMedium,
      hard: lcHard,
      streak: lcStreak,
      contestRating: lcRating,
      ranking: `Top ${((absHash % 5) + 3).toFixed(1)}%`,
      score: lcScore
    };

    const hackerrankObj = {
      username: hr,
      solved: hrSolved,
      streak: hrStreak,
      badges: '5★ Problem Solving, 5★ Java, 4★ SQL',
      rank: 'Gold Specialist',
      score: hrScore
    };

    let customEntries = [];
    let totalScore = ghScore + lcScore + hrScore;

    if (Array.isArray(connectedPlatforms)) {
      totalScore = ghScore;
      customEntries = connectedPlatforms
        .filter(p => p && (p.name || p.url))
        .map(p => {
          const lower = (p.name || '').toLowerCase();
          if (lower === 'leetcode') {
            totalScore += lcScore;
            return {
              id: p.id || 'plat_leetcode',
              name: 'LeetCode',
              url: p.url,
              username: extractHandleFromUrl(p.url, lc),
              score: lcScore,
              details: [
                { label: 'Problems Solved', value: `${lcSolved} Solved` },
                { label: 'Contest Rating', value: `${lcRating} (${leetcodeObj.ranking})` },
                { label: 'Active Streak', value: `${lcStreak} Days` }
              ]
            };
          }
          if (lower === 'hackerrank') {
            totalScore += hrScore;
            return {
              id: p.id || 'plat_hackerrank',
              name: 'HackerRank',
              url: p.url,
              username: extractHandleFromUrl(p.url, hr),
              score: hrScore,
              details: [
                { label: 'Verified Badges', value: hackerrankObj.badges },
                { label: 'Challenges Solved', value: `${hrSolved} Solved` },
                { label: 'Rank Standing', value: hackerrankObj.rank }
              ]
            };
          }
          const built = buildCustomPlatformEntry(p);
          totalScore += built.score;
          return built;
        });
    } else {
      customEntries = [
        {
          id: 'plat_leetcode',
          name: 'LeetCode',
          url: leetcodeUser && leetcodeUser.startsWith('http') ? leetcodeUser : `https://leetcode.com/u/${lc}`,
          username: lc,
          score: lcScore,
          details: [
            { label: 'Problems Solved', value: `${lcSolved} Solved` },
            { label: 'Contest Rating', value: `${lcRating} (${leetcodeObj.ranking})` },
            { label: 'Active Streak', value: `${lcStreak} Days` }
          ]
        },
        {
          id: 'plat_hackerrank',
          name: 'HackerRank',
          url: hackerrankUser && hackerrankUser.startsWith('http') ? hackerrankUser : `https://hackerrank.com/profile/${hr}`,
          username: hr,
          score: hrScore,
          details: [
            { label: 'Verified Badges', value: hackerrankObj.badges },
            { label: 'Challenges Solved', value: `${hrSolved} Solved` },
            { label: 'Rank Standing', value: hackerrankObj.rank }
          ]
        }
      ];
    }

    return {
      totalScore,
      lastSynced: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      github: githubObj,
      leetcode: leetcodeObj,
      hackerrank: hackerrankObj,
      platforms: customEntries
    };
  }

  const defaultRahulPlatform = generatePlatformMetrics('rahul-sharma', 'microservice-orders', 'rahul_sharma', 'rahul_sharma');
  const defaultPriyaPlatform = generatePlatformMetrics('priyapatel', 'react-cloud-platform', 'priya_code', 'priya_dev');
  const defaultAnanyaPlatform = generatePlatformMetrics('ananyarao', 'iot-data-pipeline', 'ananya_r', 'ananya_r');
  const defaultVikramPlatform = generatePlatformMetrics('vikramverma', 'ai-reasoning-engine', 'vikram_v', 'vikram_v');
  const defaultKabirPlatform = generatePlatformMetrics('kabirmehta', 'cloud-mesh-router', 'kabir_m', 'kabir_hr');
  const defaultSnehaPlatform = generatePlatformMetrics('snehaiyer', 'sql-query-profiler', 'sneha_iyer', 'sneha_dev');
  const defaultArjunPlatform = generatePlatformMetrics('arjunreddy', 'distributed-kv', 'arjun_r', 'arjun_r');
  const defaultMeeraPlatform = generatePlatformMetrics('meeranair', 'ml-feature-store', 'meera_n', 'meera_ml');
  const defaultRohanPlatform = generatePlatformMetrics('rohandas', 'edge-telemetry', 'rohan_d', 'rohan_d');
  const defaultIshitaPlatform = generatePlatformMetrics('ishitakapoor', 'ui-tokens-kit', 'ishita_k', 'ishita_k');
  const defaultDevanshPlatform = generatePlatformMetrics('devanshjoshi', 'rust-tcp-proxy', 'devansh_j', 'devansh_j');
  const defaultTanyaPlatform = generatePlatformMetrics('tanyaverma', 'qa-cypress-suite', 'tanya_v', 'tanya_v');
  const defaultKarthikPlatform = generatePlatformMetrics('karthikrao', 'vlsi-rtl-sim', 'karthik_r', 'karthik_r');

  const defaultState = {
    currentUser: {
      id: 'std_rahul',
      name: 'Rahul Sharma',
      email: 'student@gmail.com',
      role: 'student',
      college: 'Apex Institute of Technology',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&auto=format&fit=crop&q=80'
    },
    students: [
      {
        id: 'std_rahul', name: 'Rahul Sharma', email: 'student@gmail.com', password: '123',
        college: 'Apex Institute of Technology', department: 'CSE', year: '3rd Year', cgpa: '8.7',
        phone: '+91 98765 43210', bio: 'Passionate Backend Engineering student exploring microservices, Spring Boot, and cloud architecture.',
        resume: 'Rahul_Sharma_Resume.pdf',
        github: 'https://github.com/rahul-sharma',
        githubRepo: 'https://github.com/rahul-sharma/microservice-orders',
        leetcode: 'https://leetcode.com/u/rahul_sharma',
        hackerrank: 'https://hackerrank.com/profile/rahul_sharma',
        linkedin: 'https://linkedin.com/in/rahulsharma-dev',
        skills: {
          'Java Development': 780,
          'SQL': 650,
          'Spring Boot': 600,
          'Git': 720,
          'Python Development': 550,
          'React': 600,
          'Platform Activities': defaultRahulPlatform.totalScore
        },
        platformActivities: defaultRahulPlatform,
        certificates: [
          { id: 'cert_1', name: 'Java SE 17 Developer Certification', issuer: 'Oracle', date: 'Jan 2026', credentialId: 'ORA-984210', url: 'https://oracle.com/verify/ORA-984210' },
          { id: 'cert_2', name: 'SQL & Database Design Foundations', issuer: 'Meta', date: 'Nov 2025', credentialId: 'UDE-552194', url: 'https://coursera.org/verify/UDE-552194' }
        ],
        violations: 0, violationLogs: [], banStatus: null,
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&auto=format&fit=crop&q=80'
      },
      {
        id: 'std_priya', name: 'Priya Patel', email: 'priya.patel@apexuniv.edu', password: '123',
        college: 'Apex Institute of Technology', department: 'CSE', year: '4th Year', cgpa: '9.1',
        phone: '+91 98123 45678', bio: 'Full Stack & Cloud developer specializing in React and Node.js.',
        resume: 'Priya_Patel_Resume.pdf',
        github: 'https://github.com/priyapatel',
        githubRepo: 'https://github.com/priyapatel/react-cloud-platform',
        leetcode: 'https://leetcode.com/u/priya_code',
        hackerrank: 'https://hackerrank.com/profile/priya_dev',
        linkedin: 'https://linkedin.com/in/priya-patel',
        skills: {
          'Java': 820,
          'SQL': 780,
          'Spring Boot': 700,
          'React': 880,
          'Git': 800,
          'Platform Activities': defaultPriyaPlatform.totalScore
        },
        platformActivities: defaultPriyaPlatform,
        certificates: [
          { id: 'cert_3', name: 'Meta Certified Front-End Developer', issuer: 'Meta', date: 'Dec 2025', credentialId: 'META-77123', url: 'https://coursera.org/verify/META-77123' }
        ],
        violations: 0, violationLogs: [], banStatus: null,
        avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=300&auto=format&fit=crop&q=80'
      },
      {
        id: 'std_ananya', name: 'Ananya Rao', email: 'ananya.rao@apexuniv.edu', password: '123',
        college: 'Apex Institute of Technology', department: 'ECE', year: '3rd Year', cgpa: '8.4',
        phone: '+91 97890 12345', bio: 'Embedded Systems & IoT enthusiast transitioning to Data Analytics.',
        resume: 'Ananya_Rao_Resume.pdf',
        github: 'https://github.com/ananyarao',
        githubRepo: 'https://github.com/ananyarao/iot-data-pipeline',
        leetcode: 'https://leetcode.com/u/ananya_r',
        hackerrank: 'https://hackerrank.com/profile/ananya_r',
        linkedin: 'https://linkedin.com/in/ananyarao',
        skills: {
          'Python': 740,
          'SQL': 680,
          'Java': 580,
          'Git': 650,
          'IoT & Edge Computing': 710,
          'Platform Activities': defaultAnanyaPlatform.totalScore
        },
        platformActivities: defaultAnanyaPlatform,
        certificates: [
          { id: 'cert_4', name: 'Google Data Analytics Professional', issuer: 'Google', date: 'Oct 2025', credentialId: 'GOOG-88124', url: 'https://coursera.org/verify/GOOG-88124' }
        ],
        violations: 0, violationLogs: [], banStatus: null,
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&auto=format&fit=crop&q=80'
      },
      {
        id: 'std_vikram', name: 'Vikram Verma', email: 'vikram@iith.ac.in', password: '123',
        college: 'IIT Hyderabad', department: 'CSE', year: '4th Year', cgpa: '9.4',
        phone: '+91 96543 21098', bio: 'Algorithms & AI Systems developer.', resume: 'Vikram_Resume.pdf',
        github: 'https://github.com/vikramverma',
        githubRepo: 'https://github.com/vikramverma/ai-reasoning-engine',
        leetcode: 'https://leetcode.com/u/vikram_v',
        hackerrank: 'https://hackerrank.com/profile/vikram_v',
        linkedin: 'https://linkedin.com/in/vikram-verma',
        skills: {
          'Java': 900,
          'Python': 880,
          'SQL': 820,
          'Spring Boot': 750,
          'Git': 850,
          'Platform Activities': defaultVikramPlatform.totalScore
        },
        platformActivities: defaultVikramPlatform,
        certificates: [
          { id: 'cert_5', name: 'AWS Certified Solutions Architect', issuer: 'Amazon Web Services', date: 'Feb 2026', credentialId: 'AWS-44192', url: 'https://aws.amazon.com/verification' }
        ],
        violations: 0, violationLogs: [], banStatus: null,
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80'
      },
      {
        id: 'std_kabir', name: 'Kabir Mehta', email: 'kabir.mehta@apexuniv.edu', password: '123',
        college: 'Apex Institute of Technology', department: 'IT', year: '4th Year', cgpa: '8.9',
        phone: '+91 98201 44112', bio: 'Cloud infrastructure & Spring Boot developer building resilient containerized services.',
        resume: 'Kabir_Mehta_Resume.pdf',
        github: 'https://github.com/kabirmehta', leetcode: 'https://leetcode.com/u/kabir_m',
        hackerrank: 'https://hackerrank.com/profile/kabir_hr', linkedin: 'https://linkedin.com/in/kabirmehta',
        skills: { 'Java Development': 790, 'Spring Boot': 740, 'SQL': 710, 'Git': 770, 'Cloud Computing': 760, 'Platform Activities': defaultKabirPlatform.totalScore },
        platformActivities: defaultKabirPlatform,
        certificates: [
          { id: 'cert_6', name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', date: 'Jan 2026', credentialId: 'AWS-77310', url: 'https://aws.amazon.com/verification' }
        ],
        violations: 0, violationLogs: [], banStatus: null,
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80'
      },
      {
        id: 'std_sneha', name: 'Sneha Iyer', email: 'sneha.iyer@apexuniv.edu', password: '123',
        college: 'Apex Institute of Technology', department: 'IT', year: '3rd Year', cgpa: '9.0',
        phone: '+91 98450 22319', bio: 'Database architect and Python ETL pipeline developer focused on analytical workloads.',
        resume: 'Sneha_Iyer_Resume.pdf',
        github: 'https://github.com/snehaiyer', leetcode: 'https://leetcode.com/u/sneha_iyer',
        hackerrank: 'https://hackerrank.com/profile/sneha_dev', linkedin: 'https://linkedin.com/in/sneha-iyer',
        skills: { 'SQL': 840, 'Python Development': 810, 'Data Analytics': 790, 'Git': 740, 'Platform Activities': defaultSnehaPlatform.totalScore },
        platformActivities: defaultSnehaPlatform,
        certificates: [
          { id: 'cert_7', name: 'Oracle Database SQL Certified Associate', issuer: 'Oracle', date: 'Feb 2026', credentialId: 'ORA-441098', url: 'https://oracle.com/verify/ORA-441098' }
        ],
        violations: 0, violationLogs: [], banStatus: null,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80'
      },
      {
        id: 'std_arjun', name: 'Arjun Reddy', email: 'arjun.reddy@apexuniv.edu', password: '123',
        college: 'Apex Institute of Technology', department: 'CSE', year: '4th Year', cgpa: '8.6',
        phone: '+91 97112 88940', bio: 'Systems engineer specializing in low-latency concurrency, DSA, and backend APIs.',
        resume: 'Arjun_Reddy_Resume.pdf',
        github: 'https://github.com/arjunreddy', leetcode: 'https://leetcode.com/u/arjun_r',
        hackerrank: 'https://hackerrank.com/profile/arjun_r', linkedin: 'https://linkedin.com/in/arjun-reddy',
        skills: { 'Java Development': 860, 'DSA (Data Structures & Algorithms)': 830, 'SQL': 730, 'Spring Boot': 720, 'Git': 790, 'Platform Activities': defaultArjunPlatform.totalScore },
        platformActivities: defaultArjunPlatform,
        certificates: [
          { id: 'cert_8', name: 'Spring Professional Develop Certification', issuer: 'VMware', date: 'Dec 2025', credentialId: 'VMW-66201', url: 'https://vmware.com/verify/VMW-66201' }
        ],
        violations: 0, violationLogs: [], banStatus: null,
        avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&auto=format&fit=crop&q=80'
      },
      {
        id: 'std_meera', name: 'Meera Nair', email: 'meera.nair@apexuniv.edu', password: '123',
        college: 'Apex Institute of Technology', department: 'AI/ML', year: '4th Year', cgpa: '9.3',
        phone: '+91 99001 56421', bio: 'Machine learning researcher building reproducible PyTorch pipelines and vector retrieval engines.',
        resume: 'Meera_Nair_Resume.pdf',
        github: 'https://github.com/meeranair', leetcode: 'https://leetcode.com/u/meera_n',
        hackerrank: 'https://hackerrank.com/profile/meera_ml', linkedin: 'https://linkedin.com/in/meera-nair',
        skills: { 'Python Development': 870, 'AI/ML Engineering': 850, 'SQL': 720, 'Data Analytics': 780, 'Git': 750, 'Platform Activities': defaultMeeraPlatform.totalScore },
        platformActivities: defaultMeeraPlatform,
        certificates: [
          { id: 'cert_9', name: 'DeepLearning.AI TensorFlow Developer', issuer: 'DeepLearning.AI', date: 'Jan 2026', credentialId: 'DLAI-19044', url: 'https://coursera.org/verify/DLAI-19044' }
        ],
        violations: 0, violationLogs: [], banStatus: null,
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80'
      },
      {
        id: 'std_rohan', name: 'Rohan Das', email: 'rohan.das@apexuniv.edu', password: '123',
        college: 'Apex Institute of Technology', department: 'ECE', year: '3rd Year', cgpa: '7.6',
        phone: '+91 96321 77401', bio: 'Embedded firmware student improving foundational web and SQL engineering benchmarks.',
        resume: 'Rohan_Das_Resume.pdf',
        github: 'https://github.com/rohandas', leetcode: 'https://leetcode.com/u/rohan_d',
        hackerrank: 'https://hackerrank.com/profile/rohan_d', linkedin: 'https://linkedin.com/in/rohan-das',
        skills: { 'Python Development': 540, 'SQL': 520, 'Git': 580, 'IoT & Edge Computing': 620, 'Platform Activities': defaultRohanPlatform.totalScore },
        platformActivities: defaultRohanPlatform,
        certificates: [],
        violations: 10, isBanned: true,
        violationLogs: [
          { reason: 'Tab/Window Switch (5 Warnings Exhausted)', timestamp: '2026-12-02 14:22', domain: 'Python Development' },
          { reason: 'Tab/Window Switch (5 Warnings Exhausted)', timestamp: '2026-12-03 10:05', domain: 'SQL' }
        ],
        banStatus: 'Account suspended at 10/10 cheat restriction points — requires Institute approval.',
        avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&auto=format&fit=crop&q=80'
      },
      {
        id: 'std_ishita', name: 'Ishita Kapoor', email: 'ishita.kapoor@apexuniv.edu', password: '123',
        college: 'Apex Institute of Technology', department: 'IT', year: '3rd Year', cgpa: '8.5',
        phone: '+91 98114 33920', bio: 'Frontend & UI Systems engineer focused on React accessibility and clean state architecture.',
        resume: 'Ishita_Kapoor_Resume.pdf',
        github: 'https://github.com/ishitakapoor', leetcode: 'https://leetcode.com/u/ishita_k',
        hackerrank: 'https://hackerrank.com/profile/ishita_k', linkedin: 'https://linkedin.com/in/ishita-kapoor',
        skills: { 'React': 790, 'Web Development': 760, 'UI/UX Design': 740, 'Git': 710, 'SQL': 610, 'Platform Activities': defaultIshitaPlatform.totalScore },
        platformActivities: defaultIshitaPlatform,
        certificates: [
          { id: 'cert_10', name: 'Meta Front-End Professional', issuer: 'Meta', date: 'Nov 2025', credentialId: 'META-99102', url: 'https://coursera.org/verify/META-99102' }
        ],
        violations: 0, violationLogs: [], banStatus: null,
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&auto=format&fit=crop&q=80'
      },
      {
        id: 'std_devansh', name: 'Devansh Joshi', email: 'devansh.joshi@apexuniv.edu', password: '123',
        college: 'Apex Institute of Technology', department: 'CSE', year: '4th Year', cgpa: '8.8',
        phone: '+91 97654 11890', bio: 'Security-focused backend engineer specializing in OWASP hardening, C systems programming, and Cloud.',
        resume: 'Devansh_Joshi_Resume.pdf',
        github: 'https://github.com/devanshjoshi', leetcode: 'https://leetcode.com/u/devansh_j',
        hackerrank: 'https://hackerrank.com/profile/devansh_j', linkedin: 'https://linkedin.com/in/devansh-joshi',
        skills: { 'Java Development': 770, 'Cybersecurity': 820, 'C Programming': 790, 'Git': 760, 'SQL': 680, 'Platform Activities': defaultDevanshPlatform.totalScore },
        platformActivities: defaultDevanshPlatform,
        certificates: [
          { id: 'cert_11', name: 'CompTIA Security+ Prep Verified', issuer: 'CompTIA', date: 'Jan 2026', credentialId: 'CMP-51209', url: 'https://comptia.org/verify' }
        ],
        violations: 0, violationLogs: [], banStatus: null,
        avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=300&auto=format&fit=crop&q=80'
      },
      {
        id: 'std_tanya', name: 'Tanya Verma', email: 'tanya.verma@apexuniv.edu', password: '123',
        college: 'Apex Institute of Technology', department: 'AI/ML', year: '3rd Year', cgpa: '8.3',
        phone: '+91 98992 60144', bio: 'Quality automation and Python data validation engineer streamlining CI regression suites.',
        resume: 'Tanya_Verma_Resume.pdf',
        github: 'https://github.com/tanyaverma', leetcode: 'https://leetcode.com/u/tanya_v',
        hackerrank: 'https://hackerrank.com/profile/tanya_v', linkedin: 'https://linkedin.com/in/tanya-verma',
        skills: { 'Python Development': 720, 'Software Testing / QA Engineering': 770, 'SQL': 660, 'Git': 690, 'Platform Activities': defaultTanyaPlatform.totalScore },
        platformActivities: defaultTanyaPlatform,
        certificates: [
          { id: 'cert_12', name: 'ISTQB Certified Tester Foundation', issuer: 'ISTQB', date: 'Dec 2025', credentialId: 'IST-33418', url: 'https://istqb.org/verify' }
        ],
        violations: 0, violationLogs: [], banStatus: null,
        avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=300&auto=format&fit=crop&q=80'
      },
      {
        id: 'std_karthik', name: 'Karthik Rao', email: 'karthik.rao@apexuniv.edu', password: '123',
        college: 'Apex Institute of Technology', department: 'ECE', year: '4th Year', cgpa: '7.9',
        phone: '+91 97400 81234', bio: 'Robotics & edge hardware developer strengthening core Python and Git workflows.',
        resume: 'Karthik_Rao_Resume.pdf',
        github: 'https://github.com/karthikrao', leetcode: 'https://leetcode.com/u/karthik_r',
        hackerrank: 'https://hackerrank.com/profile/karthik_r', linkedin: 'https://linkedin.com/in/karthik-rao',
        skills: { 'C Programming': 710, 'Robotics & Automation': 740, 'Python Development': 590, 'Git': 630, 'Platform Activities': defaultKarthikPlatform.totalScore },
        platformActivities: defaultKarthikPlatform,
        certificates: [],
        violations: 3, isBanned: false,
        violationLogs: [
          { reason: 'Tab/Window Switch (5 Warnings Exhausted)', timestamp: '2026-12-03 16:10', domain: 'Python Development' }
        ],
        banStatus: null,
        avatar: 'https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=300&auto=format&fit=crop&q=80'
      }
    ],
    companies: [
      {
        id: 'comp_abc', name: 'ABC Tech', email: 'company@gmail.com', password: '123',
        industry: 'Enterprise Software & Cloud', location: 'Hyderabad / Remote',
        website: 'https://abctech.example.com', description: 'Leading provider of enterprise backend systems and high-throughput microservices.',
        stack: 'Java 17, Spring Boot, PostgreSQL, Docker, Python',
        hiringTrack: 'Internship to PPO (Pre-Placement Offer)',
        recruiterEmail: 'recruitment@abctech.example.com',
        avatar: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&auto=format&fit=crop&q=80',
        assessmentConfig: {
          maxWarnings: 5,
          penaltyPerWarning: 50,
          examDurationMin: 20,
          dwellMinSec: 10,
          passingThreshold: 15,
          webcamProctoring: true,
          clipboardLock: true
        },
        atsSettings: {
          webhookActive: true,
          webhookUrl: 'https://hooks.abctech.example.com/skillbridge/resume-delivery',
          atsProvider: 'Workday & Greenhouse',
          autoShortlistScore: 17,
          requireResumeUnlock: true
        }
      },
      {
        id: 'comp_cyber', name: 'CyberDynamics Systems', email: 'recruitment@cyberdynamics.io', password: '123',
        industry: 'Cybersecurity & Web Dev', location: 'Bangalore / Hybrid', website: 'https://cyberdynamics.io',
        description: 'Building secure web platforms, modern cloud applications, and distributed edge infrastructure.',
        avatar: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=150&auto=format&fit=crop&q=80'
      }
    ],
    institutions: [
      {
        id: 'inst_apex', name: 'Apex Institute of Technology', email: 'institute@gmail.com', password: '123',
        location: 'Bengaluru, Karnataka', website: 'https://apexuniv.edu',
        totalStudents: 1450, activePlacementRate: '78%',
        avatar: 'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?w=150&auto=format&fit=crop&q=80'
      }
    ],
    opportunities: [
      {
        id: 'opp_1', companyId: 'comp_abc', companyName: 'ABC Tech', companyLogo: 'terminal',
        title: 'Java Backend Intern', type: 'Internship', stipend: '₹25,000 / mo', duration: '6 Months',
        location: 'Remote', postedDate: '2 days ago', deadline: '15 Nov 2026',
        description: 'Build enterprise microservices, optimize SQL queries, and implement RESTful APIs using Java 17 and Spring Boot.',
        requiredSkills: { 'Java': 700, 'SQL': 500, 'Spring Boot': 600, 'Git': 500 }, openings: 5, category: 'internships'
      },
      {
        id: 'opp_16', companyId: 'comp_abc', companyName: 'ABC Tech', companyLogo: 'layers',
        title: 'Associate Full-Stack Engineer', type: 'Job', stipend: '8.8 LPA', duration: 'Full-Time',
        location: 'Hyderabad / Remote', postedDate: 'Just now', deadline: '22 Dec 2026',
        description: 'Full-stack product engineering across Java services, React frontends, SQL schemas, Python tooling, and Spring Boot APIs.',
        requiredSkills: { 'Java': 750, 'SQL': 650, 'Git': 700, 'React': 600, 'Python': 550, 'Spring Boot': 400 }, openings: 4, category: 'jobs'
      },
      {
        id: 'opp_2', companyId: 'comp_cyber', companyName: 'CyberDynamics Systems', companyLogo: 'security',
        title: 'Full Stack Engineer', type: 'Job', stipend: '8.5 LPA', duration: 'Full-Time',
        location: 'Hyderabad / Hybrid', postedDate: '1 week ago', deadline: '20 Nov 2026',
        description: 'Develop frontend user interfaces using modern React and robust backend APIs with Spring Boot and PostgreSQL.',
        requiredSkills: { 'React': 750, 'Java': 750, 'SQL': 650, 'Git': 600 }, openings: 3, category: 'jobs'
      },
      {
        id: 'opp_3', companyId: 'comp_abc', companyName: 'ABC Tech', companyLogo: 'database',
        title: 'Data & SQL Analyst Intern', type: 'Internship', stipend: '₹20,000 / mo', duration: '3 Months',
        location: 'Bangalore', postedDate: '3 days ago', deadline: '25 Nov 2026',
        description: 'Perform query optimization, data modeling, and performance tuning for production enterprise databases.',
        requiredSkills: { 'SQL': 600, 'Python': 500, 'Git': 400 }, openings: 4, category: 'internships'
      },
      {
        id: 'opp_4', companyId: 'comp_cyber', companyName: 'CyberDynamics Systems', companyLogo: 'hub',
        title: 'Cloud & DevOps Workshop Fellow', type: 'Workshop', stipend: 'Certificate + Stipend', duration: '4 Weeks',
        location: 'Virtual', postedDate: '5 days ago', deadline: '10 Nov 2026',
        description: 'Intensive industry workshop on container orchestration, CI/CD pipeline automation, and cloud security.',
        requiredSkills: { 'Git': 600, 'Python': 500 }, openings: 25, category: 'workshops'
      },
      {
        id: 'opp_5', companyId: 'comp_abc', companyName: 'Vanguard FinTech', companyLogo: 'account_balance',
        title: 'Core Java Developer Intern', type: 'Internship', stipend: '₹30,000 / mo', duration: '6 Months',
        location: 'Mumbai / Hybrid', postedDate: '1 day ago', deadline: '28 Nov 2026',
        description: 'Build low-latency ledger services, concurrency-safe settlement engines, and clean JDBC persistence modules.',
        requiredSkills: { 'Java': 750, 'SQL': 600, 'Git': 650 }, openings: 6, category: 'internships'
      },
      {
        id: 'opp_6', companyId: 'comp_cyber', companyName: 'NovaCloud Infrastructure', companyLogo: 'web',
        title: 'Frontend React Engineering Intern', type: 'Internship', stipend: '₹22,000 / mo', duration: '4 Months',
        location: 'Remote', postedDate: '2 days ago', deadline: '30 Nov 2026',
        description: 'Craft high-throughput cloud telemetry consoles, accessible design systems, and state-driven UI modules in React.',
        requiredSkills: { 'React': 600, 'Git': 600 }, openings: 5, category: 'internships'
      },
      {
        id: 'opp_7', companyId: 'comp_abc', companyName: 'Apex Labs', companyLogo: 'science',
        title: 'Python Automation & QA Intern', type: 'Internship', stipend: '₹18,000 / mo', duration: '3 Months',
        location: 'Pune / Hybrid', postedDate: '4 days ago', deadline: '02 Dec 2026',
        description: 'Develop automated API regression harnesses, data validation scripts, and SQL integrity verification pipelines.',
        requiredSkills: { 'Python': 650, 'Git': 600, 'SQL': 550 }, openings: 4, category: 'internships'
      },
      {
        id: 'opp_8', companyId: 'comp_abc', companyName: 'ABC Tech', companyLogo: 'dns',
        title: 'Microservices Spring Intern', type: 'Internship', stipend: '₹28,000 / mo', duration: '6 Months',
        location: 'Bangalore / On-site', postedDate: '3 days ago', deadline: '05 Dec 2026',
        description: 'Implement service discovery, distributed tracing, and Spring Boot REST endpoints for high-scale retail systems.',
        requiredSkills: { 'Java': 700, 'Spring Boot': 650, 'SQL': 600 }, openings: 3, category: 'internships'
      },
      {
        id: 'opp_9', companyId: 'comp_abc', companyName: 'ABC Tech', companyLogo: 'code',
        title: 'Junior Software Engineer (Java)', type: 'Job', stipend: '7.5 LPA', duration: 'Full-Time',
        location: 'Hyderabad', postedDate: '2 days ago', deadline: '10 Dec 2026',
        description: 'Own backend feature delivery across core identity and order workflows using Java 17, PostgreSQL, and Git.',
        requiredSkills: { 'Java': 750, 'SQL': 650, 'Git': 700 }, openings: 8, category: 'jobs'
      },
      {
        id: 'opp_10', companyId: 'comp_cyber', companyName: 'NovaCloud Infrastructure', companyLogo: 'cloud',
        title: 'Backend Platform Developer', type: 'Job', stipend: '11.0 LPA', duration: 'Full-Time',
        location: 'Bangalore / Hybrid', postedDate: '5 days ago', deadline: '12 Dec 2026',
        description: 'Architect fault-tolerant Spring Boot microservices, event buses, and high-availability relational data tiers.',
        requiredSkills: { 'Java': 750, 'Spring Boot': 700, 'SQL': 650, 'Git': 700 }, openings: 4, category: 'jobs'
      },
      {
        id: 'opp_11', companyId: 'comp_cyber', companyName: 'CyberDynamics Systems', companyLogo: 'devices',
        title: 'UI & React Systems Engineer', type: 'Job', stipend: '9.2 LPA', duration: 'Full-Time',
        location: 'Remote', postedDate: '6 days ago', deadline: '14 Dec 2026',
        description: 'Lead frontend architecture, client-side performance profiling, and modular React component libraries.',
        requiredSkills: { 'React': 700, 'Web Development': 650, 'Git': 650 }, openings: 3, category: 'jobs'
      },
      {
        id: 'opp_12', companyId: 'comp_abc', companyName: 'QuantEdge Analytics', companyLogo: 'analytics',
        title: 'Applied Data & BI Engineer', type: 'Job', stipend: '10.5 LPA', duration: 'Full-Time',
        location: 'Gurgaon / Hybrid', postedDate: '1 week ago', deadline: '18 Dec 2026',
        description: 'Design dimensional warehouse schemas, Python ETL jobs, and real-time executive scoring pipelines.',
        requiredSkills: { 'SQL': 700, 'Python': 650 }, openings: 5, category: 'jobs'
      },
      {
        id: 'opp_13', companyId: 'comp_abc', companyName: 'Vanguard FinTech', companyLogo: 'storage',
        title: 'Enterprise Database Engineer', type: 'Job', stipend: '8.0 LPA', duration: 'Full-Time',
        location: 'Chennai / On-site', postedDate: '4 days ago', deadline: '20 Dec 2026',
        description: 'Tune high-concurrency SQL query execution plans, partitioning schemes, and automated schema migrations.',
        requiredSkills: { 'SQL': 650, 'Git': 650 }, openings: 4, category: 'jobs'
      },
      {
        id: 'opp_14', companyId: 'comp_cyber', companyName: 'NovaCloud Infrastructure', companyLogo: 'architecture',
        title: 'Distributed Systems Architecture Lab', type: 'Workshop', stipend: '₹10,000 Stipend', duration: '2 Weeks',
        location: 'Virtual', postedDate: '2 days ago', deadline: '08 Dec 2026',
        description: 'Hands-on technical fellowship covering Java concurrency primitives, consensus protocols, and service resilience.',
        requiredSkills: { 'Java': 700, 'Git': 650 }, openings: 30, category: 'workshops'
      },
      {
        id: 'opp_15', companyId: 'comp_abc', companyName: 'Apex Labs', companyLogo: 'model_training',
        title: 'AI & Python Pipeline Bootcamp', type: 'Workshop', stipend: 'Certificate + PPO Track', duration: '3 Weeks',
        location: 'Bengaluru / Hybrid', postedDate: '3 days ago', deadline: '15 Dec 2026',
        description: 'Intensive engineering workshop building reproducible Python feature stores and SQL analytical benchmarks.',
        requiredSkills: { 'Python': 650, 'SQL': 600 }, openings: 20, category: 'workshops'
      }
    ],
    applications: [
      {
        id: 'app_101', studentId: 'std_priya', studentName: 'Priya Patel', college: 'Apex Institute of Technology', department: 'CSE',
        opportunityId: 'opp_1', opportunityTitle: 'Java Backend Intern', companyName: 'ABC Tech', companyId: 'comp_abc',
        appliedDate: '2026-11-28', matchScore: 92, status: 'Shortlisted', screeningScore: 18, screeningTotal: 20,
        skillScoresAtApply: { 'Java': 820, 'SQL': 780, 'Spring Boot': 700, 'Git': 800 }
      },
      {
        id: 'app_102', studentId: 'std_arjun', studentName: 'Arjun Reddy', college: 'Apex Institute of Technology', department: 'CSE',
        opportunityId: 'opp_9', opportunityTitle: 'Junior Software Engineer (Java)', companyName: 'ABC Tech', companyId: 'comp_abc',
        appliedDate: '2026-11-30', matchScore: 95, status: 'Selected', screeningScore: 19, screeningTotal: 20,
        skillScoresAtApply: { 'Java': 860, 'SQL': 730, 'Git': 790 }
      },
      {
        id: 'app_103', studentId: 'std_kabir', studentName: 'Kabir Mehta', college: 'Apex Institute of Technology', department: 'IT',
        opportunityId: 'opp_10', opportunityTitle: 'Backend Platform Developer', companyName: 'NovaCloud Infrastructure', companyId: 'comp_cyber',
        appliedDate: '2026-12-01', matchScore: 89, status: 'Shortlisted', screeningScore: 17, screeningTotal: 20,
        skillScoresAtApply: { 'Java': 790, 'Spring Boot': 740, 'SQL': 710, 'Git': 770 }
      },
      {
        id: 'app_104', studentId: 'std_sneha', studentName: 'Sneha Iyer', college: 'Apex Institute of Technology', department: 'IT',
        opportunityId: 'opp_12', opportunityTitle: 'Applied Data & BI Engineer', companyName: 'QuantEdge Analytics', companyId: 'comp_abc',
        appliedDate: '2026-12-02', matchScore: 96, status: 'Selected', screeningScore: 19, screeningTotal: 20,
        skillScoresAtApply: { 'SQL': 840, 'Python': 810 }
      },
      {
        id: 'app_105', studentId: 'std_ishita', studentName: 'Ishita Kapoor', college: 'Apex Institute of Technology', department: 'IT',
        opportunityId: 'opp_11', opportunityTitle: 'UI & React Systems Engineer', companyName: 'CyberDynamics Systems', companyId: 'comp_cyber',
        appliedDate: '2026-12-03', matchScore: 88, status: 'Screening', screeningScore: null, screeningTotal: 20,
        skillScoresAtApply: { 'React': 790, 'Web Development': 760, 'Git': 710 }
      },
      {
        id: 'app_106', studentId: 'std_devansh', studentName: 'Devansh Joshi', college: 'Apex Institute of Technology', department: 'CSE',
        opportunityId: 'opp_9', opportunityTitle: 'Junior Software Engineer (Java)', companyName: 'ABC Tech', companyId: 'comp_abc',
        appliedDate: '2026-12-03', matchScore: 91, status: 'Screening', screeningScore: 17, screeningTotal: 20,
        skillScoresAtApply: { 'Java Development': 770, 'SQL': 680, 'Git': 760 }
      },
      {
        id: 'app_107', studentId: 'std_tanya', studentName: 'Tanya Verma', college: 'Apex Institute of Technology', department: 'AI/ML',
        opportunityId: 'opp_7', opportunityTitle: 'Python Automation & QA Intern', companyName: 'Apex Labs', companyId: 'comp_abc',
        appliedDate: '2026-12-04', matchScore: 89, status: 'Screening', screeningScore: null, screeningTotal: 20,
        skillScoresAtApply: { 'Python Development': 720, 'Git': 690, 'SQL': 660 }
      }
    ],
    companyMessages: [
      {
        id: 'msg_1', candidateId: 'std_priya', candidateName: 'Priya Patel', role: 'Java Backend Intern',
        college: 'Apex Institute of Technology', status: 'Shortlisted',
        messages: [
          { sender: 'candidate', text: 'Hello ABC Tech team, I completed the proctored Java screening assessment with 18/20. Looking forward to discussing the backend architecture internship.', time: '10:30 AM' },
          { sender: 'company', text: 'Hi Priya, we reviewed your verified Java & SQL scores and proctored assessment result (18/20). Your technical panel interview is scheduled for Friday 3:00 PM IST.', time: '11:15 AM' }
        ]
      },
      {
        id: 'msg_2', candidateId: 'std_devansh', candidateName: 'Devansh Joshi', role: 'Junior Software Engineer (Java)',
        college: 'Apex Institute of Technology', status: 'Screening',
        messages: [
          { sender: 'candidate', text: 'Completed the proctored screening with 17/20 and zero integrity strikes. Verified PDF resume is now unlocked for engineering review.', time: 'Yesterday' }
        ]
      },
      {
        id: 'msg_3', candidateId: 'std_arjun', candidateName: 'Arjun Reddy', role: 'Junior Software Engineer (Java)',
        college: 'Apex Institute of Technology', status: 'Selected',
        messages: [
          { sender: 'company', text: 'Congratulations Arjun! Your formal Full-Time Offer Letter (7.5 LPA) has been released in SkillBridge.', time: '2 days ago' },
          { sender: 'candidate', text: 'Thank you ABC Tech team! Reviewed the offer credentials and excited to join.', time: '2 days ago' }
        ]
      }
    ],
    verificationRequests: [
      {
        id: 'svr_seed_1',
        name: 'Nikhil Verma',
        rollNumber: '23CS104',
        email: 'nikhil.verma@apexuniv.edu',
        branch: 'CSE',
        college: 'Apex Institute of Technology',
        collegeEmail: 'institute@gmail.com',
        institutionId: 'inst_apex',
        status: 'PENDING',
        verificationCode: null,
        emailDispatched: false,
        emailPreview: null,
        requestedAt: '2026-12-07 10:15 AM',
        reviewedAt: null
      },
      {
        id: 'svr_seed_2',
        name: 'Riya Deshmukh',
        rollNumber: '23AI029',
        email: 'riya.deshmukh@apexuniv.edu',
        branch: 'AI/ML',
        college: 'Apex Institute of Technology',
        collegeEmail: 'institute@gmail.com',
        institutionId: 'inst_apex',
        status: 'PENDING',
        verificationCode: null,
        emailDispatched: false,
        emailPreview: null,
        requestedAt: '2026-12-08 09:40 AM',
        reviewedAt: null
      }
    ],
    connections: [
      {
        id: 'conn_apex_abc',
        companyId: 'comp_abc',
        institutionId: 'inst_apex',
        initiatedBy: 'COMPANY',
        status: 'CONNECTED',
        partnershipType: 'Campus Hiring Partner',
        note: 'Verified priority pipeline for Java, Spring Boot, and SQL cohorts from Apex Institute.',
        requestedAt: '2026-11-28 11:00 AM',
        respondedAt: '2026-11-29 03:20 PM'
      },
      {
        id: 'conn_apex_cyber',
        companyId: 'comp_cyber',
        institutionId: 'inst_apex',
        initiatedBy: 'COMPANY',
        status: 'PENDING',
        partnershipType: 'Internship & Fellowship Pipeline',
        note: 'Inviting Apex Institute placement cell to partner on our 2026 Security & Full-Stack track.',
        requestedAt: '2026-12-09 09:15 AM',
        respondedAt: null
      }
    ]
  };

  class Store {
    constructor() {
      this.listeners = [];
      this._initialized = false;
      this.init();
    }

    init() {
      let stateToSave = null;
      try {
        const existing = localStorage.getItem(STORAGE_KEY);
        if (!existing) {
          stateToSave = JSON.parse(JSON.stringify(defaultState));
        } else {
          const parsed = JSON.parse(existing);
          if (parsed && typeof parsed === 'object') {
            stateToSave = Object.assign({}, defaultState, parsed);
            const currentOpps = Array.isArray(stateToSave.opportunities) ? stateToSave.opportunities : [];
            const existingOppIds = new Set(currentOpps.map(o => o.id));
            defaultState.opportunities.forEach(defOpp => {
              if (!existingOppIds.has(defOpp.id)) {
                currentOpps.push(JSON.parse(JSON.stringify(defOpp)));
              }
            });
            stateToSave.opportunities = currentOpps;

            let cohortUpgraded = false;
            if (!parsed._sbCohortSeedV2) {
              const currentStudents = Array.isArray(stateToSave.students) ? stateToSave.students : [];
              const existingStdIds = new Set(currentStudents.map(s => s.id));
              defaultState.students.forEach(defStd => {
                if (!existingStdIds.has(defStd.id)) {
                  currentStudents.push(JSON.parse(JSON.stringify(defStd)));
                }
              });
              stateToSave.students = currentStudents;

              const currentApps = Array.isArray(stateToSave.applications) ? stateToSave.applications : [];
              const existingAppIds = new Set(currentApps.map(a => a.id));
              defaultState.applications.forEach(defApp => {
                if (!existingAppIds.has(defApp.id)) {
                  currentApps.push(JSON.parse(JSON.stringify(defApp)));
                }
              });
              stateToSave.applications = currentApps;
              stateToSave._sbCohortSeedV2 = true;
              cohortUpgraded = true;
            }

            if (!parsed._sbCompanyPipelineV1) {
              const currentApps = Array.isArray(stateToSave.applications) ? stateToSave.applications : [];
              const existingAppIds = new Set(currentApps.map(a => a.id));
              defaultState.applications.forEach(defApp => {
                if (!existingAppIds.has(defApp.id)) {
                  currentApps.push(JSON.parse(JSON.stringify(defApp)));
                }
              });
              stateToSave.applications = currentApps;

              if (!Array.isArray(stateToSave.companyMessages)) {
                stateToSave.companyMessages = JSON.parse(JSON.stringify(defaultState.companyMessages));
              }
              stateToSave.companies = (stateToSave.companies || []).map(c => {
                const defComp = defaultState.companies.find(d => d.id === c.id);
                return defComp ? Object.assign({}, defComp, c) : c;
              });
              stateToSave._sbCompanyPipelineV1 = true;
              cohortUpgraded = true;
            }

            if (!parsed._sbVerificationV1) {
              if (!Array.isArray(stateToSave.verificationRequests)) {
                stateToSave.verificationRequests = JSON.parse(JSON.stringify(defaultState.verificationRequests));
              }
              stateToSave._sbVerificationV1 = true;
              cohortUpgraded = true;
            }

            if (!parsed._sbConnectionsV1) {
              if (!Array.isArray(stateToSave.connections)) {
                stateToSave.connections = JSON.parse(JSON.stringify(defaultState.connections));
              }
              stateToSave._sbConnectionsV1 = true;
              cohortUpgraded = true;
            }

            if (Array.isArray(stateToSave.students) && (!parsed._sbSpringMatch600 || !parsed._sbTestJavaBackend700 || !parsed._sbPlatformSchemaV3 || cohortUpgraded)) {
              stateToSave.students = stateToSave.students.map(std => {
                if (std.skills) {
                  for (const k in std.skills) {
                    if (std.skills[k] <= 100 && k !== 'violations') {
                      std.skills[k] = std.skills[k] * 10;
                    }
                  }
                  if (!parsed._sbSpringMatch600 && std.id === 'std_rahul' && (std.skills['Spring Boot'] || 0) < 600) {
                    std.skills['Spring Boot'] = 600;
                  }
                  if (std.skills['Java'] !== undefined && std.skills['Java Development'] === undefined) {
                    std.skills['Java Development'] = std.skills['Java'];
                    delete std.skills['Java'];
                  }
                  if (std.skills['Python'] !== undefined && std.skills['Python Development'] === undefined) {
                    std.skills['Python Development'] = std.skills['Python'];
                    delete std.skills['Python'];
                  }
                  if (!parsed._sbTestJavaBackend700 && std.id === 'std_rahul') {
                    std.skills['Java Development'] = Math.max(std.skills['Java Development'] || 0, 700);
                    std.skills['SQL'] = Math.max(std.skills['SQL'] || 0, 500);
                    std.skills['Spring Boot'] = Math.max(std.skills['Spring Boot'] || 0, 600);
                    std.skills['Git'] = Math.max(std.skills['Git'] || 0, 500);
                  }
                  const metrics = generatePlatformMetrics(std.github, std.githubRepo, std.leetcode, std.hackerrank, std.connectedPlatforms);
                  std.platformActivities = metrics;
                  std.skills['Platform Activities'] = metrics.totalScore;
                }
                return std;
              });
              stateToSave._sbSpringMatch600 = true;
              stateToSave._sbTestJavaBackend700 = true;
              stateToSave._sbPlatformSchemaV3 = true;
              try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave)); } catch(e) {}
            } else {
              stateToSave = null; // Already migrated — skip redundant synchronous localStorage write!
            }
          }
        }
      } catch (e) {
        console.warn('SkillBridge state corrupted, resetting to defaults:', e);
        stateToSave = JSON.parse(JSON.stringify(defaultState));
      }

      if (stateToSave) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave)); } catch(e) {}
      }
      this._initialized = true;
    }

    getState() {
      try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : JSON.parse(JSON.stringify(defaultState));
      } catch(e) {
        return JSON.parse(JSON.stringify(defaultState));
      }
    }

    saveState(state) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        if (this._initialized) this.notifyListeners(state);
      } catch(e) {
        console.error('Error saving SkillBridge state:', e);
      }
    }

    subscribe(listener) {
      this.listeners.push(listener);
      return () => { this.listeners = this.listeners.filter(l => l !== listener); };
    }

    notifyListeners(state) {
      this.listeners.forEach(fn => { try { fn(state); } catch(e) {} });
      window.dispatchEvent(new CustomEvent('skillbridge-state-change', { detail: state }));
    }

    login(email, passwordOrRole, role) {
      let roleToUse = role;
      const isRoleOnlySwitch = !role && (passwordOrRole === 'student' || passwordOrRole === 'company' || passwordOrRole === 'institute');
      if (isRoleOnlySwitch) {
        roleToUse = passwordOrRole;
      }
      const suppliedPassword = (!isRoleOnlySwitch && passwordOrRole !== undefined && passwordOrRole !== null)
        ? String(passwordOrRole)
        : null;

      const state = this.getState();
      let account = null;
      let resolvedRole = roleToUse;
      const emailLower = (email || '').toLowerCase().trim();

      const buildSessionUser = (rec, r) => {
        if (r === 'student') {
          return {
            id: rec.id, name: rec.name, email: rec.email, role: 'student',
            college: rec.college, avatar: rec.avatar || defaultState.students[0].avatar
          };
        }
        if (r === 'company') {
          return {
            id: rec.id, name: rec.name, email: rec.email, role: 'company',
            industry: rec.industry, avatar: rec.avatar || defaultState.companies[0].avatar
          };
        }
        return {
          id: rec.id, name: rec.name, email: rec.email, role: 'institute',
          location: rec.location, avatar: rec.avatar || defaultState.institutions[0].avatar
        };
      };

      if (roleToUse === 'student') {
        account = (state.students || []).find(s => (s.email || '').toLowerCase() === emailLower) || null;
      } else if (roleToUse === 'company') {
        account = (state.companies || []).find(c => (c.email || '').toLowerCase() === emailLower) || null;
      } else if (roleToUse === 'institute') {
        account = (state.institutions || []).find(i => (i.email || '').toLowerCase() === emailLower) || null;
      } else {
        // Auto-detect only when no explicit role was requested
        const std = (state.students || []).find(s => (s.email || '').toLowerCase() === emailLower);
        if (std) { account = std; resolvedRole = 'student'; }
        else {
          const comp = (state.companies || []).find(c => (c.email || '').toLowerCase() === emailLower);
          if (comp) { account = comp; resolvedRole = 'company'; }
          else {
            const inst = (state.institutions || []).find(i => (i.email || '').toLowerCase() === emailLower);
            if (inst) { account = inst; resolvedRole = 'institute'; }
          }
        }
      }

      if (!account) {
        const label = roleToUse ? `${roleToUse} ` : '';
        return { success: false, message: `No ${label}account found with this email.` };
      }

      if (suppliedPassword !== null) {
        const expectedPassword = account.password !== undefined && account.password !== null ? String(account.password) : '123';
        if (suppliedPassword !== expectedPassword) {
          return { success: false, message: 'Incorrect password for this account.' };
        }
      }

      const user = buildSessionUser(account, resolvedRole);
      state.currentUser = user;
      this.saveState(state);
      return { success: true, user };
    }

    getInstitutions() {
      const state = this.getState();
      return Array.isArray(state.institutions) ? state.institutions : [];
    }

    registerInstitute(data) {
      const state = this.getState();
      const email = (data.email || '').trim().toLowerCase();
      const name = (data.name || '').trim();
      const password = data.password || '';
      if (!name || !email || !password) {
        return { success: false, message: 'Institute name, email, and password are required.' };
      }
      if ((state.institutions || []).some(i => (i.email || '').toLowerCase() === email)) {
        return { success: false, message: 'An institute account with this email already exists.' };
      }
      const newInst = {
        id: 'inst_' + Date.now(),
        name,
        email,
        password,
        location: (data.location || 'India').trim(),
        website: (data.website || '').trim(),
        totalStudents: 0,
        activePlacementRate: '0%',
        avatar: defaultState.institutions[0].avatar
      };
      if (!Array.isArray(state.institutions)) state.institutions = [];
      state.institutions.push(newInst);
      const user = {
        id: newInst.id,
        name: newInst.name,
        email: newInst.email,
        role: 'institute',
        location: newInst.location,
        avatar: newInst.avatar
      };
      state.currentUser = user;
      this.saveState(state);
      return { success: true, user, institution: newInst };
    }

    registerCompany(data) {
      const state = this.getState();
      const email = (data.email || '').trim().toLowerCase();
      const name = (data.name || '').trim();
      const password = data.password || '';
      if (!name || !email || !password) {
        return { success: false, message: 'Company name, work email, and password are required.' };
      }
      if ((state.companies || []).some(c => (c.email || '').toLowerCase() === email)) {
        return { success: false, message: 'A company account with this work email already exists.' };
      }
      const newComp = {
        id: 'comp_' + Date.now(),
        name,
        email,
        password,
        industry: (data.industry || 'Technology').trim(),
        location: (data.location || 'Remote').trim(),
        website: (data.website || '').trim(),
        description: (data.description || 'Hiring verified engineering talent through SkillBridge.').trim(),
        avatar: defaultState.companies[0].avatar,
        assessmentConfig: {
          maxWarnings: 5,
          penaltyPerWarning: 50,
          examDurationMin: 20,
          dwellMinSec: 10,
          passingThreshold: 15,
          webcamProctoring: true,
          clipboardLock: true
        },
        atsSettings: {
          webhookActive: false,
          webhookUrl: '',
          atsProvider: 'Greenhouse',
          autoShortlistScore: 17,
          requireResumeUnlock: true
        }
      };
      if (!Array.isArray(state.companies)) state.companies = [];
      state.companies.push(newComp);
      const user = {
        id: newComp.id,
        name: newComp.name,
        email: newComp.email,
        role: 'company',
        industry: newComp.industry,
        avatar: newComp.avatar
      };
      state.currentUser = user;
      this.saveState(state);
      return { success: true, user, company: newComp };
    }

    findInstitutionByEmail(collegeEmail) {
      const cleanEmail = (collegeEmail || '').trim().toLowerCase();
      if (!cleanEmail) return { matched: false, institution: null };
      const institutions = this.getInstitutions();
      const exact = institutions.find(i => (i.email || '').trim().toLowerCase() === cleanEmail);
      if (exact) return { matched: true, institution: exact, matchType: 'exact' };

      const atIdx = cleanEmail.indexOf('@');
      const publicDomains = new Set([
        'gmail.com', 'googlemail.com', 'yahoo.com', 'outlook.com',
        'hotmail.com', 'icloud.com', 'live.com', 'proton.me', 'protonmail.com'
      ]);
      if (atIdx > 0 && atIdx < cleanEmail.length - 1) {
        const domain = cleanEmail.slice(atIdx + 1).trim();
        if (domain && !publicDomains.has(domain)) {
          const byDomain = institutions.find(i => {
            const instEmail = (i.email || '').trim().toLowerCase();
            const instAt = instEmail.indexOf('@');
            if (instAt > 0 && instEmail.slice(instAt + 1) === domain) return true;
            if (i.website) {
              try {
                const rawSite = /^https?:\/\//i.test(i.website.trim()) ? i.website.trim() : 'https://' + i.website.trim();
                const host = new URL(rawSite).hostname.replace(/^www\./i, '').toLowerCase();
                if (host === domain) return true;
              } catch (e) {}
            }
            return false;
          });
          if (byDomain) return { matched: true, institution: byDomain, matchType: 'domain' };
        }
      }
      return { matched: false, institution: null };
    }

    requestStudentVerification(data) {
      const state = this.getState();
      const name = (data.name || '').trim();
      const rollNumber = (data.rollNumber || '').trim();
      const email = (data.email || '').trim().toLowerCase();
      const branch = (data.branch || '').trim();
      const collegeEmail = (data.collegeEmail || '').trim().toLowerCase();
      const college = (data.college || '').trim();

      if (!name || !rollNumber || !email || !branch || (!collegeEmail && !college)) {
        return { success: false, message: 'Full name, roll number, email, branch, and College Email are required.' };
      }
      if ((state.students || []).some(s => (s.email || '').toLowerCase() === email)) {
        return { success: false, message: 'A student account with this email is already registered.' };
      }

      if (!Array.isArray(state.verificationRequests)) state.verificationRequests = [];
      let matchedInst = null;
      if (collegeEmail) {
        matchedInst = this.findInstitutionByEmail(collegeEmail).institution;
        if (!matchedInst) {
          return { success: false, message: `No registered college found for College Email: ${collegeEmail}` };
        }
      } else {
        matchedInst = (state.institutions || []).find(
          i => (i.name || '').trim().toLowerCase() === college.toLowerCase()
        ) || null;
      }

      const resolvedCollege = matchedInst ? matchedInst.name : college;
      const resolvedCollegeEmail = matchedInst ? (matchedInst.email || collegeEmail) : collegeEmail;
      const existingPending = state.verificationRequests.find(
        r => (r.email || '').toLowerCase() === email &&
             (r.rollNumber || '').toLowerCase() === rollNumber.toLowerCase() &&
             r.status === 'PENDING'
      );

      const nowStr = new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      let record;
      if (existingPending) {
        existingPending.name = name;
        existingPending.branch = branch;
        existingPending.college = resolvedCollege;
        existingPending.collegeEmail = resolvedCollegeEmail;
        existingPending.institutionId = matchedInst ? matchedInst.id : null;
        existingPending.requestedAt = nowStr;
        record = existingPending;
      } else {
        record = {
          id: 'svr_' + Date.now(),
          name,
          rollNumber,
          email,
          branch,
          college: resolvedCollege,
          collegeEmail: resolvedCollegeEmail,
          institutionId: matchedInst ? matchedInst.id : null,
          status: 'PENDING',
          verificationCode: null,
          emailDispatched: false,
          emailPreview: null,
          requestedAt: nowStr,
          reviewedAt: null
        };
        state.verificationRequests.unshift(record);
      }

      this.saveState(state);
      return { success: true, request: record, institutionMatched: Boolean(matchedInst) };
    }

    getStudentVerificationStatus(email, rollNumber) {
      const state = this.getState();
      const cleanEmail = (email || '').trim().toLowerCase();
      const cleanRoll = (rollNumber || '').trim().toLowerCase();
      const list = Array.isArray(state.verificationRequests) ? state.verificationRequests : [];
      const match = list.find(r =>
        (r.email || '').toLowerCase() === cleanEmail &&
        (!cleanRoll || (r.rollNumber || '').toLowerCase() === cleanRoll)
      );
      if (!match) return { found: false };
      return {
        found: true,
        status: match.status,
        college: match.college,
        emailDispatched: Boolean(match.emailDispatched)
      };
    }

    getInstitutionVerificationRequests(collegeName) {
      const state = this.getState();
      const currInst = this.getCurrentInstitute();
      const targetName = (collegeName || (currInst && currInst.name) || 'Apex Institute of Technology').trim().toLowerCase();
      const targetId = currInst ? currInst.id : null;
      const targetEmail = currInst && currInst.email ? currInst.email.trim().toLowerCase() : null;
      return (state.verificationRequests || []).filter(r =>
        (targetId && r.institutionId === targetId) ||
        (targetEmail && (r.collegeEmail || '').trim().toLowerCase() === targetEmail) ||
        (r.college || '').trim().toLowerCase() === targetName
      );
    }

    approveStudentVerification(requestId) {
      const state = this.getState();
      const currInst = this.getCurrentInstitute();
      const list = Array.isArray(state.verificationRequests) ? state.verificationRequests : [];
      const idx = list.findIndex(r => r.id === requestId);
      if (idx === -1) return { success: false, message: 'Verification request not found.' };
      const req = list[idx];
      if (req.status === 'CONSUMED') {
        return { success: false, message: 'This verification code was already used to activate an account.' };
      }

      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let suffix = '';
      for (let i = 0; i < 6; i++) {
        suffix += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      const code = 'SBV-' + suffix;
      const instName = (currInst && currInst.name) || req.college;
      const emailPreview =
        `To: ${req.email}\n` +
        `Subject: SkillBridge Institute Verification Approved — Code ${code}\n\n` +
        `Hello ${req.name},\n\n` +
        `${instName} has verified your enrollment (Roll No: ${req.rollNumber}, Branch: ${req.branch}).\n` +
        `Enter this confirmation code during SkillBridge Student Sign Up:\n\n` +
        `    ${code}\n\n` +
        `Regards,\n${instName} Placement Cell`;

      req.status = 'APPROVED';
      req.verificationCode = code;
      req.emailDispatched = true;
      req.emailPreview = emailPreview;
      req.institutionId = currInst ? currInst.id : req.institutionId;
      req.college = instName;
      if (currInst && currInst.email) req.collegeEmail = currInst.email;
      req.reviewedAt = new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

      this.saveState(state);
      return { success: true, request: req };
    }

    rejectStudentVerification(requestId) {
      const state = this.getState();
      const list = Array.isArray(state.verificationRequests) ? state.verificationRequests : [];
      const idx = list.findIndex(r => r.id === requestId);
      if (idx === -1) return { success: false, message: 'Verification request not found.' };
      list[idx].status = 'REJECTED';
      list[idx].verificationCode = null;
      list[idx].emailDispatched = false;
      list[idx].reviewedAt = new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      this.saveState(state);
      return { success: true, request: list[idx] };
    }

    registerStudentWithVerification(data) {
      const state = this.getState();
      const name = (data.name || '').trim();
      const rollNumber = (data.rollNumber || '').trim();
      const email = (data.email || '').trim().toLowerCase();
      const branch = (data.branch || '').trim();
      const collegeEmail = (data.collegeEmail || '').trim().toLowerCase();
      const college = (data.college || '').trim();
      const password = data.password || '';
      const code = (data.verificationCode || '').trim().toUpperCase();

      if (!name || !rollNumber || !email || !branch || (!collegeEmail && !college) || !password || !code) {
        return { success: false, message: 'All fields including College Email and the institute confirmation code are required.' };
      }
      if ((state.students || []).some(s => (s.email || '').toLowerCase() === email)) {
        return { success: false, message: 'A student account with this email already exists.' };
      }

      const requests = Array.isArray(state.verificationRequests) ? state.verificationRequests : [];
      const req = requests.find(r =>
        (r.email || '').toLowerCase() === email &&
        (r.rollNumber || '').toLowerCase() === rollNumber.toLowerCase()
      );
      if (!req) {
        return { success: false, message: 'No institute verification request found for this email and roll number.' };
      }
      if (req.status === 'PENDING') {
        return { success: false, message: `Your institute (${req.college}) has not verified your request yet.` };
      }
      if (req.status === 'REJECTED') {
        return { success: false, message: `Your verification request was declined by ${req.college}.` };
      }
      if (req.status === 'CONSUMED') {
        return { success: false, message: 'This confirmation code has already been used.' };
      }
      if (collegeEmail) {
        const matched = this.findInstitutionByEmail(collegeEmail).institution;
        if (!matched) {
          return { success: false, message: `No registered college found for College Email: ${collegeEmail}` };
        }
        const idMatches = req.institutionId && req.institutionId === matched.id;
        const emailMatches = req.collegeEmail && req.collegeEmail.toLowerCase() === (matched.email || '').toLowerCase();
        const nameMatches = (req.college || '').trim().toLowerCase() === (matched.name || '').trim().toLowerCase();
        if (!idMatches && !emailMatches && !nameMatches) {
          return { success: false, message: `College Email must match the verified college (${req.college}).` };
        }
      } else if ((req.college || '').trim().toLowerCase() !== college.toLowerCase()) {
        return { success: false, message: `College name must match the verified request (${req.college}).` };
      }
      if ((req.verificationCode || '').toUpperCase() !== code) {
        return { success: false, message: 'Invalid confirmation code. Check the confirmation email from your institute.' };
      }

      req.status = 'CONSUMED';
      const handle = email.split('@')[0].replace(/[^a-z0-9_-]/gi, '') || 'student';
      const platMetrics = generatePlatformMetrics(handle, 'portfolio-app', handle, handle);
      const newStudent = {
        id: 'std_' + Date.now(),
        name,
        rollNumber,
        email,
        password,
        college: req.college,
        department: branch,
        year: (data.year || '3rd Year').trim(),
        cgpa: '8.0',
        phone: '',
        bio: `${branch} student at ${req.college} (Roll No: ${rollNumber}).`,
        resume: null,
        github: `https://github.com/${handle}`,
        githubRepo: '',
        leetcode: `https://leetcode.com/u/${handle}`,
        hackerrank: `https://hackerrank.com/profile/${handle}`,
        linkedin: '',
        skills: { 'Platform Activities': platMetrics.totalScore },
        platformActivities: platMetrics,
        certificates: [],
        violations: 0,
        violationLogs: [],
        banStatus: null,
        avatar: defaultState.students[0].avatar
      };

      if (!Array.isArray(state.students)) state.students = [];
      state.students.push(newStudent);

      const user = {
        id: newStudent.id,
        name: newStudent.name,
        email: newStudent.email,
        role: 'student',
        college: newStudent.college,
        avatar: newStudent.avatar
      };
      state.currentUser = user;
      this.saveState(state);
      return { success: true, user, student: newStudent };
    }

    setCurrentRole(role, specificId) {
      const state = this.getState();
      let user = null;

      if (role === 'student') {
        const std = (specificId ? state.students.find(s => s.id === specificId) : null) || state.students[0];
        if (std) {
          user = {
            id: std.id, name: std.name, email: std.email, role: 'student',
            college: std.college, avatar: std.avatar || defaultState.students[0].avatar
          };
        }
      } else if (role === 'company') {
        const comp = (specificId ? state.companies.find(c => c.id === specificId) : null) || state.companies[0];
        if (comp) {
          user = {
            id: comp.id, name: comp.name, email: comp.email, role: 'company',
            industry: comp.industry, avatar: comp.avatar || defaultState.companies[0].avatar
          };
        }
      } else if (role === 'institute') {
        const inst = (specificId ? state.institutions.find(i => i.id === specificId) : null) || state.institutions[0];
        if (inst) {
          user = {
            id: inst.id, name: inst.name, email: inst.email, role: 'institute',
            location: inst.location, avatar: inst.avatar || defaultState.institutions[0].avatar
          };
        }
      }



      if (user) {
        state.currentUser = user;
        this.saveState(state);
        return user;
      }
      return null;
    }

    logout() {
      const state = this.getState();
      state.currentUser = null;
      this.saveState(state);
    }

    getCurrentUser() {
      return this.getState().currentUser || null;
    }

    getCurrentStudent() {
      const state = this.getState();
      const user = state.currentUser;
      if (!user || user.role !== 'student') return state.students[0];
      return state.students.find(s => s.id === user.id) || state.students[0];
    }

    getCurrentCompany() {
      const state = this.getState();
      const user = state.currentUser;
      if (!user || user.role !== 'company') return state.companies[0];
      return state.companies.find(c => c.id === user.id) || state.companies[0];
    }

    getCurrentInstitute() {
      const state = this.getState();
      const user = state.currentUser;
      if (!user || user.role !== 'institute') return state.institutions[0];
      return state.institutions.find(i => i.id === user.id) || state.institutions[0];
    }

    updateStudentProfile(profileData) {
      const state = this.getState();
      const currentStd = this.getCurrentStudent();
      const index = state.students.findIndex(s => s.id === currentStd.id);
      if (index !== -1) {
        state.students[index] = Object.assign({}, state.students[index], profileData);
        if (state.currentUser && state.currentUser.id === currentStd.id) {
          state.currentUser.name = state.students[index].name;
          state.currentUser.college = state.students[index].college;
        }
        this.saveState(state);
        return true;
      }
      return false;
    }

    updateCompanyProfile(profileData) {
      const state = this.getState();
      const currentComp = this.getCurrentCompany();
      const index = state.companies.findIndex(c => c.id === currentComp.id);
      if (index !== -1) {
        state.companies[index] = Object.assign({}, state.companies[index], profileData);
        if (state.currentUser && state.currentUser.id === currentComp.id) {
          state.currentUser.name = state.companies[index].name;
          state.currentUser.industry = state.companies[index].industry;
        }
        this.saveState(state);
        return true;
      }
      return false;
    }

    updateInstituteProfile(profileData) {
      const state = this.getState();
      const currentInst = this.getCurrentInstitute();
      const index = state.institutions.findIndex(i => i.id === currentInst.id);
      if (index !== -1) {
        state.institutions[index] = Object.assign({}, state.institutions[index], profileData);
        if (state.currentUser && state.currentUser.id === currentInst.id) {
          state.currentUser.name = state.institutions[index].name;
          state.currentUser.location = state.institutions[index].location;
        }
        this.saveState(state);
        return true;
      }
      return false;
    }

    updateSkillScore(skillName, newScore) {
      if (!skillName) return false;
      if (skillName === 'Platform Activities' || skillName.toLowerCase().includes('platform activit')) {
        console.warn('SkillBridge: "Platform Activities" is calibrated via verified platform activity sync.');
        return false;
      }
      const state = this.getState();
      const currentStd = this.getCurrentStudent();
      const student = state.students.find(s => s.id === currentStd.id);
      if (student) {
        if (!student.skills) student.skills = {};
        const parsedScore = parseInt(newScore, 10);
        student.skills[skillName] = Math.max(0, isNaN(parsedScore) ? 0 : parsedScore);
        if (skillName.endsWith(' Development')) {
          delete student.skills[skillName.replace(' Development', '')];
        } else if (student.skills[skillName + ' Development'] !== undefined) {
          delete student.skills[skillName + ' Development'];
        }
        this.saveState(state);
        return true;
      }
      return false;
    }

    addSkillScore(skillName, delta) {
      if (!skillName) return false;
      const parsedDelta = parseInt(delta, 10);
      if (isNaN(parsedDelta)) return false;
      const currentStd = this.getCurrentStudent();
      const currentScore = (currentStd && currentStd.skills && typeof currentStd.skills[skillName] === 'number')
        ? currentStd.skills[skillName]
        : 0;
      return this.updateSkillScore(skillName, Math.max(0, currentScore + parsedDelta));
    }

    syncPlatformActivities(platforms) {
      const state = this.getState();
      const currentStd = this.getCurrentStudent();
      const index = state.students.findIndex(s => s.id === currentStd.id);
      if (index === -1) return { success: false, message: 'Student profile not found' };

      const student = state.students[index];
      let gh = (platforms.github !== undefined ? platforms.github : (student.github || 'https://github.com/rahul-sharma')).toString().trim();
      if (!gh) {
        return { success: false, message: 'GitHub profile link is required.' };
      }
      if (!gh.startsWith('http://') && !gh.startsWith('https://')) {
        gh = `https://github.com/${gh.replace(/^@/, '')}`;
      }

      let repo = platforms.githubRepo !== undefined ? platforms.githubRepo.toString().trim() : student.githubRepo;

      let connectedList = null;
      let lc = student.leetcode || 'https://leetcode.com/u/rahul_sharma';
      let hr = student.hackerrank || 'https://hackerrank.com/profile/rahul_sharma';

      if (Array.isArray(platforms.platforms)) {
        connectedList = platforms.platforms
          .map(p => ({
            id: p.id || ('plat_' + hashString((p.name || '') + (p.url || ''))),
            name: (p.name || '').toString().trim(),
            url: (p.url || '').toString().trim()
          }))
          .filter(p => p.name && p.url)
          .map(p => ({
            id: p.id,
            name: p.name,
            url: (!p.url.startsWith('http://') && !p.url.startsWith('https://')) ? `https://${p.url}` : p.url
          }));

        const lcEntry = connectedList.find(p => p.name.toLowerCase() === 'leetcode');
        const hrEntry = connectedList.find(p => p.name.toLowerCase() === 'hackerrank');
        if (lcEntry) lc = lcEntry.url;
        if (hrEntry) hr = hrEntry.url;
        student.connectedPlatforms = connectedList;
      } else {
        lc = (platforms.leetcode !== undefined ? platforms.leetcode : lc).toString().trim();
        hr = (platforms.hackerrank !== undefined ? platforms.hackerrank : hr).toString().trim();
        if (lc && !lc.startsWith('http://') && !lc.startsWith('https://')) {
          lc = `https://leetcode.com/u/${lc.replace(/^@/, '')}`;
        }
        if (hr && !hr.startsWith('http://') && !hr.startsWith('https://')) {
          hr = `https://hackerrank.com/profile/${hr.replace(/^@/, '')}`;
        }
        if (Array.isArray(student.connectedPlatforms)) {
          connectedList = student.connectedPlatforms;
        }
      }

      const metrics = generatePlatformMetrics(gh, repo, lc, hr, connectedList);

      student.github = gh;
      student.githubRepo = repo;
      student.leetcode = lc;
      student.hackerrank = hr;
      student.platformActivities = metrics;
      if (!student.skills) student.skills = {};
      student.skills['Platform Activities'] = metrics.totalScore;

      this.saveState(state);
      return { success: true, metrics, totalScore: metrics.totalScore };
    }

    addCertificate(certData) {
      const state = this.getState();
      const currentStd = this.getCurrentStudent();
      const student = state.students.find(s => s.id === currentStd.id);
      if (student) {
        if (!student.certificates) student.certificates = [];
        const newCert = {
          id: 'cert_' + Date.now(),
          name: certData.name || 'Professional Certification',
          issuer: certData.issuer || 'Industry Partner',
          date: certData.date || new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          credentialId: certData.credentialId || 'ID-' + Math.floor(100000 + Math.random() * 900000),
          url: certData.url || '#',
          fileName: certData.fileName || null,
          previewUrl: certData.previewUrl || null
        };
        student.certificates.unshift(newCert);
        this.saveState(state);
        return { success: true, certificate: newCert };
      }
      return { success: false, message: 'Student not found' };
    }

    deleteCertificate(certId) {
      const state = this.getState();
      const currentStd = this.getCurrentStudent();
      const student = state.students.find(s => s.id === currentStd.id);
      if (student && student.certificates) {
        student.certificates = student.certificates.filter(c => c.id !== certId);
        this.saveState(state);
        return true;
      }
      return false;
    }

    recordAssessmentCheat(reason, domain) {
      reason = reason || 'Exceeded 5 window/tab switch warnings during assessment';
      const state = this.getState();
      const currentStd = this.getCurrentStudent();
      const student = state.students.find(s => s.id === currentStd.id);
      if (student) {
        student.violations = (student.violations || 0) + 1;
        if (!Array.isArray(student.violationLogs)) student.violationLogs = [];
        student.violationLogs.unshift({
          timestamp: new Date().toLocaleString(),
          reason,
          domain: domain || 'Assessment',
          countAtEvent: student.violations
        });

        const isBanned = student.violations >= 10;
        student.isBanned = isBanned;
        student.banStatus = isBanned ? 'Account Banned — Contact your Institute to unban' : null;

        this.saveState(state);
        return {
          violations: student.violations,
          isBanned,
          banStatus: student.banStatus,
          logs: student.violationLogs
        };
      }
      return { violations: 0, isBanned: false, banStatus: null, logs: [] };
    }

    logCheatingViolation(reason, domain) {
      return this.recordAssessmentCheat(reason, domain);
    }

    unbanStudent(studentId) {
      const state = this.getState();
      const student = state.students.find(s => s.id === studentId);
      if (!student) return { success: false, message: 'Student not found' };

      student.violations = 0;
      student.isBanned = false;
      student.banStatus = null;
      if (!Array.isArray(student.violationLogs)) student.violationLogs = [];
      student.violationLogs.unshift({
        timestamp: new Date().toLocaleString(),
        reason: 'Account unbanned & restriction points cleared by Institute',
        domain: 'Institute Admin',
        countAtEvent: 0
      });

      this.saveState(state);
      return { success: true, student };
    }

    isDemoStudent(student) {
      const target = student || this.getCurrentStudent();
      if (!target) return false;
      const email = (target.email || '').toLowerCase().trim();
      return Boolean(target.isDemo === true || target.id === 'std_rahul' || email === 'student@gmail.com');
    }

    resetDemoCheats() {
      const state = this.getState();
      const currentStd = this.getCurrentStudent();
      if (!this.isDemoStudent(currentStd)) {
        return { success: false, message: 'Cheat restriction reset is only permitted on the Demo Student Account.' };
      }
      const student = state.students.find(s => s.id === currentStd.id);
      if (!student) return { success: false, message: 'Student not found' };

      student.violations = 0;
      student.isBanned = false;
      student.banStatus = null;
      if (!Array.isArray(student.violationLogs)) student.violationLogs = [];
      student.violationLogs.unshift({
        timestamp: new Date().toLocaleString(),
        reason: 'Demo account cheat restriction counter reset to 0',
        domain: 'Demo Account Reset',
        countAtEvent: 0
      });

      this.saveState(state);
      return { success: true, student };
    }

    getViolationStatus(studentId) {
      const state = this.getState();
      const student = studentId
        ? state.students.find(s => s.id === studentId)
        : this.getCurrentStudent();
      const violations = (student && student.violations) || 0;
      const isBanned = Boolean(student && (student.isBanned || violations >= 10));
      return {
        violations,
        threshold: 10,
        isBanned,
        isDemo: this.isDemoStudent(student),
        banStatus: isBanned ? (student.banStatus || 'Account Banned — Contact your Institute to unban') : null,
        logs: (student && student.violationLogs) || []
      };
    }

    isCurrentStudentBanned() {
      return this.getViolationStatus();
    }

    getSeenAssessmentItems(domain, studentId) {
      const state = this.getState();
      const targetId = studentId || (this.getCurrentStudent() || {}).id;
      const student = state.students.find(s => s.id === targetId);
      if (!student || !domain) return { mcqs: [], coding: [], attempts: 0 };
      const map = student.seenAssessmentItems || {};
      const entry = map[domain] || {};
      return {
        mcqs: Array.isArray(entry.mcqs) ? entry.mcqs.slice() : [],
        coding: Array.isArray(entry.coding) ? entry.coding.slice() : [],
        attempts: entry.attempts || 0
      };
    }

    markAssessmentItemsSeen(domain, mcqIds, codingIds, studentId) {
      if (!domain) return false;
      const state = this.getState();
      const targetId = studentId || (this.getCurrentStudent() || {}).id;
      const student = state.students.find(s => s.id === targetId);
      if (!student) return false;

      if (!student.seenAssessmentItems) student.seenAssessmentItems = {};
      if (!student.seenAssessmentItems[domain]) {
        student.seenAssessmentItems[domain] = { mcqs: [], coding: [], attempts: 0 };
      }

      const entry = student.seenAssessmentItems[domain];
      const mcqSet = new Set(Array.isArray(entry.mcqs) ? entry.mcqs : []);
      const codingSet = new Set(Array.isArray(entry.coding) ? entry.coding : []);

      (mcqIds || []).forEach(id => { if (id) mcqSet.add(id); });
      (codingIds || []).forEach(id => { if (id) codingSet.add(id); });

      entry.mcqs = Array.from(mcqSet);
      entry.coding = Array.from(codingSet);
      entry.attempts = (entry.attempts || 0) + 1;

      this.saveState(state);
      return true;
    }

    clearSeenAssessmentItems(domain, bucket, studentId) {
      if (!domain) return false;
      const state = this.getState();
      const targetId = studentId || (this.getCurrentStudent() || {}).id;
      const student = state.students.find(s => s.id === targetId);
      if (!student || !student.seenAssessmentItems || !student.seenAssessmentItems[domain]) return false;

      if (bucket === 'mcqs') student.seenAssessmentItems[domain].mcqs = [];
      else if (bucket === 'coding') student.seenAssessmentItems[domain].coding = [];
      else student.seenAssessmentItems[domain] = { mcqs: [], coding: [], attempts: student.seenAssessmentItems[domain].attempts || 0 };

      this.saveState(state);
      return true;
    }

    evaluateEligibility(studentSkills, requiredSkills) {
      if (!requiredSkills || Object.keys(requiredSkills).length === 0) {
        return { isEligible: true, eligible: true, gaps: [], matchPercentage: 100, matchedSkills: 0, totalSkills: 0 };
      }
      let totalSkills = 0, matchedSkills = 0, totalRequiredScore = 0, totalAttainedScore = 0;
      const gaps = [];

      for (const [skill, reqScore] of Object.entries(requiredSkills)) {
        totalSkills++;
        totalRequiredScore += reqScore;
        let studentScore = 0;
        if (studentSkills) {
          if (studentSkills[skill] !== undefined) {
            studentScore = studentSkills[skill];
          } else if (studentSkills[skill.replace(' Development', '')] !== undefined) {
            studentScore = studentSkills[skill.replace(' Development', '')];
          } else if (studentSkills[skill + ' Development'] !== undefined) {
            studentScore = studentSkills[skill + ' Development'];
          }
        }
        totalAttainedScore += Math.min(studentScore, reqScore);

        if (studentScore >= reqScore) {
          matchedSkills++;
        } else {
          gaps.push({ skill, currentScore: studentScore, requiredScore: reqScore, gap: reqScore - studentScore });
        }
      }

      const matchPercentage = totalRequiredScore > 0 ? Math.round((totalAttainedScore / totalRequiredScore) * 100) : 100;
      const isEligible = gaps.length === 0;
      return { isEligible, eligible: isEligible, gaps, matchPercentage, matchedSkills, totalSkills };
    }

    applyToOpportunity(opportunityId) {
      const state = this.getState();
      const student = this.getCurrentStudent();
      const opp = state.opportunities.find(o => o.id === opportunityId);

      if (!opp || !student) return { success: false, message: 'Opportunity or student record not found.' };

      const existing = state.applications.find(a => a.studentId === student.id && a.opportunityId === opportunityId);
      if (existing) return { success: false, message: 'You have already submitted an application for this opportunity!' };

      const evalResult = this.evaluateEligibility(student.skills, opp.requiredSkills);
      if (!evalResult.isEligible) {
        return {
          success: false,
          message: 'Skill gap detected! Complete the recommended skill assessment to qualify for this role.',
          gaps: evalResult.gaps,
          matchPercentage: evalResult.matchPercentage
        };
      }

      const newApp = {
        id: 'app_' + Date.now(),
        studentId: student.id,
        studentName: student.name,
        college: student.college,
        department: student.department || 'CSE',
        opportunityId: opp.id,
        opportunityTitle: opp.title,
        companyName: opp.companyName,
        companyId: opp.companyId,
        appliedDate: new Date().toISOString().split('T')[0],
        matchScore: evalResult.matchPercentage,
        status: 'Screening',
        screeningScore: null,
        screeningTotal: 20,
        skillScoresAtApply: Object.assign({}, student.skills)
      };

      state.applications.unshift(newApp);
      this.saveState(state);
      return { success: true, application: newApp };
    }

    submitScreeningTest(applicationId, score) {
      const state = this.getState();
      const app = state.applications.find(a => a.id === applicationId);
      if (app) {
        app.screeningScore = parseInt(score, 10);
        app.screeningTotal = 20;
        app.status = app.screeningScore >= 15 ? 'Shortlisted' : 'Under Review';
        this.saveState(state);
        return { success: true, status: app.status, score: app.screeningScore };
      }
      return { success: false, message: 'Application not found' };
    }

    updateApplicationStatus(applicationId, newStatus) {
      const state = this.getState();
      const app = state.applications.find(a => a.id === applicationId);
      if (app) {
        app.status = newStatus;
        this.saveState(state);
        return true;
      }
      return false;
    }

    createOpportunity(oppData) {
      const state = this.getState();
      const currentUser = this.getCurrentUser();
      const type = (oppData.type || 'Internship').trim();
      const category = type.toLowerCase().endsWith('s') ? type.toLowerCase() : type.toLowerCase() + 's';

      const newOpp = {
        id: 'opp_' + Date.now(),
        companyId: (currentUser && currentUser.id) || 'comp_abc',
        companyName: (currentUser && currentUser.name) || 'ABC Tech',
        companyLogo: oppData.icon || 'work',
        title: oppData.title || 'New Engineering Position',
        type,
        stipend: oppData.stipend || 'Competitive Stipend',
        duration: oppData.duration || '3-6 Months',
        location: oppData.location || 'Remote',
        postedDate: 'Just now',
        deadline: oppData.deadline || '30 Nov 2026',
        description: oppData.description || 'Exciting opportunity for high-skill candidates to work on mission-critical architecture.',
        requiredSkills: oppData.requiredSkills || { 'Java': 700, 'SQL': 500 },
        openings: parseInt(oppData.openings || 3, 10),
        category
      };

      state.opportunities.unshift(newOpp);
      this.saveState(state);
      return newOpp;
    }

    deleteOpportunity(oppId) {
      const state = this.getState();
      state.opportunities = state.opportunities.filter(o => o.id !== oppId);
      this.saveState(state);
      return true;
    }

    assignTrainingModule(studentId, topic, note) {
      const state = this.getState();
      const idx = state.students.findIndex(s => s.id === studentId);
      if (idx === -1) return { success: false, message: 'Student not found.' };
      const std = state.students[idx];
      const existing = Array.isArray(std.assignedTrainings) ? std.assignedTrainings : [];
      const item = {
        id: 'trn_' + Date.now(),
        topic: topic || 'Core Engineering Lab Sprint',
        note: note || 'Assigned by Academic Placement Cell to bridge threshold gap.',
        assignedDate: new Date().toISOString().split('T')[0],
        status: 'In Progress'
      };
      std.assignedTrainings = [item].concat(existing.filter(t => t.topic !== item.topic));
      this.saveState(state);
      return { success: true, training: item };
    }

    getInstitutionData(collegeName) {
      collegeName = collegeName || 'Apex Institute of Technology';
      const state = this.getState();
      const students = state.students.filter(s => s.college && s.college.toLowerCase().trim() === collegeName.toLowerCase().trim());
      const skillTotals = {};

      const normalizeDomain = (raw) => {
        if (raw === 'Java') return 'Java Development';
        if (raw === 'Python') return 'Python Development';
        return raw;
      };

      const studentMeans = [];
      let tier1Count = 0;
      let tier2Count = 0;
      let tier3Count = 0;
      let flaggedCount = 0;
      let bannedCount = 0;

      const deptMap = {};
      const studentIds = new Set(students.map(s => s.id));
      const collegeApplications = (state.applications || []).filter(a => studentIds.has(a.studentId) || (a.college && a.college.toLowerCase() === collegeName.toLowerCase()));

      students.forEach(s => {
        const vCount = s.violations || 0;
        const isBanned = Boolean(s.isBanned) || vCount >= 10;
        if (vCount > 0) flaggedCount++;
        if (isBanned) bannedCount++;

        let sSum = 0;
        let sCount = 0;
        const techSkillEntries = [];

        if (s.skills) {
          for (const [rawSkill, score] of Object.entries(s.skills)) {
            if (rawSkill === 'Platform Activities' || typeof score !== 'number') continue;
            const skill = normalizeDomain(rawSkill);
            if (!skillTotals[skill]) skillTotals[skill] = { ready: 0, needImprovement: 0, totalScore: 0, count: 0 };
            skillTotals[skill].count++;
            skillTotals[skill].totalScore += score;
            if (score >= 700) skillTotals[skill].ready++;
            else skillTotals[skill].needImprovement++;

            sSum += score;
            sCount++;
            techSkillEntries.push([skill, score]);
          }
        }

        const sMean = sCount > 0 ? Math.round(sSum / sCount) : 0;
        studentMeans.push(sMean);
        if (sMean >= 700) tier1Count++;
        else if (sMean >= 600) tier2Count++;
        else tier3Count++;

        const dept = s.department || 'CSE';
        if (!deptMap[dept]) {
          deptMap[dept] = {
            department: dept,
            enrolled: 0,
            meanSum: 0,
            platformSum: 0,
            readyCount: 0,
            skillScores: {}
          };
        }
        const dRec = deptMap[dept];
        dRec.enrolled++;
        dRec.meanSum += sMean;
        dRec.platformSum += (s.skills && s.skills['Platform Activities']) || 700;
        if (sMean >= 700) dRec.readyCount++;
        techSkillEntries.forEach(([sk, sc]) => {
          if (!dRec.skillScores[sk]) dRec.skillScores[sk] = [];
          dRec.skillScores[sk].push(sc);
        });
      });

      const deptBreakdown = Object.values(deptMap).map(d => {
        const deptApps = collegeApplications.filter(a => (a.department || 'CSE') === d.department);
        const topSkills = Object.entries(d.skillScores)
          .map(([sk, arr]) => [sk, arr.reduce((a, b) => a + b, 0) / arr.length])
          .sort((a, b) => b[1] - a[1])
          .slice(0, 4)
          .map(([sk]) => sk.replace(' Development', ''));
        return {
          department: d.department,
          enrolled: d.enrolled,
          meanSkillScore: d.enrolled > 0 ? Math.round(d.meanSum / d.enrolled) : 0,
          platformMean: d.enrolled > 0 ? Math.round(d.platformSum / d.enrolled) : 0,
          readyCount: d.readyCount,
          readyPct: d.enrolled > 0 ? Math.round((d.readyCount / d.enrolled) * 100) : 0,
          applicationsCount: deptApps.length,
          shortlistedOrSelected: deptApps.filter(a => a.status === 'Shortlisted' || a.status === 'Selected').length,
          topCompetencies: topSkills
        };
      }).sort((a, b) => b.meanSkillScore - a.meanSkillScore);

      // Build Industry Demand vs Student Skills comparison from all posted opportunities
      const demandMap = {};
      (state.opportunities || []).forEach(opp => {
        for (const [rawSk, reqScore] of Object.entries(opp.requiredSkills || {})) {
          const sk = normalizeDomain(rawSk);
          if (!demandMap[sk]) demandMap[sk] = { skill: sk, reqSum: 0, reqCount: 0, maxReq: 0 };
          demandMap[sk].reqSum += reqScore;
          demandMap[sk].reqCount++;
          if (reqScore > demandMap[sk].maxReq) demandMap[sk].maxReq = reqScore;
        }
      });

      const industryDemandComparison = Object.values(demandMap).map(dm => {
        const supply = skillTotals[dm.skill];
        const avgRequired = Math.round(dm.reqSum / dm.reqCount);
        const avgCohort = supply && supply.count > 0 ? Math.round(supply.totalScore / supply.count) : 0;
        const delta = avgCohort - avgRequired;
        const evaluatedStudents = supply ? supply.count : 0;
        let meetingDemand = 0;
        students.forEach(s => {
          const rawMap = s.skills || {};
          const score = rawMap[dm.skill] !== undefined
            ? rawMap[dm.skill]
            : (rawMap[dm.skill.replace(' Development', '')] !== undefined ? rawMap[dm.skill.replace(' Development', '')] : 0);
          if (score >= avgRequired) meetingDemand++;
        });
        return {
          skill: dm.skill,
          demandRoles: dm.reqCount,
          avgRequired,
          maxRequired: dm.maxReq,
          avgCohort,
          delta,
          evaluatedStudents,
          meetingDemand,
          meetingPct: students.length > 0 ? Math.round((meetingDemand / students.length) * 100) : 0
        };
      }).sort((a, b) => b.demandRoles - a.demandRoles || a.delta - b.delta);

      const totalApplications = collegeApplications.length;
      const screeningCount = collegeApplications.filter(a => a.status === 'Screening').length;
      const shortlistedCount = collegeApplications.filter(a => a.status === 'Shortlisted').length;
      const selectedCount = collegeApplications.filter(a => a.status === 'Selected').length;
      const meanSkillScore = studentMeans.length > 0 ? Math.round(studentMeans.reduce((a, b) => a + b, 0) / studentMeans.length) : 0;
      const readyPercentage = students.length > 0 ? Math.round((tier1Count / students.length) * 100) : 0;

      return {
        collegeName,
        totalStudents: students.length,
        students,
        skillTotals,
        meanSkillScore,
        tier1Count,
        tier2Count,
        tier3Count,
        readyPercentage,
        flaggedCount,
        bannedCount,
        deptBreakdown,
        industryDemandComparison,
        funnel: {
          applied: totalApplications,
          screening: screeningCount,
          shortlisted: shortlistedCount,
          selected: selectedCount
        },
        totalApplications,
        shortlistedCount,
        selectedCount,
        collegeApplications,
        placementRate: readyPercentage + '%'
      };
    }

    getCompanyData(companyId) {
      const state = this.getState();
      const company = companyId
        ? (state.companies || []).find(c => c.id === companyId) || this.getCurrentCompany()
        : this.getCurrentCompany();
      const compId = (company && company.id) || 'comp_abc';
      const compName = (company && company.name) || 'ABC Tech';

      const companyOpps = (state.opportunities || []).filter(o =>
        o.companyId === compId || (o.companyName || '').toLowerCase() === compName.toLowerCase()
      );
      const oppMap = new Map(companyOpps.map(o => [o.id, o]));
      const studentMap = new Map((state.students || []).map(s => [s.id, s]));

      const rawApps = (state.applications || []).filter(a =>
        oppMap.has(a.opportunityId) || a.companyId === compId || (a.companyName || '').toLowerCase() === compName.toLowerCase()
      );

      const passThreshold = (company && company.assessmentConfig && company.assessmentConfig.passingThreshold) || 15;

      const companyApps = rawApps.map(app => {
        const opp = oppMap.get(app.opportunityId) || (state.opportunities || []).find(o => o.id === app.opportunityId) || null;
        const student = studentMap.get(app.studentId) || (state.students || []).find(s => s.name === app.studentName) || null;
        const screeningScore = app.screeningScore !== null && app.screeningScore !== undefined ? Number(app.screeningScore) : null;
        const resumeUnlocked = Boolean((screeningScore !== null && screeningScore >= passThreshold) || app.status === 'Shortlisted' || app.status === 'Selected');
        const requiredSkills = (opp && opp.requiredSkills) || {};
        const candidateSkills = Object.assign({}, (student && student.skills) || {}, app.skillScoresAtApply || {});
        const evalRes = this.evaluateEligibility(candidateSkills, requiredSkills);

        const partnerCheck = this.isInstitutePartneredWithCompany(
          compId,
          app.college || (student && student.college),
          student && student.institutionId
        );

        return Object.assign({}, app, {
          opp,
          student,
          requiredSkills,
          candidateSkills,
          matchScore: app.matchScore !== undefined ? app.matchScore : evalRes.matchPercentage,
          resumeFile: (student && student.resume) || `${String(app.studentName || 'Candidate').replace(/\s+/g, '_')}_Resume.pdf`,
          department: app.department || (student && student.department) || 'CSE',
          year: (student && student.year) || 'Final Year',
          cgpa: (student && student.cgpa) || '8.4',
          violations: (student && student.violations) || 0,
          isBanned: Boolean(student && student.isBanned),
          resumeUnlocked,
          passThreshold,
          partnerInstitute: partnerCheck.connected,
          partnershipType: partnerCheck.partnershipType
        });
      });

      const activeListings = companyOpps.length;
      const openPositions = companyOpps.reduce((sum, o) => sum + (parseInt(o.openings, 10) || 0), 0);
      const totalApplicants = companyApps.length;
      const screeningPending = companyApps.filter(a => a.status === 'Screening' && a.screeningScore === null).length;
      const screeningPassed = companyApps.filter(a => a.resumeUnlocked).length;
      const shortlistedCount = companyApps.filter(a => a.status === 'Shortlisted').length;
      const selectedCount = companyApps.filter(a => a.status === 'Selected').length;
      const rejectedCount = companyApps.filter(a => a.status === 'Rejected').length;
      const avgMatchScore = totalApplicants > 0
        ? Math.round(companyApps.reduce((sum, a) => sum + (Number(a.matchScore) || 0), 0) / totalApplicants)
        : 0;
      const conversionRate = totalApplicants > 0
        ? Math.round(((shortlistedCount + selectedCount) / totalApplicants) * 100)
        : 0;

      return {
        company,
        companyOpps,
        companyApps,
        allStudents: state.students || [],
        messages: state.companyMessages || [],
        activeListings,
        openPositions,
        totalApplicants,
        screeningPending,
        screeningPassed,
        shortlistedCount,
        selectedCount,
        rejectedCount,
        avgMatchScore,
        conversionRate
      };
    }

    updateCompanyAssessmentConfig(config) {
      const state = this.getState();
      const curr = this.getCurrentCompany();
      const idx = (state.companies || []).findIndex(c => c.id === curr.id);
      if (idx === -1) return false;
      state.companies[idx].assessmentConfig = Object.assign({}, state.companies[idx].assessmentConfig || {}, config || {});
      this.saveState(state);
      return true;
    }

    updateCompanyAtsSettings(settings) {
      const state = this.getState();
      const curr = this.getCurrentCompany();
      const idx = (state.companies || []).findIndex(c => c.id === curr.id);
      if (idx === -1) return false;
      state.companies[idx].atsSettings = Object.assign({}, state.companies[idx].atsSettings || {}, settings || {});
      this.saveState(state);
      return true;
    }

    sendScreeningInvite(applicationId) {
      const state = this.getState();
      const app = (state.applications || []).find(a => a.id === applicationId);
      if (!app) return false;
      app.screeningInvited = true;
      app.screeningInvitedAt = new Date().toISOString().split('T')[0];
      if (!app.status) app.status = 'Screening';
      this.saveState(state);
      return true;
    }

    sendCompanyMessage(candidateId, candidateName, text, role) {
      if (!text || !text.trim()) return false;
      const state = this.getState();
      if (!Array.isArray(state.companyMessages)) state.companyMessages = [];
      let thread = state.companyMessages.find(t => t.candidateId === candidateId || t.candidateName === candidateName);
      if (!thread) {
        thread = {
          id: 'msg_' + Date.now(),
          candidateId: candidateId || 'cand_' + Date.now(),
          candidateName: candidateName || 'Candidate',
          role: role || 'Engineering Applicant',
          college: 'Apex Institute of Technology',
          status: 'Active',
          messages: []
        };
        state.companyMessages.unshift(thread);
      }
      thread.messages.push({
        sender: 'company',
        text: text.trim(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      this.saveState(state);
      return true;
    }

    // -----------------------------------------------------------------------
    // Company <-> Institute LinkedIn-style Connection System
    // -----------------------------------------------------------------------

    isInstitutePartneredWithCompany(companyId, collegeName, institutionId) {
      const state = this.getState();
      const connections = Array.isArray(state.connections) ? state.connections : [];
      let resolvedInstId = institutionId || null;
      if (!resolvedInstId && collegeName) {
        const cleanCol = String(collegeName).trim().toLowerCase();
        const foundInst = (state.institutions || []).find(i => (i.name || '').trim().toLowerCase() === cleanCol);
        if (foundInst) resolvedInstId = foundInst.id;
      }
      if (!companyId || !resolvedInstId) return { connected: false, partnershipType: null, connection: null };
      const conn = connections.find(c =>
        c.companyId === companyId &&
        c.institutionId === resolvedInstId &&
        c.status === 'CONNECTED'
      );
      return {
        connected: Boolean(conn),
        partnershipType: conn ? conn.partnershipType : null,
        connection: conn || null
      };
    }

    getConnectedCompanyIdsForCollege(collegeName, institutionId) {
      const state = this.getState();
      const connections = Array.isArray(state.connections) ? state.connections : [];
      let resolvedInstId = institutionId || null;
      if (!resolvedInstId && collegeName) {
        const cleanCol = String(collegeName).trim().toLowerCase();
        const foundInst = (state.institutions || []).find(i => (i.name || '').trim().toLowerCase() === cleanCol);
        if (foundInst) resolvedInstId = foundInst.id;
      }
      if (!resolvedInstId) return new Set();
      return new Set(
        connections
          .filter(c => c.institutionId === resolvedInstId && c.status === 'CONNECTED')
          .map(c => c.companyId)
      );
    }

    getConnectionsForCompany(companyId) {
      const state = this.getState();
      const company = companyId
        ? (state.companies || []).find(c => c.id === companyId) || this.getCurrentCompany()
        : this.getCurrentCompany();
      const compId = company ? company.id : 'comp_abc';
      const connections = Array.isArray(state.connections) ? state.connections : [];
      const students = Array.isArray(state.students) ? state.students : [];
      const apps = Array.isArray(state.applications) ? state.applications : [];
      const companyOpps = new Set((state.opportunities || []).filter(o => o.companyId === compId).map(o => o.id));

      let connectedCount = 0;
      let incomingCount = 0;
      let sentCount = 0;
      let partnerStudentCount = 0;

      const directory = (state.institutions || []).map(inst => {
        const conn = connections.find(c => c.companyId === compId && c.institutionId === inst.id) || null;
        const status = conn ? conn.status : 'NONE';
        const direction = status === 'CONNECTED'
          ? 'CONNECTED'
          : (status === 'PENDING' ? (conn.initiatedBy === 'COMPANY' ? 'SENT' : 'INCOMING') : 'NONE');

        const instStudents = students.filter(s =>
          (s.college || '').trim().toLowerCase() === (inst.name || '').trim().toLowerCase()
        );
        let tier1Ready = 0;
        instStudents.forEach(s => {
          const vals = Object.entries(s.skills || {})
            .filter(([k, v]) => k !== 'Platform Activities' && typeof v === 'number')
            .map(([, v]) => v);
          const mean = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
          if (mean >= 700) tier1Ready++;
        });
        const readyPct = instStudents.length > 0 ? Math.round((tier1Ready / instStudents.length) * 100) : 0;
        const applicantIds = new Set(instStudents.map(s => s.id));
        const applicantsCount = apps.filter(a =>
          (companyOpps.has(a.opportunityId) || a.companyId === compId) &&
          (applicantIds.has(a.studentId) || (a.college || '').trim().toLowerCase() === (inst.name || '').trim().toLowerCase())
        ).length;

        if (status === 'CONNECTED') {
          connectedCount++;
          partnerStudentCount += instStudents.length;
        } else if (direction === 'INCOMING') {
          incomingCount++;
        } else if (direction === 'SENT') {
          sentCount++;
        }

        return {
          connectionId: conn ? conn.id : null,
          companyId: compId,
          companyName: company ? company.name : '',
          institutionId: inst.id,
          institutionName: inst.name,
          partnerId: inst.id,
          partnerName: inst.name,
          partnerRole: 'INSTITUTE',
          subtitle: inst.location || 'Academic Institution',
          location: inst.location || 'India',
          email: inst.email || '',
          website: inst.website || '',
          status,
          initiatedBy: conn ? conn.initiatedBy : null,
          direction,
          partnershipType: conn ? conn.partnershipType : null,
          note: conn ? conn.note : null,
          requestedAt: conn ? conn.requestedAt : null,
          respondedAt: conn ? conn.respondedAt : null,
          cohortSize: instStudents.length,
          readyPct,
          applicantsCount
        };
      });

      return { company, connectedCount, incomingCount, sentCount, partnerStudentCount, directory };
    }

    getConnectionsForInstitute(institutionId) {
      const state = this.getState();
      const inst = institutionId
        ? (state.institutions || []).find(i => i.id === institutionId) || this.getCurrentInstitute()
        : this.getCurrentInstitute();
      const instId = inst ? inst.id : 'inst_apex';
      const instName = inst ? inst.name : 'Apex Institute of Technology';
      const connections = Array.isArray(state.connections) ? state.connections : [];
      const opps = Array.isArray(state.opportunities) ? state.opportunities : [];
      const apps = Array.isArray(state.applications) ? state.applications : [];
      const cohortStudentIds = new Set(
        (state.students || [])
          .filter(s => (s.college || '').trim().toLowerCase() === instName.trim().toLowerCase())
          .map(s => s.id)
      );

      let connectedCount = 0;
      let incomingCount = 0;
      let sentCount = 0;
      let partnerOpeningsCount = 0;

      const directory = (state.companies || []).map(comp => {
        const conn = connections.find(c => c.companyId === comp.id && c.institutionId === instId) || null;
        const status = conn ? conn.status : 'NONE';
        const direction = status === 'CONNECTED'
          ? 'CONNECTED'
          : (status === 'PENDING' ? (conn.initiatedBy === 'INSTITUTE' ? 'SENT' : 'INCOMING') : 'NONE');

        const compOpps = opps.filter(o =>
          o.companyId === comp.id || (o.companyName || '').toLowerCase() === (comp.name || '').toLowerCase()
        );
        const compOppIds = new Set(compOpps.map(o => o.id));
        const openSeats = compOpps.reduce((sum, o) => sum + (parseInt(o.openings, 10) || 0), 0);
        const cohortApplicants = apps.filter(a =>
          compOppIds.has(a.opportunityId) &&
          (cohortStudentIds.has(a.studentId) || (a.college || '').trim().toLowerCase() === instName.trim().toLowerCase())
        ).length;

        if (status === 'CONNECTED') {
          connectedCount++;
          partnerOpeningsCount += openSeats;
        } else if (direction === 'INCOMING') {
          incomingCount++;
        } else if (direction === 'SENT') {
          sentCount++;
        }

        return {
          connectionId: conn ? conn.id : null,
          companyId: comp.id,
          companyName: comp.name,
          institutionId: instId,
          institutionName: instName,
          partnerId: comp.id,
          partnerName: comp.name,
          partnerRole: 'COMPANY',
          subtitle: comp.industry || 'Corporate Recruiter',
          location: comp.location || 'Remote',
          email: comp.email || '',
          website: comp.website || '',
          hiringTrack: comp.hiringTrack || '',
          status,
          initiatedBy: conn ? conn.initiatedBy : null,
          direction,
          partnershipType: conn ? conn.partnershipType : null,
          note: conn ? conn.note : null,
          requestedAt: conn ? conn.requestedAt : null,
          respondedAt: conn ? conn.respondedAt : null,
          activeDrives: compOpps.length,
          openSeats,
          cohortApplicants
        };
      });

      return { institution: inst, connectedCount, incomingCount, sentCount, partnerOpeningsCount, directory };
    }

    sendConnectionRequest({ fromRole, targetId, partnershipType, note }) {
      const state = this.getState();
      if (!Array.isArray(state.connections)) state.connections = [];
      const user = this.getCurrentUser();
      const actorRole = (fromRole || (user && user.role) || 'company').toLowerCase();

      let companyId = null;
      let institutionId = null;
      let initiatedBy = 'COMPANY';

      if (actorRole === 'company') {
        const comp = this.getCurrentCompany();
        if (!comp) return { success: false, message: 'No active company profile found.' };
        const inst = (state.institutions || []).find(i => i.id === targetId);
        if (!inst) return { success: false, message: 'Target institute not found.' };
        companyId = comp.id;
        institutionId = inst.id;
        initiatedBy = 'COMPANY';
      } else {
        const inst = this.getCurrentInstitute();
        if (!inst) return { success: false, message: 'No active institute profile found.' };
        const comp = (state.companies || []).find(c => c.id === targetId);
        if (!comp) return { success: false, message: 'Target company not found.' };
        companyId = comp.id;
        institutionId = inst.id;
        initiatedBy = 'INSTITUTE';
      }

      const nowStr = new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      const cleanType = (partnershipType || 'Campus Hiring Partner').trim();
      const cleanNote = (note || '').trim();

      let existing = state.connections.find(c => c.companyId === companyId && c.institutionId === institutionId);
      if (existing) {
        if (existing.status === 'CONNECTED') {
          return { success: false, message: 'Already partnered with this organization.' };
        }
        if (existing.status === 'PENDING') {
          if (existing.initiatedBy !== initiatedBy) {
            existing.status = 'CONNECTED';
            existing.respondedAt = nowStr;
            this.saveState(state);
            return { success: true, connection: existing, autoConnected: true };
          }
          return { success: false, message: 'Connection request is already pending.' };
        }
        existing.initiatedBy = initiatedBy;
        existing.status = 'PENDING';
        existing.partnershipType = cleanType;
        existing.note = cleanNote;
        existing.requestedAt = nowStr;
        existing.respondedAt = null;
        this.saveState(state);
        return { success: true, connection: existing };
      }

      const created = {
        id: 'conn_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        companyId,
        institutionId,
        initiatedBy,
        status: 'PENDING',
        partnershipType: cleanType,
        note: cleanNote,
        requestedAt: nowStr,
        respondedAt: null
      };
      state.connections.unshift(created);
      this.saveState(state);
      return { success: true, connection: created };
    }

    respondToConnection(connectionId, action) {
      const state = this.getState();
      if (!Array.isArray(state.connections)) return { success: false, message: 'No connections found.' };
      const conn = state.connections.find(c => c.id === connectionId);
      if (!conn) return { success: false, message: 'Connection request not found.' };
      if (conn.status !== 'PENDING') {
        return { success: false, message: 'This connection request has already been processed.' };
      }

      const user = this.getCurrentUser();
      const actorRole = ((user && user.role) || '').toUpperCase();
      if (actorRole && conn.initiatedBy === actorRole) {
        return { success: false, message: 'Only the recipient organization can respond to this invitation.' };
      }

      conn.status = action === 'accept' ? 'CONNECTED' : 'DECLINED';
      conn.respondedAt = new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      this.saveState(state);
      return { success: true, connection: conn };
    }

    removeConnection(connectionId) {
      const state = this.getState();
      if (!Array.isArray(state.connections)) return { success: false, message: 'No connections found.' };
      const idx = state.connections.findIndex(c => c.id === connectionId);
      if (idx === -1) return { success: false, message: 'Connection not found.' };
      state.connections.splice(idx, 1);
      this.saveState(state);
      return { success: true };
    }

    getAssessmentHistory(studentId) {
      try {
        const raw = localStorage.getItem(ASSESSMENT_HISTORY_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        const list = Array.isArray(parsed.history) ? parsed.history : [];
        if (studentId === 'all') return list;
        const targetId = studentId || (this.getCurrentStudent() || {}).id;
        return list.filter(item => !item.studentId || item.studentId === targetId);
      } catch(e) {
        return [];
      }
    }

    saveAssessmentResult(result) {
      try {
        const raw = localStorage.getItem(ASSESSMENT_HISTORY_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        const history = Array.isArray(parsed.history) ? parsed.history : [];
        const student = this.getCurrentStudent();
        const entry = Object.assign({
          studentId: student ? student.id : 'anonymous',
          timestamp: Date.now(),
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        }, result || {});
        history.push(entry);
        localStorage.setItem(ASSESSMENT_HISTORY_KEY, JSON.stringify({ history: history.slice(-30) }));
      } catch(e) {
        console.warn('Unable to save assessment result:', e);
      }
    }

    resetToDefault() {
      try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(ASSESSMENT_HISTORY_KEY);
        this._initialized = false;
        this.init();
        this.notifyListeners(this.getState());
      } catch(e) {
        console.error('Error resetting state:', e);
      }
    }
  }

  window.SkillBridgeStore = new Store();

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) window.SkillBridgeStore.notifyListeners(window.SkillBridgeStore.getState());
  });

})(window);