/**
 * SkillBridge — Unified Application Navigation v7.1
 * Refined Spacious Header with Architectural Vector Brand Mark & Role Locking
 * Enterprise Academic & Industry Collaboration Platform
 */
(function (window) {
  'use strict';

  function getRootPath() {
    const path = window.location.pathname.toLowerCase().replace(/\\/g, '/');
    if (path.includes('/student_interface') ||
      path.includes('/company_interface') ||
      path.includes('/institute_interface') ||
      path.includes('/opportunity_interface') ||
      path.includes('/assessment_interface')) {
      return '../';
    }
    return './';
  }

  function getBrandLogoSvg() {
    return `
      <div class="relative w-8 h-8 flex items-center justify-center bg-[#0d121f] border border-white/[0.12] group-hover:border-indigo-400/60 rounded-[4px]">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M2 19H22" stroke="url(#sb-logo-grad)" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M4 19V11C4 7.68629 6.68629 5 10 5H14C17.3137 5 20 7.68629 20 11V19" stroke="url(#sb-logo-grad)" stroke-width="2" stroke-linecap="round"/>
          <path d="M8 19V12M16 19V12" stroke="url(#sb-logo-grad)" stroke-width="1.6" stroke-dasharray="2 2"/>
          <circle cx="12" cy="5" r="2" fill="#38bdf8"/>
          <defs>
            <linearGradient id="sb-logo-grad" x1="2" y1="5" x2="22" y2="19" gradientUnits="userSpaceOnUse">
              <stop stop-color="#818cf8"/>
              <stop offset="0.5" stop-color="#c084fc"/>
              <stop offset="1" stop-color="#38bdf8"/>
            </linearGradient>
          </defs>
        </svg>
      </div>
      <span class="text-[16px] font-bold tracking-tight text-white font-sans">Skill<span class="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-cyan-300">Bridge</span></span>
    `;
  }

  function checkIsCurrent(href, currentPath) {
    if (!href) return false;
    const cleanHref = href.toLowerCase().replace('../', '').replace('./', '');
    const cleanCurrent = currentPath.toLowerCase().replace(/\\/g, '/');
    
    if (cleanCurrent.endsWith(cleanHref) || cleanCurrent.includes('/' + cleanHref)) {
      return true;
    }
    
    const currentFile = cleanCurrent.split('/').pop() || 'index.html';
    const targetFile = cleanHref.split('/').pop() || '';
    
    // In Opportunity interface, any opportunity page highlights Opportunities
    if (cleanCurrent.includes('/opportunity_interface/') && cleanHref.includes('opportunity_interface')) {
      return true;
    }

    if (targetFile && targetFile !== 'index.html' && currentFile === targetFile) {
      return true;
    }
    
    if (targetFile === 'index.html' && currentFile === 'index.html') {
      const targetDir = cleanHref.split('/')[0] || '';
      const currentParts = cleanCurrent.split('/');
      const currentDir = currentParts.length >= 2 ? currentParts[currentParts.length - 2] : '';
      return targetDir === currentDir;
    }
    
    return false;
  }

  let isInitializingHeader = false;

  function initHeader() {
    if (!window.SkillBridgeStore) return;
    if (isInitializingHeader) return;
    isInitializingHeader = true;

    try {
      // Stable header adoption: Never destroy an existing header, claim and enhance it
      let headerEl = document.getElementById('sb-global-header') || document.querySelector('body > header');
      if (!headerEl) {
        headerEl = document.createElement('header');
        headerEl.id = 'sb-global-header';
        headerEl.className = 'sticky top-0 z-50 w-full h-16 border-b border-white/[0.08] bg-[#080e1c]/90 backdrop-blur-md';
        if (document.body) document.body.prepend(headerEl);
      } else {
        headerEl.id = 'sb-global-header';
        headerEl.classList.add('sticky', 'top-0', 'z-50', 'w-full');
        if (!document.body || !document.body.classList.contains('sb-mono-dash')) {
          headerEl.classList.add('h-16');
        }
      }

      const rootPath = getRootPath();
      const currentPath = window.location.pathname.toLowerCase().replace(/\\/g, '/');

      // Context-aware role detection: Lock persona to the active workspace directory
      let requiredRole = null;
      if (currentPath.includes('/student_interface/') || currentPath.includes('/opportunity_interface/') || currentPath.includes('/assessment_interface/')) {
        requiredRole = 'student';
      } else if (currentPath.includes('/company_interface/')) {
        requiredRole = 'company';
      } else if (currentPath.includes('/institute_interface/')) {
        requiredRole = 'institute';
      }

      let user = window.SkillBridgeStore.getCurrentUser();
      // If active workspace requires a specific persona and the stored persona does not match, auto-sync
      if (requiredRole && (!user || user.role !== requiredRole)) {
        user = window.SkillBridgeStore.setCurrentRole(requiredRole);
      }
      if (!user) {
        user = {
          id: 'std_rahul', name: 'Rahul Sharma', role: 'student', college: 'Apex Institute of Technology',
          avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&auto=format&fit=crop&q=80'
        };
      }

      const activeFile = currentPath.split('/').pop() || 'index.html';
      const hasNav = headerEl.querySelector('nav') !== null;
      const roleMatches = headerEl.getAttribute('data-sb-role') === user.role;

      // In-Place Update: If header has nav and matching role, preserve DOM nodes to eliminate flicker
      if (hasNav && roleMatches && headerEl.children.length > 0) {
        headerEl.setAttribute('data-sb-role', user.role);
        headerEl.setAttribute('data-sb-user', user.id);
        headerEl.setAttribute('data-sb-page', activeFile);

        const profileLink = headerEl.querySelector('a[title*="Profile"]');
        if (profileLink) {
          profileLink.title = `View Your Profile (${user.name})`;
          const img = profileLink.querySelector('img');
          if (img && user.avatar && img.src !== user.avatar) img.src = user.avatar;
          const nameSpan = profileLink.querySelector('span.text-xs, span.font-medium');
          if (nameSpan && nameSpan.textContent !== user.name) nameSpan.textContent = user.name;
        }
      } else {
        headerEl.setAttribute('data-sb-role', user.role);
        headerEl.setAttribute('data-sb-user', user.id);
        headerEl.setAttribute('data-sb-page', activeFile);

        function linkHtml(href, label, icon) {
          const active = checkIsCurrent(href, currentPath);
          const activeClass = 'sb-nav-link active text-indigo-200 bg-indigo-500/15 border border-indigo-500/40 font-semibold rounded-[4px]';
          const inactiveClass = 'sb-nav-link text-slate-400 border border-transparent font-medium rounded-[4px]';
          return `
            <a href="${rootPath}${href}" class="flex items-center gap-1.5 px-3.5 py-1.5 lg:px-4 lg:py-2 text-xs tracking-tight ${active ? activeClass : inactiveClass}">
              ${icon ? `<span class="material-symbols-outlined text-[16px]">${icon}</span>` : ''}
              <span>${label}</span>
            </a>
          `;
        }

        let roleLinks = '';
        let roleBadge = '';
        let profileHref = `${rootPath}Student_Interface/Profile_Interface.html`;

        if (user.role === 'student') {
          profileHref = `${rootPath}Student_Interface/Profile_Interface.html`;
          roleBadge = `<span class="sb-badge sb-badge-blue text-[11px]"><span class="w-1.5 h-1.5 rounded-full bg-blue-400"></span>Student</span>`;
          roleLinks = `
            ${linkHtml('Student_Interface/Portal-Dashboard.html', 'Dashboard', 'space_dashboard')}
            ${linkHtml('Student_Interface/Skills_Overview.html', 'Skill Matrix', 'psychology')}
            ${linkHtml('Opportunity_Interface/Opportunities_Interface.html', 'Opportunities', 'work')}
            ${linkHtml('Assessment_Interface/index.html', 'Assessments', 'quiz')}
            ${linkHtml('Student_Interface/My_Applications.html', 'Applications', 'assignment')}
            ${linkHtml('Student_Interface/Activities_Interface.html', 'Activities', 'code_blocks')}
          `;
        } else if (user.role === 'company') {
          profileHref = `${rootPath}Company_Interface/profile.html`;
          roleBadge = `<span class="sb-badge sb-badge-emerald text-[11px]"><span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>Company</span>`;
          roleLinks = `
            ${linkHtml('Company_Interface/index.html', 'Dashboard', 'space_dashboard')}
            ${linkHtml('Company_Interface/opportunities.html', 'Listings', 'post_add')}
            ${linkHtml('Company_Interface/applicants.html', 'Candidates', 'groups')}
            ${linkHtml('Company_Interface/shortlisted.html', 'Shortlisted', 'verified')}
            ${linkHtml('Company_Interface/connections.html', 'Partners', 'hub')}
          `;
        } else if (user.role === 'institute') {
          profileHref = `${rootPath}Institute_Interface/profile.html`;
          roleBadge = `<span class="sb-badge sb-badge-amber text-[11px]"><span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span>Institute</span>`;
          roleLinks = `
            ${linkHtml('Institute_Interface/index.html', 'Overview', 'bar_chart')}
            ${linkHtml('Institute_Interface/verifications.html', 'Verifications', 'verified_user')}
            ${linkHtml('Institute_Interface/skill-overview.html', 'Skill Analytics', 'psychology')}
            ${linkHtml('Institute_Interface/department-performance.html', 'Departments', 'domain')}
            ${linkHtml('Institute_Interface/opportunities.html', 'Placement Drives', 'work')}
            ${linkHtml('Institute_Interface/connections.html', 'Partners', 'hub')}
          `;
        }

        const avatarUrl = user.avatar || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&auto=format&fit=crop&q=80';

        headerEl.innerHTML = `
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6 text-sm font-sans">
            
            <!-- Left: Brand Logo -->
            <div class="flex items-center gap-3.5 flex-shrink-0">
              <a href="${rootPath}index.html" class="flex items-center gap-2.5 group hover:opacity-90">
                ${getBrandLogoSvg()}
              </a>
            </div>

            <!-- Center: Spacious Role Navigation Links -->
            <nav class="hidden md:flex items-center gap-1.5 lg:gap-2">
              ${roleLinks}
            </nav>

            <!-- Right: Active Identity Capsule & Logout (No Switch Role when logged in) -->
            <div class="flex items-center gap-3 flex-shrink-0">
              
              <!-- User Profile Identity Capsule -->
              <a href="${profileHref}" class="flex items-center gap-2.5 px-3 py-1.5 bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/[0.2] rounded-[4px] group" title="View Your Profile (${user.name})">
                <img src="${avatarUrl}" alt="${user.name}" width="24" height="24" loading="eager" class="w-6 h-6 object-cover rounded-[3px] border border-white/[0.1] group-hover:border-indigo-400/60">
                <span class="hidden lg:block text-xs font-medium text-slate-200 group-hover:text-white">${user.name}</span>
              </a>

              <!-- Exit / Logout -->
              <a href="${rootPath}index.html" class="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-[4px] border border-transparent flex items-center justify-center" title="Exit to Portal Gateway">
                <span class="material-symbols-outlined text-[19px]">logout</span>
              </a>

              <!-- Mobile Menu Trigger -->
              <button id="sb-mobile-toggle" class="md:hidden p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-[4px] border border-transparent">
                <span class="material-symbols-outlined text-[20px]">menu</span>
              </button>
            </div>
          </div>

          <!-- Mobile Dropdown Navigation -->
          <div id="sb-mobile-menu" class="hidden md:hidden border-t border-white/[0.08] bg-[#090d18]/95 backdrop-blur-md px-4 py-3 space-y-1">
            ${roleLinks}
            <div class="pt-2 mt-2 border-t border-white/[0.08]">
              <a href="${profileHref}" class="flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:text-white rounded-[4px]">
                <span class="material-symbols-outlined text-[18px]">account_circle</span>
                <span>Profile & Account</span>
              </a>
            </div>
          </div>
        `;
      }

    // Attach instant tab active feedback & smooth page exit transitions
    attachNavTransitions(headerEl);

    injectRoleSwitcherModal(rootPath, user);

    const mobileToggle = document.getElementById('sb-mobile-toggle');
    const mobileMenu = document.getElementById('sb-mobile-menu');
    if (mobileToggle && mobileMenu && !mobileToggle._hasSbListener) {
      mobileToggle._hasSbListener = true;
      mobileToggle.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
      });
    }
  } finally {
    isInitializingHeader = false;
  }
}

  function injectRoleSwitcherModal(rootPath, currentUser) {
    let modal = document.getElementById('sb-role-modal');
    if (modal) modal.remove();

    modal = document.createElement('div');
    modal.id = 'sb-role-modal';
    modal.className = 'sb-modal-backdrop hidden';
    modal.innerHTML = `
      <div class="sb-modal-content p-6 space-y-5 rounded-[8px]" style="max-width: 520px;">
        <div class="flex items-center justify-between border-b border-white/[0.1] pb-3">
          <div>
            <h3 class="text-base font-bold text-white">Switch Active Workspace</h3>
            <p class="text-xs text-slate-400">Select any actor persona to explore the verified collaboration workflow.</p>
          </div>
          <button onclick="document.getElementById('sb-role-modal').classList.add('hidden')" class="text-slate-400 hover:text-white p-1 rounded-[4px]">
            <span class="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div class="grid grid-cols-1 gap-2.5">
          <!-- Student: Rahul -->
          <button onclick="window.SkillBridgeNav.switchUser('student@gmail.com', 'student', '${rootPath}Student_Interface/Portal-Dashboard.html')" class="sb-card p-3.5 flex items-center gap-3 text-left hover:border-white/[0.2] rounded-[6px] transition">
            <img src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&auto=format&fit=crop&q=80" class="w-10 h-10 object-cover rounded-[4px] border border-white/[0.1]" alt="Rahul Sharma">
            <div class="flex-1">
              <div class="flex items-center gap-2">
                <span class="text-xs font-semibold text-white">Rahul Sharma</span>
                <span class="sb-badge sb-badge-blue">Student (CSE)</span>
              </div>
              <p class="text-[11px] text-slate-400">Apex Institute of Technology &bull; Java &amp; Backend Track</p>
            </div>
            <span class="material-symbols-outlined text-slate-400 text-sm">arrow_forward</span>
          </button>

          <!-- Student: Priya -->
          <button onclick="window.SkillBridgeNav.switchUser('priya.patel@apexuniv.edu', 'student', '${rootPath}Student_Interface/Portal-Dashboard.html')" class="sb-card p-3.5 flex items-center gap-3 text-left hover:border-white/[0.2] rounded-[6px] transition">
            <img src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=100&auto=format&fit=crop&q=80" class="w-10 h-10 object-cover rounded-[4px] border border-white/[0.1]" alt="Priya Patel">
            <div class="flex-1">
              <div class="flex items-center gap-2">
                <span class="text-xs font-semibold text-white">Priya Patel</span>
                <span class="sb-badge sb-badge-blue">Student (IT)</span>
              </div>
              <p class="text-[11px] text-slate-400">Apex Institute of Technology &bull; Full Stack &amp; React Track</p>
            </div>
            <span class="material-symbols-outlined text-slate-400 text-sm">arrow_forward</span>
          </button>

          <!-- Company: ABC Tech -->
          <button onclick="window.SkillBridgeNav.switchUser('company@gmail.com', 'company', '${rootPath}Company_Interface/index.html')" class="sb-card p-3.5 flex items-center gap-3 text-left hover:border-white/[0.2] rounded-[6px] transition">
            <div class="w-10 h-10 bg-white/[0.04] border border-white/[0.1] rounded-[4px] flex items-center justify-center text-emerald-400">
              <span class="material-symbols-outlined text-[20px]">corporate_fare</span>
            </div>
            <div class="flex-1">
              <div class="flex items-center gap-2">
                <span class="text-xs font-semibold text-white">ABC Tech Corp</span>
                <span class="sb-badge sb-badge-emerald">Hiring Partner</span>
              </div>
              <p class="text-[11px] text-slate-400">Corporate Recruitment &bull; Minimum Skill Gating</p>
            </div>
            <span class="material-symbols-outlined text-slate-400 text-sm">arrow_forward</span>
          </button>

          <!-- Institute: Apex Institute of Technology -->
          <button onclick="window.SkillBridgeNav.switchUser('institute@gmail.com', 'institute', '${rootPath}Institute_Interface/index.html')" class="sb-card p-3.5 flex items-center gap-3 text-left hover:border-white/[0.2] rounded-[6px] transition">
            <div class="w-10 h-10 bg-white/[0.04] border border-white/[0.1] rounded-[4px] flex items-center justify-center text-amber-400">
              <span class="material-symbols-outlined text-[20px]">account_balance</span>
            </div>
            <div class="flex-1">
              <div class="flex items-center gap-2">
                <span class="text-xs font-semibold text-white">Apex Institute of Technology</span>
                <span class="sb-badge sb-badge-amber">Academic Institute</span>
              </div>
              <p class="text-[11px] text-slate-400">Placement Cell &bull; Cohort Skill Readiness</p>
            </div>
            <span class="material-symbols-outlined text-slate-400 text-sm">arrow_forward</span>
          </button>
        </div>

        <div class="pt-2 border-t border-white/[0.1] flex items-center justify-between text-xs text-slate-400">
          <span>Active Role: <strong class="text-white capitalize">${currentUser ? currentUser.role : 'Student'}</strong></span>
          <a href="${rootPath}index.html" class="text-indigo-400 hover:text-indigo-300 hover:underline">View Public Gateway</a>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  function attachNavTransitions(header) {
    if (!header) return;
    const currentPath = window.location.pathname.toLowerCase().replace(/\\/g, '/');

    header.querySelectorAll('nav a').forEach(link => {
      link.classList.add('sb-nav-link');
      const href = link.getAttribute('href') || '';
      const isCurrent = checkIsCurrent(href, currentPath);

      const isMonoDash = document.body && document.body.classList.contains('sb-mono-dash');

      // Actively synchronize active class on initial load
      if (isMonoDash) {
        link.classList.toggle('active', isCurrent);
        link.classList.remove('bg-indigo-500/15', 'border-indigo-500/40', 'text-indigo-200', 'text-slate-400', 'border-transparent');
      } else if (isCurrent) {
        link.classList.add('active', 'bg-indigo-500/15', 'border-indigo-500/40', 'font-semibold', 'text-indigo-200');
        link.classList.remove('text-slate-400', 'border-transparent');
      } else {
        link.classList.remove('active', 'bg-indigo-500/15', 'border-indigo-500/40', 'font-semibold', 'text-indigo-200');
        link.classList.add('text-slate-400', 'border-transparent', 'font-medium');
      }

      if (link._hasTransitionHandler) return;
      link._hasTransitionHandler = true;

      // Prefetch target HTML on hover/pointerenter for instant navigation
      link.addEventListener('pointerenter', () => {
        const targetHref = link.getAttribute('href');
        if (!targetHref || targetHref === '#' || targetHref.startsWith('javascript:') || checkIsCurrent(targetHref, window.location.pathname.toLowerCase().replace(/\\/g, '/'))) return;
        const absUrl = new URL(targetHref, window.location.href).href;
        prefetchUrl(absUrl);
      }, { passive: true });

      link.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target === '_blank') return;
        const targetHref = link.getAttribute('href');
        if (!targetHref || targetHref === '#' || targetHref.startsWith('javascript:')) return;

        // If clicking the current tab, ignore to prevent redundant reload/flicker
        const activePath = window.location.pathname.toLowerCase().replace(/\\/g, '/');
        if (checkIsCurrent(targetHref, activePath)) {
          e.preventDefault();
          return;
        }

        // Instant active tab visual response without redundant blur/exit flicker
        if (isMonoDash) {
          header.querySelectorAll('nav a').forEach(other => other.classList.remove('active'));
          link.classList.add('active');
        } else {
          header.querySelectorAll('nav a').forEach(other => {
            other.classList.remove('active', 'bg-indigo-500/15', 'border-indigo-500/40', 'font-semibold', 'text-indigo-200');
            other.classList.add('text-slate-400', 'border-transparent', 'font-medium');
          });
          link.classList.add('active', 'bg-indigo-500/15', 'border-indigo-500/40', 'font-semibold', 'text-indigo-200');
          link.classList.remove('text-slate-400', 'border-transparent');
        }
      });
    });
  }

  // =========================================================================
  // UNIFIED PERSISTENT HEADER SOFT-ROUTER (MONOCHROME STUDENT PORTAL)
  // Keeps #sb-global-header, #rb-squares-bg & floating widgets stationary
  // while smoothly transitioning <main> & modals across Student pages.
  // =========================================================================
  const MONO_STUDENT_PAGES = new Set([
    '/student_interface/portal-dashboard.html',
    '/student_interface/skills_overview.html',
    '/student_interface/my_applications.html',
    '/student_interface/activities_interface.html',
    '/student_interface/profile_interface.html',
    '/opportunity_interface/opportunities_interface.html',
    '/opportunity_interface/opportunity-details.html',
    '/assessment_interface/index.html'
  ]);

  const MONO_INSTITUTE_PAGES = new Set([
    '/institute_interface/index.html',
    '/institute_interface/students.html',
    '/institute_interface/verifications.html',
    '/institute_interface/skill-overview.html',
    '/institute_interface/department-performance.html',
    '/institute_interface/opportunities.html',
    '/institute_interface/connections.html',
    '/institute_interface/profile.html'
  ]);

  const MONO_COMPANY_PAGES = new Set([
    '/company_interface/index.html',
    '/company_interface/opportunities.html',
    '/company_interface/applicants.html',
    '/company_interface/shortlisted.html',
    '/company_interface/connections.html',
    '/company_interface/jobs.html',
    '/company_interface/internships.html',
    '/company_interface/workshops.html',
    '/company_interface/assessments.html',
    '/company_interface/offers.html',
    '/company_interface/messages.html',
    '/company_interface/settings.html',
    '/company_interface/profile.html'
  ]);

  const htmlFetchCache = new Map();
  const knownCssUrls = new Set();
  const knownScriptUrls = new Set();
  const pageCleanups = new Set();
  let pageAbortController = typeof AbortController !== 'undefined' ? new AbortController() : null;
  let activeNavSeq = 0;
  let activeLeaveAnim = null;
  let activeEnterAnim = null;
  let softRouterBooted = false;

  function normalizeMonoPath(pathname) {
    let p = String(pathname || '').toLowerCase().replace(/\\/g, '/');
    if (p.endsWith('/assessment_interface') || p.endsWith('/assessment_interface/')) {
      return '/assessment_interface/index.html';
    }
    if (p.endsWith('/institute_interface') || p.endsWith('/institute_interface/')) {
      return '/institute_interface/index.html';
    }
    if (p.endsWith('/company_interface') || p.endsWith('/company_interface/')) {
      return '/company_interface/index.html';
    }
    return p;
  }

  function isMonoPortalUrl(urlObj) {
    if (!urlObj || !window.location.protocol.startsWith('http')) return false;
    if (urlObj.origin !== window.location.origin) return false;
    if (!document.body || !document.body.classList.contains('sb-mono-dash')) return false;
    const currPath = normalizeMonoPath(window.location.pathname);
    const nextPath = normalizeMonoPath(urlObj.pathname);
    if (MONO_STUDENT_PAGES.has(currPath)) return MONO_STUDENT_PAGES.has(nextPath);
    if (MONO_INSTITUTE_PAGES.has(currPath)) return MONO_INSTITUTE_PAGES.has(nextPath);
    if (MONO_COMPANY_PAGES.has(currPath)) return MONO_COMPANY_PAGES.has(nextPath);
    return false;
  }

  function seedKnownAssets() {
    document.querySelectorAll('link[rel="stylesheet"][href]').forEach(el => {
      try { knownCssUrls.add(new URL(el.getAttribute('href'), window.location.href).href); } catch (_) {}
    });
    document.querySelectorAll('script[src]').forEach(el => {
      try { knownScriptUrls.add(new URL(el.getAttribute('src'), window.location.href).href); } catch (_) {}
    });
  }

  function fetchPageHtml(absUrl) {
    if (htmlFetchCache.has(absUrl)) return htmlFetchCache.get(absUrl);
    const p = fetch(absUrl, { credentials: 'same-origin' }).then(res => {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.text();
    }).catch(err => {
      htmlFetchCache.delete(absUrl);
      throw err;
    });
    htmlFetchCache.set(absUrl, p);
    return p;
  }

  function prefetchUrl(absUrl) {
    try {
      const u = new URL(absUrl, window.location.href);
      if (isMonoPortalUrl(u)) {
        fetchPageHtml(u.href).catch(() => {});
        return;
      }
      if (!window._sbPrefetchedUrls) window._sbPrefetchedUrls = new Set();
      if (window._sbPrefetchedUrls.has(u.href)) return;
      window._sbPrefetchedUrls.add(u.href);
      if (window.location.protocol.startsWith('http')) {
        const pf = document.createElement('link');
        pf.rel = 'prefetch';
        pf.as = 'document';
        pf.href = u.href;
        document.head.appendChild(pf);
      }
    } catch (_) {}
  }

  function isChromeOrAssetNode(node) {
    if (!node || node.nodeType !== 1) return true;
    const tag = node.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LINK') return true;
    const id = node.id;
    return id === 'rb-squares-bg' ||
           id === 'sb-global-header' ||
           id === 'sb-profile-widget-wrap' ||
           id === 'sb-theme-widget-wrap' ||
           id === 'sb-role-modal';
  }

  function ensureViewStage() {
    let stage = document.getElementById('sb-view-stage');
    if (stage) return stage;
    const header = document.getElementById('sb-global-header');
    if (!document.body || !header) return null;

    stage = document.createElement('div');
    stage.id = 'sb-view-stage';
    stage.className = 'sb-view-stage';

    const toMove = [];
    Array.from(document.body.children).forEach(child => {
      if (!isChromeOrAssetNode(child)) toMove.push(child);
    });
    header.insertAdjacentElement('afterend', stage);
    toMove.forEach(el => stage.appendChild(el));
    return stage;
  }

  function syncPersistentChrome(targetUrl, targetTitle) {
    if (targetTitle) document.title = targetTitle;
    const header = document.getElementById('sb-global-header');
    const targetPath = normalizeMonoPath(targetUrl.pathname);
    const targetFile = targetPath.split('/').pop() || 'index.html';

    if (header) {
      header.classList.remove('hidden');
      header.setAttribute('data-sb-page', targetFile);
      header.querySelectorAll('nav a.sb-nav-link').forEach(link => {
        const href = link.getAttribute('href') || '';
        link.classList.toggle('active', checkIsCurrent(href, targetPath));
      });
    }

    const mobileMenu = document.getElementById('sb-mobile-menu');
    if (mobileMenu) {
      mobileMenu.classList.add('hidden');
      mobileMenu.querySelectorAll('a').forEach(a => {
        const isCurr = checkIsCurrent(a.getAttribute('href') || '', targetPath);
        a.classList.toggle('font-bold', isCurr);
        a.classList.toggle('text-white', isCurr);
        a.classList.toggle('text-white/60', !isCurr);
      });
    }

    const floatingProfile = document.getElementById('sb-floating-profile-btn');
    if (floatingProfile) {
      floatingProfile.classList.toggle('active', targetPath.includes('/profile_interface.html') || targetPath.includes('/institute_interface/profile.html') || targetPath.includes('/company_interface/profile.html'));
    }
  }

  function loadMissingStylesheets(parsedDoc, targetHref) {
    parsedDoc.head.querySelectorAll('link[rel="stylesheet"][href]').forEach(linkEl => {
      try {
        const abs = new URL(linkEl.getAttribute('href'), targetHref).href;
        if (knownCssUrls.has(abs)) return;
        knownCssUrls.add(abs);
        const clone = document.createElement('link');
        clone.rel = 'stylesheet';
        clone.href = abs;
        if (linkEl.getAttribute('media') === 'print') {
          clone.media = 'print';
          clone.onload = function () { this.media = 'all'; };
        }
        document.head.appendChild(clone);
      } catch (_) {}
    });
  }

  function loadScriptsSequential(urls) {
    return Promise.all(urls.map(src => new Promise(resolve => {
      const s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = () => resolve();
      s.onerror = () => resolve();
      document.body.appendChild(s);
    })));
  }

  async function executeTargetScripts(parsedDoc, targetUrl) {
    document.querySelectorAll('script[data-sb-dynamic-script]').forEach(el => el.remove());

    const externalToLoad = [];
    let hasAssessmentApp = false;
    parsedDoc.body.querySelectorAll('script[src]').forEach(s => {
      try {
        const abs = new URL(s.getAttribute('src'), targetUrl.href).href;
        if (abs.toLowerCase().endsWith('/assessment_interface/app.js')) {
          hasAssessmentApp = true;
        }
        if (!knownScriptUrls.has(abs)) {
          knownScriptUrls.add(abs);
          externalToLoad.push(abs);
        }
      } catch (_) {}
    });

    if (externalToLoad.length > 0) {
      await loadScriptsSequential(externalToLoad);
    }

    const inlineScripts = Array.from(parsedDoc.body.querySelectorAll('script:not([src])'));
    inlineScripts.forEach(srcScript => {
      const s = document.createElement('script');
      s.dataset.sbDynamicScript = '1';
      s.textContent = srcScript.textContent;
      document.body.appendChild(s);
    });

    if (hasAssessmentApp && externalToLoad.length === 0 && typeof window.SkillBridgeAssessmentInit === 'function') {
      window.SkillBridgeAssessmentInit();
    }
  }

  async function softNavigate(rawUrl, opts) {
    opts = opts || {};
    let targetUrl;
    try {
      targetUrl = new URL(rawUrl, window.location.href);
    } catch (_) {
      window.location.href = rawUrl;
      return;
    }

    if (!isMonoPortalUrl(targetUrl)) {
      window.location.href = targetUrl.href;
      return;
    }

    const stage = ensureViewStage();
    if (!stage) {
      window.location.href = targetUrl.href;
      return;
    }

    const navSeq = ++activeNavSeq;
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Immediately update shared header active indicator cleanly on click
    syncPersistentChrome(targetUrl, null);

    // Cancel any in-flight animations cleanly before starting smooth exit
    if (activeEnterAnim) {
      if (Array.isArray(activeEnterAnim)) {
        activeEnterAnim.forEach(a => { try { a.cancel(); } catch (_) {} });
      } else {
        try { activeEnterAnim.cancel(); } catch (_) {}
      }
      activeEnterAnim = null;
    }
    if (activeLeaveAnim) { try { activeLeaveAnim.cancel(); } catch (_) {} activeLeaveAnim = null; }

    let exitFinished = Promise.resolve();
    if (!reducedMotion && typeof stage.animate === 'function') {
      activeLeaveAnim = stage.animate([
        { opacity: 1 },
        { opacity: 0 }
      ], {
        duration: 135,
        easing: 'cubic-bezier(0.4, 0, 1, 1)',
        fill: 'forwards'
      });
      exitFinished = activeLeaveAnim.finished.catch(() => {});
    } else {
      stage.style.opacity = '0';
    }

    let htmlText;
    try {
      const [fetchedHtml] = await Promise.all([fetchPageHtml(targetUrl.href), exitFinished]);
      htmlText = fetchedHtml;
    } catch (_) {
      if (activeLeaveAnim) { try { activeLeaveAnim.cancel(); } catch (_) {} activeLeaveAnim = null; }
      stage.style.opacity = '';
      window.location.href = targetUrl.href;
      return;
    }

    if (navSeq !== activeNavSeq) return;

    // Hold opacity explicitly at 0 while cancelling the forwards-fill exit animation to prevent 1-frame flash
    stage.style.opacity = '0';
    if (activeLeaveAnim) { try { activeLeaveAnim.cancel(); } catch (_) {} activeLeaveAnim = null; }

    const parser = new DOMParser();
    const parsedDoc = parser.parseFromString(htmlText, 'text/html');

    // Run cleanup hooks & abort old page listeners before removing old DOM
    pageCleanups.forEach(fn => { try { fn(); } catch (_) {} });
    pageCleanups.clear();
    if (pageAbortController) pageAbortController.abort();
    pageAbortController = typeof AbortController !== 'undefined' ? new AbortController() : null;
    if (typeof window.SkillBridgeAssessmentCleanup === 'function') {
      try { window.SkillBridgeAssessmentCleanup(); } catch (_) {}
    }
    if (window.SkillBridgeIDE && typeof window.SkillBridgeIDE.destroy === 'function') {
      try { window.SkillBridgeIDE.destroy(); } catch (_) {}
    }

    // Unlock scroll if any modal was open on the previous view
    document.documentElement.classList.remove('sb-modal-open');
    document.body.classList.remove('sb-modal-open');
    document.body.style.top = '';

    // Reset scroll cleanly while view stage is invisible so sticky header stays locked at y=0
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    } catch (_) {
      window.scrollTo(0, 0);
    }

    // Push URL BEFORE running scripts so URLSearchParams / relative links match destination
    if (opts.pushState !== false) {
      window.history.pushState({ sbSoftNav: true, url: targetUrl.href }, '', targetUrl.href);
    }

    syncPersistentChrome(targetUrl, parsedDoc.title);
    loadMissingStylesheets(parsedDoc, targetUrl.href);

    // Build replacement view nodes while hidden
    const incomingNodes = [];
    Array.from(parsedDoc.body.children).forEach(child => {
      if (!isChromeOrAssetNode(child)) {
        incomingNodes.push(document.importNode(child, true));
      }
    });

    stage.replaceChildren(...incomingNodes);

    await executeTargetScripts(parsedDoc, targetUrl);
    if (navSeq !== activeNavSeq) return;

    if (targetUrl.hash && targetUrl.hash.length > 1) {
      const hashTarget = document.getElementById(decodeURIComponent(targetUrl.hash.slice(1)));
      if (hashTarget) {
        requestAnimationFrame(() => hashTarget.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      }
    }

    // Smoothly fade in stage (no transform on stage so fixed modals remain viewport-anchored) and glide <main>
    requestAnimationFrame(() => {
      if (navSeq !== activeNavSeq) return;
      stage.style.opacity = '';

      if (!reducedMotion && typeof stage.animate === 'function') {
        const anims = [];
        const stageAnim = stage.animate([
          { opacity: 0 },
          { opacity: 1 }
        ], {
          duration: 240,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'none'
        });
        anims.push(stageAnim);

        const mainEl = stage.querySelector('main');
        if (mainEl && typeof mainEl.animate === 'function') {
          anims.push(mainEl.animate([
            { transform: 'translate3d(0, 10px, 0)' },
            { transform: 'translate3d(0, 0, 0)' }
          ], {
            duration: 260,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'none'
          }));
        }

        activeEnterAnim = anims;
        stageAnim.finished.then(() => {
          if (navSeq === activeNavSeq) activeEnterAnim = null;
        }).catch(() => {});
      }
    });
  }

  function bootSoftRouter() {
    if (softRouterBooted) return;
    softRouterBooted = true;
    if (!document.body || !document.body.classList.contains('sb-mono-dash')) return;

    seedKnownAssets();
    ensureViewStage();

    if (window.location.protocol.startsWith('http') && window.history && window.history.replaceState) {
      window.history.replaceState({ sbSoftNav: true, url: window.location.href }, '', window.location.href);
    }

    document.addEventListener('pointerenter', (e) => {
      const link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!link) return;
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;
      prefetchUrl(new URL(href, window.location.href).href);
    }, { capture: true, passive: true });

    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!link || link.target === '_blank' || link.hasAttribute('download')) return;

      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('mailto:')) return;

      const examView = document.getElementById('exam-view');
      if (examView && !examView.classList.contains('hidden')) return;

      let targetUrl;
      try { targetUrl = new URL(href, window.location.href); } catch (_) { return; }
      if (targetUrl.pathname === window.location.pathname && targetUrl.search === window.location.search && targetUrl.hash) {
        return;
      }
      if (!isMonoPortalUrl(targetUrl)) return;

      e.preventDefault();
      if (targetUrl.href === window.location.href) {
        const mobileMenu = document.getElementById('sb-mobile-menu');
        if (mobileMenu) mobileMenu.classList.add('hidden');
        return;
      }
      softNavigate(targetUrl.href, { pushState: true });
    });

    window.addEventListener('popstate', () => {
      if (!document.body || !document.body.classList.contains('sb-mono-dash')) return;
      const targetUrl = new URL(window.location.href);
      if (isMonoPortalUrl(targetUrl)) {
        softNavigate(targetUrl.href, { pushState: false });
      } else {
        window.location.reload();
      }
    });
  }

  window.SkillBridgeNav = {
    init: initHeader,
    getBrandLogoSvg: getBrandLogoSvg,
    getPageSignal: function () {
      return pageAbortController ? pageAbortController.signal : undefined;
    },
    onPageLeave: function (fn) {
      if (typeof fn === 'function') pageCleanups.add(fn);
    },
    navigateTo: function (url) {
      softNavigate(url, { pushState: true });
    },
    openSwitcher: function () {
      const modal = document.getElementById('sb-role-modal');
      if (modal) modal.classList.remove('hidden');
    },
    switchUser: function (email, role, redirectUrl) {
      if (window.SkillBridgeStore) {
        window.SkillBridgeStore.login(email, role);
      }
      if (redirectUrl) {
        window.location.href = redirectUrl;
      } else {
        window.location.reload();
      }
    }
  };

  // Initialize immediately if body is ready to avoid layout shift, fallback to DOMContentLoaded
  if (document.body) {
    initHeader();
    bootSoftRouter();
  } else {
    document.addEventListener('DOMContentLoaded', () => {
      initHeader();
      bootSoftRouter();
    });
  }
  window.addEventListener('skillbridge-state-change', initHeader);
  window.addEventListener('skillbridge:update', initHeader);

})(window);
