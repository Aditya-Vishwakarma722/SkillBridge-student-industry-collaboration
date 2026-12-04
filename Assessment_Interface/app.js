/**
 * SkillBridge — Standardized Unified Assessment Engine v8.0
 * -------------------------------------------------------------------------
 * - Unique per-user, per-attempt 20 MCQs + 5 Coding Problems (2 Easy, 2 Medium, 1 Hard)
 * - Top Horizontal Navigation: 20 Questions Header -> 5 Coding Problems Header
 * - Coding Lab: 3 Visible Example Test Cases + 3 Hidden Test Cases per problem
 * - Strict Scoring (Max 20 pts/attempt):
 *     * MCQs (max 10): +1 pt per 2 correct answers, no negative marking
 *     * Coding (max 10): +2 pts iff >=2 Example AND >=2 Hidden pass (0 pts if 2+ fail in either)
 * - Strict Proctoring: 5 Window-Switch Warnings via centered modal ->
 *     redirect to Student Dashboard + 1 cheat point (Account ban at 10 cheats)
 * - Full Post-Test Answer & Reference Solution Review
 */
(function () {
  'use strict';

  const DOMAIN_METADATA = [
    { name: 'Java Development', category: 'Languages & Core', icon: 'terminal', desc: 'Enterprise OOP, JVM architecture, multithreading, and concurrency' },
    { name: 'Python Development', category: 'Languages & Core', icon: 'code', desc: 'Modern Python syntax, algorithms, scripting, and data structures' },
    { name: 'DSA (Data Structures & Algorithms)', category: 'Languages & Core', icon: 'account_tree', desc: 'Binary trees, graphs, sorting, and dynamic programming' },
    { name: 'C Programming', category: 'Languages & Core', icon: 'memory', desc: 'Pointers, manual memory allocation, and systems architecture' },
    { name: 'Web Development', category: 'Web & Fullstack', icon: 'language', desc: 'Fullstack architecture, DOM lifecycle, and asynchronous APIs' },
    { name: 'React', category: 'Web & Fullstack', icon: 'layers', desc: 'Component lifecycles, hooks, state machines, and virtual DOM' },
    { name: 'Spring Boot', category: 'Web & Fullstack', icon: 'dns', desc: 'RESTful services, dependency injection, and microservices' },
    { name: 'SQL', category: 'Web & Fullstack', icon: 'database', desc: 'Complex joins, indexing, query execution plans, and ACID' },
    { name: 'Cloud Computing', category: 'Cloud & DevOps', icon: 'cloud', desc: 'AWS, Azure, Docker, container orchestration, and serverless' },
    { name: 'Git', category: 'Cloud & DevOps', icon: 'fork_right', desc: 'Branching strategies, rebase workflows, and version control' },
    { name: 'Software Testing / QA Engineering', category: 'Cloud & DevOps', icon: 'checklist', desc: 'Unit testing, regression automation, and test coverage' },
    { name: 'AI/ML Engineering', category: 'AI & Emerging Tech', icon: 'psychology', desc: 'Neural networks, loss optimization, and feature engineering' },
    { name: 'Data Analytics', category: 'AI & Emerging Tech', icon: 'insights', desc: 'Data exploration, statistical modeling, and ETL pipelines' },
    { name: 'IoT & Edge Computing', category: 'AI & Emerging Tech', icon: 'router', desc: 'MQTT/CoAP protocols, edge sensors, and MCU firmware' },
    { name: 'Robotics & Automation', category: 'AI & Emerging Tech', icon: 'precision_manufacturing', desc: 'Kinematics, actuator feedback, ROS, and control loops' },
    { name: 'Blockchain / Web3', category: 'AI & Emerging Tech', icon: 'token', desc: 'Smart contracts, consensus mechanisms, and EVM architecture' },
    { name: 'Cybersecurity', category: 'Systems & Security', icon: 'security', desc: 'AppSec, vulnerability assessment, cryptography, and defense' },
    { name: 'UI/UX Design', category: 'Systems & Security', icon: 'palette', desc: 'Information architecture, wireframing, and design systems' }
  ];

  const MAX_WARNINGS = 5;

  let selectedSkill = 'Java Development';
  let activeType = 'mcq'; // 'mcq' | 'coding'
  let activeDomainCategory = 'all';

  // Exam data state
  let mcqQuestions = [];
  let currentMcqIndex = 0;
  let userMcqAnswers = {};
  let mcqDwellTimes = Array(20).fill(0);

  let codingProblems = [];
  let currentProblemIndex = 0;
  let currentLanguage = 'javascript';
  let userCodingCode = {};
  let problemDwellTimes = [0, 0, 0, 0, 0];
  let problemSubmissions = {}; // { [idx]: { examplePassed, exampleTotal, hiddenPassed, hiddenTotal, qualified, points, results } }

  // Timers & Integrity state
  let examSeconds = 3600;
  let examTimerInterval = null;
  let dwellTimerInterval = null;
  let antiCheatWarnings = 0;
  let isExamActive = false;
  let isSubmitting = false;
  let isExiting = false;
  let isModalOpen = false;
  let lastViolationTs = 0;

  // Post-test review snapshot
  let latestReviewData = null;
  let currentReviewFilter = 'all';

  function escHtml(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatDuration(secs) {
    const s = Math.max(0, Math.floor(secs));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function compareOutputs(a, b) {
    if (a === b) return true;
    if (a === undefined || a === null || b === undefined || b === null) return false;
    if (typeof a === 'number' && typeof b === 'number') {
      return Math.abs(a - b) < 1e-6;
    }
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) {
        if (!compareOutputs(a[i], b[i])) return false;
      }
      return true;
    }
    if (typeof a === 'object' && typeof b === 'object') {
      return JSON.stringify(a) === JSON.stringify(b);
    }
    return false;
  }

  // -------------------------------------------------------------------------
  // Initialization & Pre-Exam Ban Status Guard
  // -------------------------------------------------------------------------
  function init() {
    isExamActive = false;
    isSubmitting = false;
    isExiting = false;
    stopTimersAndProctoring();
    if (window.SkillBridgeIDE && typeof window.SkillBridgeIDE.destroy === 'function') {
      window.SkillBridgeIDE.destroy();
    }

    const urlParams = new URLSearchParams(window.location.search);
    const skillParam = urlParams.get('skill');
    if (skillParam) {
      const decoded = decodeURIComponent(skillParam).trim();
      const matched = DOMAIN_METADATA.find(d =>
        d.name.toLowerCase() === decoded.toLowerCase() ||
        d.name.replace(' Development', '').toLowerCase() === decoded.toLowerCase() ||
        (d.name + ' Development').toLowerCase() === decoded.toLowerCase()
      );
      if (matched) selectedSkill = matched.name;
    }

    updateSelectedDomainUI();
    renderDomainCards();
    renderBanStatusBanner();

    if (window.SkillBridgeIDE) {
      window.SkillBridgeIDE.init('code-editor', {
        language: currentLanguage,
        onChange: () => {
          saveCurrentEditorCode();
          updateEditorLineCount();
        },
        onCursor: (ln, col) => {
          const curEl = document.getElementById('editor-cursor-pos');
          if (curEl) curEl.textContent = `Ln ${ln}, Col ${col}`;
        }
      });
    } else {
      const editorEl = document.getElementById('code-editor');
      if (editorEl) {
        editorEl.addEventListener('input', () => {
          saveCurrentEditorCode();
          updateEditorLineCount();
        });
      }
    }

    window.removeEventListener('skillbridge-state-change', renderBanStatusBanner);
    window.addEventListener('skillbridge-state-change', renderBanStatusBanner);
  }

  function renderBanStatusBanner() {
    if (!window.SkillBridgeStore) return;
    const status = window.SkillBridgeStore.isCurrentStudentBanned();
    const banner = document.getElementById('ban-status-banner');
    const heroBtn = document.getElementById('hero-start-btn');
    const footerBtn = document.getElementById('footer-start-btn');
    const kickerEl = document.getElementById('hero-start-kicker');
    const labelEl = document.getElementById('hero-start-label');

    if (!banner) return;

    const demoResetBtn = status.isDemo
      ? `<button type="button" id="asm-demo-reset-cheats-btn" onclick="resetDemoCheats()" class="sb-mono-btn-secondary sb-modal-btn-sm shrink-0">Reset Demo Points to 0</button>`
      : '';

    if (status.isBanned) {
      banner.classList.remove('hidden');
      banner.innerHTML = `
        <div class="space-y-1">
          <div class="font-mono text-[11px] uppercase tracking-[0.14em] text-rose-400 font-bold">
            Account Banned &bull; ${status.violations} / ${status.threshold} Cheat Restriction Points
          </div>
          <p class="text-xs opacity-85">
            Your account crossed the threshold of ${status.threshold} window-switching cheat points. Assessments are locked until your Institute unbans your account.
          </p>
        </div>
        <div class="flex items-center gap-2.5 shrink-0">
          <a href="../Student_Interface/Portal-Dashboard.html" class="sb-mono-btn-secondary sb-modal-btn-sm">
            <span>Back to Dashboard</span>
          </a>
          ${demoResetBtn}
        </div>
      `;
      if (heroBtn) {
        heroBtn.disabled = true;
        heroBtn.classList.add('opacity-45', 'cursor-not-allowed');
      }
      if (footerBtn) {
        footerBtn.disabled = true;
        footerBtn.classList.add('opacity-45', 'cursor-not-allowed');
      }
      if (kickerEl) kickerEl.textContent = 'Account Locked';
      if (labelEl) labelEl.textContent = 'Banned';
      return;
    }

    if (heroBtn) {
      heroBtn.disabled = false;
      heroBtn.classList.remove('opacity-45', 'cursor-not-allowed');
    }
    if (footerBtn) {
      footerBtn.disabled = false;
      footerBtn.classList.remove('opacity-45', 'cursor-not-allowed');
    }
    if (kickerEl) kickerEl.textContent = '60 Min Session';
    if (labelEl) labelEl.textContent = 'Start Test';

    if (status.violations > 0) {
      banner.classList.remove('hidden');
      banner.innerHTML = `
        <div class="space-y-0.5">
          <div class="font-mono text-[11px] uppercase tracking-[0.14em] text-amber-400 font-bold">
            Integrity Restriction Points: ${status.violations} / ${status.threshold}
          </div>
          <p class="text-xs opacity-75">
            Exhausting 5 warnings in an assessment logs +1 cheat point. Reaching ${status.threshold} cheats bans your account.
          </p>
        </div>
        <div class="flex items-center gap-2.5 shrink-0">
          <span class="font-mono text-xs opacity-60">${status.threshold - status.violations} Remaining Before Ban</span>
          ${demoResetBtn}
        </div>
      `;
    } else {
      banner.classList.add('hidden');
    }
  }

  window.resetDemoCheats = function () {
    if (!window.SkillBridgeStore || typeof window.SkillBridgeStore.resetDemoCheats !== 'function') return;
    const res = window.SkillBridgeStore.resetDemoCheats();
    if (res && res.success) {
      renderBanStatusBanner();
    }
  };

  function updateSelectedDomainUI() {
    const meta = DOMAIN_METADATA.find(d => d.name === selectedSkill) || DOMAIN_METADATA[0];
    const nameEl = document.getElementById('selected-domain-name');
    const catEl = document.getElementById('selected-domain-cat');
    const descEl = document.getElementById('selected-domain-desc');
    const iconEl = document.getElementById('selected-domain-icon');
    const pillEl = document.getElementById('current-skill-pill');
    if (nameEl) nameEl.textContent = meta.name;
    if (catEl) catEl.textContent = meta.category;
    if (descEl) descEl.textContent = meta.desc;
    if (iconEl) iconEl.textContent = meta.icon;
    if (pillEl) pillEl.textContent = meta.name;
  }

  // -------------------------------------------------------------------------
  // Pre-Exam Domain Selector Modal
  // -------------------------------------------------------------------------
  let bodyLockY = 0;

  window.openDomainModal = function () {
    const modal = document.getElementById('domain-modal');
    if (!modal) return;
    bodyLockY = window.scrollY || window.pageYOffset || 0;
    document.body.style.top = `-${bodyLockY}px`;
    document.documentElement.classList.add('sb-modal-open');
    document.body.classList.add('sb-modal-open');
    modal.classList.remove('hidden');
    isModalOpen = true;
    renderDomainCards();
  };

  window.closeDomainModal = function () {
    const modal = document.getElementById('domain-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    document.documentElement.classList.remove('sb-modal-open');
    document.body.classList.remove('sb-modal-open');
    document.body.style.top = '';
    window.scrollTo(0, bodyLockY);
    isModalOpen = false;
  };

  window.setDomainCategory = function (cat) {
    activeDomainCategory = cat;
    document.querySelectorAll('.cat-pill').forEach(pill => {
      pill.classList.toggle('active', pill.dataset.cat === cat);
    });
    renderDomainCards();
  };

  window.selectDomain = function (name) {
    selectedSkill = name;
    updateSelectedDomainUI();
    window.closeDomainModal();
  };

  function renderDomainCards() {
    const grid = document.getElementById('domain-cards-grid');
    if (!grid) return;

    const student = window.SkillBridgeStore ? window.SkillBridgeStore.getCurrentStudent() : null;
    const list = DOMAIN_METADATA.filter(d => activeDomainCategory === 'all' || d.category === activeDomainCategory);

    grid.innerHTML = list.map(d => {
      const score = (student && student.skills && student.skills[d.name]) || 0;
      const isSelected = d.name === selectedSkill;
      return `
        <button type="button" onclick="selectDomain('${d.name.replace(/'/g, "\\'")}')" class="sb-domain-cell ${isSelected ? 'selected' : ''}">
          <div class="flex items-start justify-between gap-2 w-full">
            <div class="space-y-1">
              <span class="sb-domain-cat">${escHtml(d.category)}</span>
              <div class="sb-domain-title">${escHtml(d.name)}</div>
            </div>
            <span class="sb-domain-arrow font-mono">${isSelected ? 'ACTIVE' : '&rarr;'}</span>
          </div>
          <div class="mt-3 flex items-center justify-between text-[11px] font-mono opacity-60 w-full">
            <span>Current: ${score}</span>
            <span>+20 Max</span>
          </div>
        </button>
      `;
    }).join('');
  }

  // -------------------------------------------------------------------------
  // Launch Unique Assessment Session
  // -------------------------------------------------------------------------
  window.startAssessment = async function () {
    if (window.SkillBridgeStore && window.SkillBridgeStore.isCurrentStudentBanned().isBanned) {
      renderBanStatusBanner();
      return;
    }

    const heroBtn = document.getElementById('hero-start-btn');
    const footerBtn = document.getElementById('footer-start-btn');
    if (heroBtn) heroBtn.disabled = true;
    if (footerBtn) footerBtn.disabled = true;

    const session = await window.SkillBridgeAssessmentEngine.generateUniqueAssessmentSession(selectedSkill);

    mcqQuestions = session.mcqs;
    codingProblems = session.coding;
    currentMcqIndex = 0;
    currentProblemIndex = 0;
    activeType = 'mcq';
    userMcqAnswers = {};
    mcqDwellTimes = Array(mcqQuestions.length).fill(0);
    userCodingCode = {};
    problemDwellTimes = Array(codingProblems.length).fill(0);
    problemSubmissions = {};

    codingProblems.forEach((prob, idx) => {
      userCodingCode[idx] = {
        javascript: (prob.starterCode && prob.starterCode.javascript) || 'function solve() { return null; }',
        python: (prob.starterCode && prob.starterCode.python) || 'def solve(): pass',
        java: (prob.starterCode && prob.starterCode.java) || 'class Solution {}',
        cpp: (prob.starterCode && prob.starterCode.cpp) || 'class Solution {};',
        c: (prob.starterCode && prob.starterCode.c) || (window.SkillBridgeSandbox ? window.SkillBridgeSandbox.buildDefaultCStarter(prob) : 'int solve(int n) { return 0; }')
      };
    });

    antiCheatWarnings = 0;
    examSeconds = 3600;
    isExamActive = true;
    isSubmitting = false;
    isExiting = false;

    document.getElementById('sb-global-header').classList.add('hidden');
    document.getElementById('setup-view').classList.add('hidden');
    document.getElementById('result-view').classList.add('hidden');
    document.getElementById('exam-header').classList.remove('hidden');
    document.getElementById('exam-view').classList.remove('hidden');

    const attEl = document.getElementById('exam-attempt-pill');
    if (attEl) attEl.textContent = `Attempt #${session.attemptNumber}`;
    updateWarningIndicator();

    renderNavigationHeaders();
    renderCurrentStage();
    updateProgressSummary();
    startTimers();
    setupAntiCheat();
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  // -------------------------------------------------------------------------
  // Timers
  // -------------------------------------------------------------------------
  function startTimers() {
    clearInterval(examTimerInterval);
    clearInterval(dwellTimerInterval);
    document.getElementById('exam-timer').textContent = formatDuration(examSeconds);

    examTimerInterval = setInterval(() => {
      if (!isExamActive) return;
      examSeconds--;
      document.getElementById('exam-timer').textContent = formatDuration(examSeconds);
      if (examSeconds <= 0) {
        submitEntireExam(true);
      }
    }, 1000);

    dwellTimerInterval = setInterval(() => {
      if (!isExamActive) return;
      if (activeType === 'mcq') {
        mcqDwellTimes[currentMcqIndex] = (mcqDwellTimes[currentMcqIndex] || 0) + 1;
        const el = document.getElementById('q-dwell-timer-inline');
        if (el) el.textContent = formatDuration(mcqDwellTimes[currentMcqIndex]);
      } else {
        problemDwellTimes[currentProblemIndex] = (problemDwellTimes[currentProblemIndex] || 0) + 1;
        const el = document.getElementById('problem-dwell-timer-inline');
        if (el) el.textContent = formatDuration(problemDwellTimes[currentProblemIndex]);
      }
    }, 1000);
  }

  function stopTimersAndProctoring() {
    isExamActive = false;
    clearInterval(examTimerInterval);
    clearInterval(dwellTimerInterval);
    document.removeEventListener('visibilitychange', handleVisibilityLoss);
    window.removeEventListener('blur', handleWindowBlur);
  }

  // -------------------------------------------------------------------------
  // Strict Anti-Cheat: 5 Warnings Centered Modal -> Dashboard Redirect +1 Cheat
  // -------------------------------------------------------------------------
  function updateWarningIndicator() {
    const el = document.getElementById('violation-text');
    if (el) {
      el.textContent = `${antiCheatWarnings} / ${MAX_WARNINGS} Warnings`;
      el.classList.toggle('text-rose-400', antiCheatWarnings > 0);
    }
  }

  function handleWindowBlur() {
    if (!isExamActive || isExiting || isSubmitting || isModalOpen) return;
    triggerWarningStrike();
  }

  function handleVisibilityLoss() {
    if (!isExamActive || isExiting || isSubmitting || isModalOpen) return;
    if (document.hidden) triggerWarningStrike();
  }

  function setupAntiCheat() {
    document.removeEventListener('visibilitychange', handleVisibilityLoss);
    window.removeEventListener('blur', handleWindowBlur);
    document.addEventListener('visibilitychange', handleVisibilityLoss);
    window.addEventListener('blur', handleWindowBlur);
  }

  function triggerWarningStrike() {
    const now = Date.now();
    if (now - lastViolationTs < 900) return; // debounce rapid blur+visibility dual firing
    lastViolationTs = now;

    antiCheatWarnings++;
    updateWarningIndicator();

    const modal = document.getElementById('tab-warning-modal');
    const countEl = document.getElementById('toast-strike-count');
    const titleEl = document.getElementById('warning-modal-title');
    const bodyEl = document.getElementById('warning-modal-body');
    const ackBtn = document.getElementById('warning-ack-btn');

    if (antiCheatWarnings >= MAX_WARNINGS) {
      // Exhausted all 5 warnings: record +1 cheat restriction point & redirect to dashboard
      stopTimersAndProctoring();
      isSubmitting = true;

      let cheatRes = { violations: 1, isBanned: false };
      if (window.SkillBridgeStore) {
        cheatRes = window.SkillBridgeStore.recordAssessmentCheat(
          `Exhausted ${MAX_WARNINGS} window/tab switch warnings during assessment`,
          selectedSkill
        );
      }

      if (modal) modal.classList.remove('hidden');
      if (countEl) countEl.textContent = `Warning ${MAX_WARNINGS} of ${MAX_WARNINGS} — Terminated`;
      if (titleEl) titleEl.textContent = cheatRes.isBanned
        ? 'Account Banned — Threshold Reached'
        : '5 Warnings Exhausted';
      if (bodyEl) bodyEl.textContent = cheatRes.isBanned
        ? `Cheat restriction count reached ${cheatRes.violations}/10. Your account is now banned — contact your Institute to unban. Redirecting to Dashboard...`
        : `+1 Cheat Restriction Point added (Total: ${cheatRes.violations}/10). Redirecting to your Student Dashboard...`;
      if (ackBtn) ackBtn.classList.add('hidden');

      setTimeout(() => {
        window.location.href = '../Student_Interface/Portal-Dashboard.html';
      }, 1500);
      return;
    }

    if (countEl) countEl.textContent = `Warning ${antiCheatWarnings} of ${MAX_WARNINGS}`;
    if (titleEl) titleEl.textContent = 'Window Switch Detected';
    if (bodyEl) bodyEl.textContent = `Leaving or unfocusing the assessment window is prohibited. You have ${MAX_WARNINGS - antiCheatWarnings} warning(s) remaining before this session terminates and adds +1 cheat point.`;
    if (ackBtn) ackBtn.classList.remove('hidden');
    if (modal) modal.classList.remove('hidden');
  }

  window.dismissWarningModal = function () {
    const modal = document.getElementById('tab-warning-modal');
    if (modal) modal.classList.add('hidden');
  };

  // Expose helper for automated verification telemetry if needed
  window.__sbTriggerFocusWarning = function () {
    triggerWarningStrike();
  };

  // -------------------------------------------------------------------------
  // Navigation Headers (20 Questions Top Strip + 5 Coding Problems Strip)
  // -------------------------------------------------------------------------
  function renderNavigationHeaders() {
    const mcqStrip = document.getElementById('sidebar-mcq-palette');
    if (mcqStrip) {
      mcqStrip.innerHTML = mcqQuestions.map((_, i) => {
        const isCurrent = activeType === 'mcq' && currentMcqIndex === i;
        const isAns = userMcqAnswers[i] !== undefined;
        const cls = isCurrent ? 'is-active' : (isAns ? 'is-answered' : '');
        return `<button type="button" onclick="jumpToMcq(${i})" class="sb-mcq-pill ${cls}" aria-label="Question ${i + 1}">Q${i + 1}</button>`;
      }).join('');
    }

    const codingStrip = document.getElementById('sidebar-coding-palette');
    if (codingStrip) {
      codingStrip.innerHTML = codingProblems.map((prob, i) => {
        const isCurrent = activeType === 'coding' && currentProblemIndex === i;
        const sub = problemSubmissions[i];
        const isSolved = sub && sub.qualified;
        const statusTxt = sub
          ? (isSolved ? `Passed +2 pts` : `${sub.examplePassed}/3 Ex • ${sub.hiddenPassed}/3 Hid`)
          : 'Not verified';

        return `
          <button type="button" onclick="jumpToProblem(${i})" class="sb-coding-tab ${isCurrent ? 'is-active' : (isSolved ? 'is-solved' : '')}">
            <div class="flex items-center justify-between gap-2 w-full">
              <span class="font-mono font-bold text-xs">P${i + 1}</span>
            </div>
            <div class="text-xs font-medium truncate w-full opacity-90">${escHtml(prob.title)}</div>
            <div class="font-mono text-[10px] opacity-60">${statusTxt}</div>
          </button>
        `;
      }).join('');
    }
  }

  function updateProgressSummary() {
    const mcqAnswered = Object.keys(userMcqAnswers).length;
    const codingPassed = Object.values(problemSubmissions).filter(s => s && s.qualified).length;
    const totalDone = mcqAnswered + codingPassed;

    const mcqCountEl = document.getElementById('sidebar-mcq-count');
    const codCountEl = document.getElementById('sidebar-coding-count');
    const totalEl = document.getElementById('overall-progress-text');
    const detailEl = document.getElementById('overall-progress-detail');

    if (mcqCountEl) mcqCountEl.textContent = `${mcqAnswered} / ${mcqQuestions.length} Answered`;
    if (codCountEl) codCountEl.textContent = `${codingPassed} / ${codingProblems.length} Passed`;
    if (totalEl) totalEl.textContent = `${totalDone} / ${mcqQuestions.length + codingProblems.length} Total`;
    if (detailEl) detailEl.textContent = `${mcqAnswered} / ${mcqQuestions.length} MCQs Answered • ${codingPassed} / ${codingProblems.length} Coding Passed`;
  }

  // -------------------------------------------------------------------------
  // Stage Switching & Rendering
  // -------------------------------------------------------------------------
  window.jumpToMcq = function (idx) {
    if (idx < 0 || idx >= mcqQuestions.length) return;
    if (activeType === 'coding') saveCurrentEditorCode();
    activeType = 'mcq';
    currentMcqIndex = idx;
    renderNavigationHeaders();
    renderCurrentStage();
  };

  window.jumpToProblem = function (idx) {
    if (idx < 0 || idx >= codingProblems.length) return;
    if (activeType === 'coding') saveCurrentEditorCode();
    activeType = 'coding';
    currentProblemIndex = idx;
    renderNavigationHeaders();
    renderCurrentStage();
  };

  function renderCurrentStage() {
    const mcqStage = document.getElementById('stage-mcq');
    const codingStage = document.getElementById('stage-coding');
    if (activeType === 'mcq') {
      mcqStage.classList.remove('hidden');
      codingStage.classList.add('hidden');
      renderActiveMcq();
    } else {
      mcqStage.classList.add('hidden');
      codingStage.classList.remove('hidden');
      renderActiveCodingProblem();
    }
  }

  function renderActiveMcq() {
    const q = mcqQuestions[currentMcqIndex];
    if (!q) return;

    document.getElementById('q-number-pill').textContent = `QUESTION ${currentMcqIndex + 1} OF ${mcqQuestions.length}`;
    document.getElementById('q-diff-badge').textContent = q.difficulty || 'Standard';
    const platEl = document.getElementById('q-platform-badge');
    if (platEl) platEl.textContent = q.platform || 'SkillBridge Verified';
    document.getElementById('q-dwell-timer-inline').textContent = formatDuration(mcqDwellTimes[currentMcqIndex] || 0);
    document.getElementById('q-prompt').textContent = q.question;

    const picked = userMcqAnswers[currentMcqIndex];
    const letters = ['A', 'B', 'C', 'D'];
    document.getElementById('options-container').innerHTML = (q.options || []).map((opt, idx) => `
      <button type="button" onclick="selectMcqOption(${idx})" class="sb-mcq-option ${picked === idx ? 'is-selected' : ''}">
        <span class="sb-mcq-opt-key">${letters[idx]}</span>
        <span class="text-sm leading-relaxed">${escHtml(opt)}</span>
      </button>
    `).join('');

    document.getElementById('btn-prev-mcq').disabled = currentMcqIndex === 0;
    const nextBtn = document.getElementById('btn-next-mcq');
    nextBtn.innerHTML = currentMcqIndex === mcqQuestions.length - 1
      ? '<span>Continue to Coding Lab &rarr;</span>'
      : '<span>Next &rarr;</span>';
  }

  window.selectMcqOption = function (optIdx) {
    userMcqAnswers[currentMcqIndex] = optIdx;
    renderActiveMcq();
    renderNavigationHeaders();
    updateProgressSummary();
  };

  window.clearCurrentMcqChoice = function () {
    delete userMcqAnswers[currentMcqIndex];
    renderActiveMcq();
    renderNavigationHeaders();
    updateProgressSummary();
  };

  window.prevMcq = function () {
    if (currentMcqIndex > 0) window.jumpToMcq(currentMcqIndex - 1);
  };

  window.nextMcq = function () {
    if (currentMcqIndex < mcqQuestions.length - 1) {
      window.jumpToMcq(currentMcqIndex + 1);
    } else {
      window.jumpToProblem(0);
    }
  };

  window.jumpToNextUnanswered = function () {
    for (let offset = 1; offset <= mcqQuestions.length; offset++) {
      const idx = (currentMcqIndex + offset) % mcqQuestions.length;
      if (userMcqAnswers[idx] === undefined) {
        window.jumpToMcq(idx);
        return;
      }
    }
    window.jumpToProblem(0);
  };

  // -------------------------------------------------------------------------
  // Coding Problem Stage
  // -------------------------------------------------------------------------
  function renderActiveCodingProblem() {
    const prob = codingProblems[currentProblemIndex];
    if (!prob) return;

    document.getElementById('prob-num-pill').textContent = `PROBLEM ${currentProblemIndex + 1} OF ${codingProblems.length}`;
    document.getElementById('prob-platform-tag').textContent = prob.platform || 'SkillBridge Lab';
    document.getElementById('prob-title').textContent = prob.title;
    document.getElementById('problem-dwell-timer-inline').textContent = formatDuration(problemDwellTimes[currentProblemIndex] || 0);

    const sub = problemSubmissions[currentProblemIndex];
    const scoreEl = document.getElementById('prob-score-status');
    if (scoreEl) {
      if (!sub) {
        scoreEl.textContent = 'Unverified (0 / 2 pts)';
        scoreEl.className = 'font-mono text-[10px] opacity-70';
      } else if (sub.qualified) {
        scoreEl.textContent = `Passed (${sub.examplePassed}/3 Ex • ${sub.hiddenPassed}/3 Hid) => +2 pts`;
        scoreEl.className = 'font-mono text-[10px] text-emerald-400 font-bold';
      } else {
        scoreEl.textContent = `Incomplete (${sub.examplePassed}/3 Ex • ${sub.hiddenPassed}/3 Hid) => 0 pts`;
        scoreEl.className = 'font-mono text-[10px] text-rose-400 font-bold';
      }
    }

    const formatReadableInput = (inputObj) => {
      if (!inputObj || typeof inputObj !== 'object') return String(inputObj);
      return Object.entries(inputObj)
        .map(([k, v]) => `${k} = ${JSON.stringify(v)}`)
        .join(', ');
    };

    document.getElementById('prob-description').innerHTML = prob.description || '';
    document.getElementById('prob-input-format').innerHTML = prob.inputFormat || '';
    document.getElementById('prob-output-format').innerHTML = prob.outputFormat || '';
    document.getElementById('prob-constraints').innerHTML = (prob.constraints || []).map(c => `<li>${escHtml(c)}</li>`).join('');

    // Render 2 clear worked examples inline inside Statement view for instant comprehension
    const inlineExEl = document.getElementById('prob-inline-examples');
    if (inlineExEl) {
      const inlineCases = (prob.visibleTestCases || []).slice(0, 2);
      inlineExEl.innerHTML = inlineCases.length
        ? `<span class="font-mono text-[10px] uppercase tracking-wider opacity-60 block">Worked Examples</span>` +
          inlineCases.map((tc, i) => `
            <div class="border border-current/15 p-3.5 space-y-2 bg-current/[0.02]">
              <div class="font-mono text-[11px] font-bold">Example ${i + 1}</div>
              <div class="font-mono text-[11px] space-y-1 leading-relaxed">
                <div><span class="opacity-55">Input:</span> ${escHtml(formatReadableInput(tc.input))}</div>
                <div><span class="opacity-55">Output:</span> <strong>${escHtml(JSON.stringify(tc.expectedOutput))}</strong></div>
              </div>
              ${tc.explanation ? `<p class="text-xs opacity-75 leading-relaxed pt-1 border-t border-current/10"><strong>Explanation:</strong> ${escHtml(tc.explanation)}</p>` : ''}
            </div>
          `).join('')
        : '';
    }

    // Render all 3 visible example cases cleanly in Examples tab
    const samplesContainer = document.getElementById('prob-sample-cases');
    samplesContainer.innerHTML = (prob.visibleTestCases || []).map((tc, i) => `
      <div class="border border-current/15 p-4 space-y-2.5">
        <div class="flex items-center justify-between font-mono text-[11px] font-bold">
          <span>${escHtml(tc.label || `Example Case ${i + 1}`)}</span>
          <span class="opacity-55">Visible Example</span>
        </div>
        <div class="font-mono text-[11px] opacity-90 bg-black/20 p-3 space-y-1">
          <div><span class="opacity-55">Input:</span> ${escHtml(formatReadableInput(tc.input))}</div>
          <div><span class="opacity-55">Expected Output:</span> <strong>${escHtml(JSON.stringify(tc.expectedOutput))}</strong></div>
        </div>
        ${tc.explanation ? `<p class="text-xs opacity-75 leading-relaxed">${escHtml(tc.explanation)}</p>` : ''}
      </div>
    `).join('');

    const langSelect = document.getElementById('code-lang-selector');
    if (langSelect) langSelect.value = currentLanguage;
    const activeCode = (userCodingCode[currentProblemIndex] && userCodingCode[currentProblemIndex][currentLanguage]) || '';
    if (window.SkillBridgeIDE) {
      window.SkillBridgeIDE.setLanguage(currentLanguage);
      window.SkillBridgeIDE.setValue(activeCode);
      window.SkillBridgeIDE.refresh();
    } else {
      const editorEl = document.getElementById('code-editor');
      if (editorEl) editorEl.value = activeCode;
    }
    updateEditorLineCount();

    const prevProbBtn = document.getElementById('btn-prev-prob');
    const prevLbl = document.getElementById('btn-prev-prob-label');
    const nextProbBtn = document.getElementById('btn-next-prob');
    const nextLbl = document.getElementById('btn-next-prob-label');

    if (prevLbl) prevLbl.textContent = currentProblemIndex === 0 ? 'Back to Q20' : `Problem ${currentProblemIndex}`;
    if (nextLbl) nextLbl.textContent = currentProblemIndex === codingProblems.length - 1 ? 'Review Q1' : `Problem ${currentProblemIndex + 2}`;
    if (prevProbBtn) prevProbBtn.disabled = false;
    if (nextProbBtn) nextProbBtn.disabled = false;

    if (sub) {
      renderExecutionOutput(sub);
    } else {
      window.switchProblemTab('desc');
    }
  }

  window.switchProblemTab = function (tab) {
    ['desc', 'samples', 'output'].forEach(t => {
      const btn = document.getElementById(`ptab-${t}`);
      const panel = document.getElementById(`pview-${t}`);
      if (btn) {
        btn.classList.toggle('font-bold', t === tab);
        btn.classList.toggle('border-b-2', t === tab);
        btn.classList.toggle('border-current', t === tab);
        btn.classList.toggle('opacity-100', t === tab);
        btn.classList.toggle('opacity-60', t !== tab);
      }
      if (panel) panel.classList.toggle('hidden', t !== tab);
    });
  };

  function saveCurrentEditorCode() {
    if (currentProblemIndex < 0) return;
    const val = window.SkillBridgeIDE ? window.SkillBridgeIDE.getValue() : ((document.getElementById('code-editor') || {}).value || '');
    if (!userCodingCode[currentProblemIndex]) userCodingCode[currentProblemIndex] = {};
    userCodingCode[currentProblemIndex][currentLanguage] = val;
  }

  function updateEditorLineCount() {
    const counter = document.getElementById('editor-char-count');
    if (!counter) return;
    const val = window.SkillBridgeIDE ? window.SkillBridgeIDE.getValue() : ((document.getElementById('code-editor') || {}).value || '');
    const lines = val ? val.split('\n').length : 0;
    counter.textContent = `${lines} lines`;
  }

  window.changeLanguage = function () {
    saveCurrentEditorCode();
    const sel = document.getElementById('code-lang-selector');
    currentLanguage = sel ? sel.value : 'javascript';
    const nextCode = (userCodingCode[currentProblemIndex] && userCodingCode[currentProblemIndex][currentLanguage]) || '';
    if (window.SkillBridgeIDE) {
      window.SkillBridgeIDE.setLanguage(currentLanguage);
      window.SkillBridgeIDE.setValue(nextCode);
    } else {
      const editor = document.getElementById('code-editor');
      if (editor) editor.value = nextCode;
    }
    updateEditorLineCount();
  };

  window.loadSampleSolution = function () {
    const prob = codingProblems[currentProblemIndex];
    if (!prob || !prob.solutionCode) return;
    const sol = prob.solutionCode[currentLanguage] || '';
    if (!sol) return;
    if (window.SkillBridgeIDE) {
      window.SkillBridgeIDE.setValue(sol);
    } else {
      const editor = document.getElementById('code-editor');
      if (editor) editor.value = sol;
    }
    saveCurrentEditorCode();
    updateEditorLineCount();
  };

  window.resetCurrentCode = function () {
    const prob = codingProblems[currentProblemIndex];
    if (!prob || !prob.starterCode) return;
    const starter = prob.starterCode[currentLanguage] || '';
    if (window.SkillBridgeIDE) {
      window.SkillBridgeIDE.setValue(starter);
    } else {
      const editor = document.getElementById('code-editor');
      if (editor) editor.value = starter;
    }
    saveCurrentEditorCode();
    updateEditorLineCount();
  };

  window.prevProblemNav = function () {
    if (currentProblemIndex > 0) window.jumpToProblem(currentProblemIndex - 1);
    else window.jumpToMcq(mcqQuestions.length - 1);
  };

  window.nextProblemNav = function () {
    if (currentProblemIndex < codingProblems.length - 1) window.jumpToProblem(currentProblemIndex + 1);
    else window.jumpToMcq(0);
  };

  // -------------------------------------------------------------------------
  // Real-Time Multi-Language Sandbox Execution (Zero Fake Fallbacks)
  // -------------------------------------------------------------------------
  function setSandboxBusy(busy, labelText) {
    const runBtn = document.getElementById('btn-run-sample');
    const subBtn = document.getElementById('btn-submit-prob');
    if (runBtn) runBtn.disabled = busy;
    if (subBtn) subBtn.disabled = busy;
    if (busy) {
      const box = document.getElementById('prob-execution-console');
      if (box) {
        box.innerHTML = `<div class="border border-current/20 p-5 text-center font-mono text-xs space-y-1.5">
          <div class="font-bold">${escHtml(labelText || 'Compiling & Executing Code...')}</div>
          <div class="opacity-60 text-[11px]">Running real ${escHtml(currentLanguage.toUpperCase())} compilation &amp; test evaluation...</div>
        </div>`;
      }
      window.switchProblemTab('output');
    }
  }

  window.runSampleCases = async function () {
    saveCurrentEditorCode();
    const probIdx = currentProblemIndex;
    const prob = codingProblems[probIdx];
    const lang = currentLanguage;
    const code = (userCodingCode[probIdx] && userCodingCode[probIdx][lang]) || '';

    setSandboxBusy(true, 'Running Example Test Cases...');
    try {
      const outcome = await window.SkillBridgeSandbox.runProblemInSandbox(prob, code, lang, false);
      renderExecutionOutput(outcome);
    } finally {
      setSandboxBusy(false);
    }
  };

  window.submitCurrentProblem = async function () {
    saveCurrentEditorCode();
    const probIdx = currentProblemIndex;
    const prob = codingProblems[probIdx];
    const lang = currentLanguage;
    const code = (userCodingCode[probIdx] && userCodingCode[probIdx][lang]) || '';

    setSandboxBusy(true, 'Verifying All 6 Test Cases (3 Example + 3 Hidden)...');
    try {
      const outcome = await window.SkillBridgeSandbox.runProblemInSandbox(prob, code, lang, true);
      problemSubmissions[probIdx] = outcome;

      renderExecutionOutput(outcome);
      renderNavigationHeaders();
      renderActiveCodingProblem();
      updateProgressSummary();
      window.switchProblemTab('output');
    } finally {
      setSandboxBusy(false);
    }
  };

  function renderExecutionOutput(outcome) {
    const box = document.getElementById('prob-execution-console');
    if (!box) return;

    const engineBadge = outcome.engine
      ? `<div class="font-mono text-[10px] opacity-55 pb-1">Sandbox Engine: <strong>${escHtml(outcome.engine)}</strong></div>`
      : '';

    const compileBlock = outcome.compileError
      ? `<div class="border border-rose-500/60 bg-rose-500/10 p-3 space-y-1">
           <div class="font-mono text-[11px] text-rose-400 font-bold">Compiler / Execution Diagnostics</div>
           <pre class="font-mono text-[11px] text-rose-300 whitespace-pre-wrap break-words leading-relaxed">${escHtml(outcome.compileError)}</pre>
         </div>`
      : '';

    const statusHeader = outcome.isFullSubmit
      ? `<div class="border p-3 ${outcome.qualified ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-rose-500/50 bg-rose-500/10'}">
           <div class="flex items-center justify-between font-mono text-xs font-bold gap-2 flex-wrap">
             <span>${outcome.qualified ? 'PASSED — +2 SKILL POINTS EARNED' : '0 POINTS (Need >=2 Example AND >=2 Hidden)'}</span>
             <span>Ex ${outcome.examplePassed}/${outcome.exampleTotal} &bull; Hid ${outcome.hiddenPassed}/${outcome.hiddenTotal}</span>
           </div>
         </div>`
      : `<div class="border border-current/20 p-3 font-mono text-xs flex items-center justify-between">
           <span>Example Tests Check</span>
           <span>${outcome.examplePassed} / ${outcome.exampleTotal} Passed</span>
         </div>`;

    const visibleCards = outcome.visibleResults.map(r => `
      <div class="border border-current/15 p-3 space-y-1.5 text-xs">
        <div class="flex items-center justify-between font-mono text-[11px] font-bold">
          <span>${escHtml(r.label)}</span>
          <span class="${r.passed ? 'text-emerald-400' : 'text-rose-400'}">${r.passed ? 'PASS' : 'FAIL'} (${r.duration}ms)</span>
        </div>
        ${r.error ? `<div class="font-mono text-[11px] text-rose-400 whitespace-pre-wrap break-words">${escHtml(r.error)}</div>` : `
          <div class="font-mono text-[11px] opacity-75">Expected: ${escHtml(JSON.stringify(r.expectedOutput))} | Actual: ${escHtml(JSON.stringify(r.actualOutput))}</div>
        `}
      </div>
    `).join('');

    const hiddenSummary = outcome.isFullSubmit
      ? `<div class="border border-current/15 p-3 space-y-2">
           <div class="flex items-center justify-between font-mono text-xs font-bold">
             <span>Hidden Verification Suite (3 Cases)</span>
             <span class="${outcome.hiddenPassed >= 2 ? 'text-emerald-400' : 'text-rose-400'}">${outcome.hiddenPassed} / ${outcome.hiddenTotal} Passed</span>
           </div>
           <div class="grid grid-cols-3 gap-2">
             ${outcome.hiddenResults.map((hr, idx) => `
               <div class="border border-current/15 px-2 py-1.5 font-mono text-[10px] text-center ${hr.passed ? 'text-emerald-400' : 'text-rose-400'}">
                 Hidden #${idx + 1}: ${hr.passed ? 'PASS' : 'FAIL'}
               </div>
             `).join('')}
           </div>
         </div>`
      : '';

    box.innerHTML = engineBadge + statusHeader + compileBlock + visibleCards + hiddenSummary;
  }

  // -------------------------------------------------------------------------
  // Final Submission, Exact 20-Point Calibration & Full Post-Test Review
  // -------------------------------------------------------------------------
  window.submitEntireExam = async function (isAutoTimeout) {
    if (isSubmitting) return;
    isSubmitting = true;
    saveCurrentEditorCode();
    stopTimersAndProctoring();

    const bottomSubBtn = document.getElementById('bottom-submit-btn');
    if (bottomSubBtn) {
      bottomSubBtn.disabled = true;
      bottomSubBtn.textContent = 'Evaluating Submissions...';
    }

    // Evaluate any coding problems not yet explicitly verified using the real sandbox runner
    for (let idx = 0; idx < codingProblems.length; idx++) {
      if (!problemSubmissions[idx]) {
        const prob = codingProblems[idx];
        const lang = (idx === currentProblemIndex) ? currentLanguage : 'javascript';
        const code = (userCodingCode[idx] && userCodingCode[idx][lang]) || '';
        problemSubmissions[idx] = await window.SkillBridgeSandbox.runProblemInSandbox(prob, code, lang, true);
      }
    }

    // 1. MCQs: 1 point per 2 correct answers, no negative marking (max 10)
    let mcqCorrect = 0;
    const mcqReview = mcqQuestions.map((q, i) => {
      const picked = userMcqAnswers[i];
      const isCorrect = picked === q.answer;
      if (isCorrect) mcqCorrect++;
      return {
        index: i + 1,
        question: q.question,
        options: q.options,
        correctAnswer: q.answer,
        userAnswer: picked,
        isCorrect,
        difficulty: q.difficulty,
        platform: q.platform,
        explanation: q.explanation
      };
    });
    const mcqPoints = Math.floor(mcqCorrect / 2); // 0..10

    // 2. Coding Problems: +2 pts iff examplePassed >= 2 && hiddenPassed >= 2 (max 10)
    let codingQualifiedCount = 0;
    let codingPoints = 0;
    const codingReview = codingProblems.map((prob, idx) => {
      const sub = problemSubmissions[idx];
      if (sub.qualified) {
        codingQualifiedCount++;
        codingPoints += 2;
      }
      return {
        index: idx + 1,
        title: prob.title,
        difficulty: prob.difficulty,
        platform: prob.platform,
        description: prob.description,
        examplePassed: sub.examplePassed,
        exampleTotal: sub.exampleTotal,
        hiddenPassed: sub.hiddenPassed,
        hiddenTotal: sub.hiddenTotal,
        qualified: sub.qualified,
        points: sub.points,
        userLanguage: sub.language,
        userCode: sub.code,
        solutionCode: prob.solutionCode,
        allResults: sub.results
      };
    });

    const totalEarned = mcqPoints + codingPoints; // Max 20 points
    let previousScore = 0;
    let newCumulativeScore = totalEarned;

    if (window.SkillBridgeStore) {
      const student = window.SkillBridgeStore.getCurrentStudent();
      previousScore = (student && student.skills && typeof student.skills[selectedSkill] === 'number')
        ? student.skills[selectedSkill]
        : 0;
      window.SkillBridgeStore.addSkillScore(selectedSkill, totalEarned);
      const updated = window.SkillBridgeStore.getCurrentStudent();
      newCumulativeScore = (updated && updated.skills && updated.skills[selectedSkill]) || (previousScore + totalEarned);

      window.SkillBridgeStore.saveAssessmentResult({
        domain: selectedSkill,
        earnedPoints: totalEarned,
        mcqCorrect,
        mcqPoints,
        codingQualifiedCount,
        codingPoints,
        previousScore,
        newScore: newCumulativeScore,
        timeUsedSeconds: 3600 - examSeconds,
        timedOut: Boolean(isAutoTimeout)
      });
    }

    latestReviewData = { mcqReview, codingReview };
    currentReviewFilter = 'all';

    // Switch Views cleanly
    document.getElementById('exam-header').classList.add('hidden');
    document.getElementById('exam-view').classList.add('hidden');
    document.getElementById('sb-global-header').classList.remove('hidden');
    document.getElementById('result-view').classList.remove('hidden');

    document.getElementById('result-skill-badge').textContent = selectedSkill;
    document.getElementById('result-earned-val').textContent = `+${totalEarned} / 20`;
    document.getElementById('result-score-val').textContent = `${newCumulativeScore} pts (prev ${previousScore})`;
    document.getElementById('result-grade-text').textContent = isAutoTimeout
      ? 'Time expired — responses automatically scored and saved to your Skill Vector.'
      : `Earned +${totalEarned} verified skill points added to ${selectedSkill}.`;

    document.getElementById('res-mcq-score').textContent = `+${mcqPoints} / 10 pts`;
    document.getElementById('res-mcq-breakdown').textContent = `${mcqCorrect} of ${mcqQuestions.length} answered correctly (+1 pt per 2 correct, no negative marking)`;
    document.getElementById('res-lab-score').textContent = `+${codingPoints} / 10 pts`;
    document.getElementById('res-lab-breakdown').textContent = `${codingQualifiedCount} of ${codingProblems.length} passed (+2 pts per problem with >=2 Example & >=2 Hidden)`;

    renderPostTestReview('all');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  window.setReviewFilter = function (filter) {
    currentReviewFilter = filter;
    document.querySelectorAll('#review-filter-tabs .cat-pill').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.rf === filter);
    });
    renderPostTestReview(filter);
  };

  function renderPostTestReview(filter) {
    const container = document.getElementById('review-container');
    if (!container || !latestReviewData) return;

    const letters = ['A', 'B', 'C', 'D'];
    let html = '';

    if (filter === 'all' || filter === 'mcqs') {
      html += latestReviewData.mcqReview.map(item => {
        const userTxt = item.userAnswer !== undefined ? `${letters[item.userAnswer]}. ${item.options[item.userAnswer]}` : 'Unanswered';
        const correctTxt = `${letters[item.correctAnswer]}. ${item.options[item.correctAnswer]}`;
        return `
          <div class="sb-exam-stage-box p-5 space-y-3">
            <div class="flex items-center justify-between gap-2 flex-wrap border-b border-current/12 pb-2.5">
              <div class="flex items-center gap-2">
                <span class="font-mono font-bold text-xs">MCQ ${item.index}</span>
                <span class="sb-opp-tag">${escHtml(item.difficulty)}</span>
              </div>
              <span class="font-mono text-xs font-bold ${item.isCorrect ? 'text-emerald-400' : 'text-rose-400'}">
                ${item.isCorrect ? 'CORRECT' : (item.userAnswer === undefined ? 'UNANSWERED' : 'INCORRECT')}
              </span>
            </div>
            <p class="text-sm font-medium whitespace-pre-line">${escHtml(item.question)}</p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
              <div class="border border-current/15 p-3">
                <span class="font-mono text-[10px] uppercase opacity-55 block mb-1">Your Answer</span>
                <span class="${item.isCorrect ? 'text-emerald-400' : 'text-rose-400'} font-medium">${escHtml(userTxt)}</span>
              </div>
              <div class="border border-emerald-500/35 p-3">
                <span class="font-mono text-[10px] uppercase opacity-55 block mb-1">Correct Answer</span>
                <span class="text-emerald-400 font-medium">${escHtml(correctTxt)}</span>
              </div>
            </div>
            ${item.explanation ? `<p class="text-xs opacity-65 pt-1"><strong>Explanation:</strong> ${escHtml(item.explanation)}</p>` : ''}
          </div>
        `;
      }).join('');
    }

    if (filter === 'all' || filter === 'coding') {
      html += latestReviewData.codingReview.map(prob => {
        const refLang = (prob.solutionCode && prob.solutionCode[prob.userLanguage]) ? prob.userLanguage : 'javascript';
        const refCode = (prob.solutionCode && prob.solutionCode[refLang]) || '';
        const allTestsHtml = (prob.allResults || []).map(tc => `
          <div class="border border-current/12 p-2.5 font-mono text-[11px] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span class="font-bold">${escHtml(tc.label)}</span>
              <span class="opacity-55 ml-2">${tc.isHidden ? '(Hidden)' : '(Example)'}</span>
              <div class="opacity-70 mt-0.5">In: ${escHtml(JSON.stringify(tc.input))} &rarr; Exp: ${escHtml(JSON.stringify(tc.expectedOutput))}</div>
            </div>
            <span class="${tc.passed ? 'text-emerald-400' : 'text-rose-400'} font-bold shrink-0">${tc.passed ? 'PASS' : 'FAIL'}</span>
          </div>
        `).join('');

        return `
          <div class="sb-exam-stage-box p-6 space-y-4">
            <div class="flex items-center justify-between gap-3 flex-wrap border-b border-current/12 pb-3">
              <div class="flex items-center gap-2.5 flex-wrap">
                <span class="font-mono font-bold text-xs">CODING P${prob.index}</span>
                <span class="font-display font-bold text-sm">${escHtml(prob.title)}</span>
              </div>
              <span class="font-mono text-xs font-bold ${prob.qualified ? 'text-emerald-400' : 'text-rose-400'}">
                +${prob.points} pts (${prob.examplePassed}/${prob.exampleTotal} Example &bull; ${prob.hiddenPassed}/${prob.hiddenTotal} Hidden)
              </span>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <span class="font-mono text-[10px] uppercase opacity-60 block">Your Submitted Code (${escHtml(prob.userLanguage)})</span>
                <pre class="sb-code-surface p-3 text-[11px] font-mono overflow-x-auto leading-relaxed">${escHtml(prob.userCode || '// No code submitted')}</pre>
              </div>
              <div class="space-y-1.5">
                <span class="font-mono text-[10px] uppercase opacity-60 block text-emerald-400">Reference Solution (${escHtml(refLang)})</span>
                <pre class="sb-code-surface p-3 text-[11px] font-mono overflow-x-auto leading-relaxed">${escHtml(refCode)}</pre>
              </div>
            </div>

            <div class="space-y-1.5 pt-2">
              <span class="font-mono text-[10px] uppercase opacity-60 block">All Test Cases (3 Example + 3 Hidden)</span>
              <div class="space-y-1.5">${allTestsHtml}</div>
            </div>
          </div>
        `;
      }).join('');
    }

    container.innerHTML = html;
  }

  // -------------------------------------------------------------------------
  // Exit Modal Controls
  // -------------------------------------------------------------------------
  window.confirmExit = function () {
    const m = document.getElementById('exit-modal');
    if (m) m.classList.remove('hidden');
  };

  window.closeExitModal = function () {
    const m = document.getElementById('exit-modal');
    if (m) m.classList.add('hidden');
  };

  window.proceedExit = function () {
    isExiting = true;
    stopTimersAndProctoring();
    window.closeExitModal();
    document.getElementById('exam-header').classList.add('hidden');
    document.getElementById('exam-view').classList.add('hidden');
    document.getElementById('sb-global-header').classList.remove('hidden');
    document.getElementById('setup-view').classList.remove('hidden');
    renderBanStatusBanner();
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  window.SkillBridgeAssessmentInit = init;
  window.SkillBridgeAssessmentCleanup = stopTimersAndProctoring;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
