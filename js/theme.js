/**
 * SkillBridge — Global Theme Management System
 * Supports Light Mode and Dark Mode with instant persistence
 * Features the "Sun & Moon As One" interactive floating toggle in the bottom right
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'skillbridge-theme';
  const DEFAULT_THEME = 'dark'; // High-trust Obsidian default, fully switchable to light

  // 1. Instant Theme Application (Prevents Flash of Unstyled Theme)
  function getSavedTheme() {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const urlTheme = urlParams.get('theme');
      if (urlTheme === 'light' || urlTheme === 'dark') {
        return urlTheme;
      }
      return localStorage.getItem(STORAGE_KEY) || DEFAULT_THEME;
    } catch (e) {
      return DEFAULT_THEME;
    }
  }

  function applyTheme(theme) {
    const root = document.documentElement;
    const body = document.body;

    root.setAttribute('data-theme', theme);
    if (theme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
      if (body) {
        body.classList.add('light');
        body.classList.remove('dark');
      }
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
      if (body) {
        body.classList.add('dark');
        body.classList.remove('light');
      }
    }

    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {}

    updateWidgetState(theme);

    // Notify any custom scripts or listeners
    window.dispatchEvent(new CustomEvent('skillbridge-theme-change', { detail: { theme } }));
  }

  // Apply immediately upon script parse
  const initialTheme = getSavedTheme();
  document.documentElement.setAttribute('data-theme', initialTheme);
  if (initialTheme === 'light') {
    document.documentElement.classList.add('light');
  } else {
    document.documentElement.classList.add('dark');
  }

  // 2. Toggle Function
  window.toggleSkillBridgeTheme = function () {
    const current = document.documentElement.getAttribute('data-theme') || DEFAULT_THEME;
    const next = current === 'light' ? 'dark' : 'light';
    
    // Play button rotation animation
    const btn = document.getElementById('sb-theme-toggle-btn');
    if (btn) {
      btn.classList.add('sb-theme-rotating');
      setTimeout(() => btn.classList.remove('sb-theme-rotating'), 550);
    }

    applyTheme(next);
  };

  window.setSkillBridgeTheme = function (theme) {
    applyTheme(theme === 'light' ? 'light' : 'dark');
  };

  // 3. Update Widget DOM elements (Icons, Tooltip, Aria)
  function updateWidgetState(theme) {
    const btn = document.getElementById('sb-theme-toggle-btn');
    const tooltipText = document.getElementById('sb-theme-tooltip-text');
    const badgeIcon = document.getElementById('sb-mode-badge-icon');

    if (!btn) return;

    if (theme === 'light') {
      btn.setAttribute('aria-label', 'Switch to Dark Mode (currently Light)');
      btn.title = 'Switch to Dark Mode';
      if (tooltipText) tooltipText.textContent = 'Switch to Dark Mode';
      if (badgeIcon) {
        badgeIcon.textContent = 'light_mode';
        badgeIcon.className = 'material-symbols-outlined text-[12px] text-amber-500 font-bold';
      }
      btn.classList.add('sb-theme-light-active');
      btn.classList.remove('sb-theme-dark-active');
    } else {
      btn.setAttribute('aria-label', 'Switch to Light Mode (currently Dark)');
      btn.title = 'Switch to Light Mode';
      if (tooltipText) tooltipText.textContent = 'Switch to Light Mode';
      if (badgeIcon) {
        badgeIcon.textContent = 'dark_mode';
        badgeIcon.className = 'material-symbols-outlined text-[12px] text-indigo-400 font-bold';
      }
      btn.classList.add('sb-theme-dark-active');
      btn.classList.remove('sb-theme-light-active');
    }
  }

  // 4. Inject Floating Widget into Bottom Right
  function mountThemeWidget() {
    if (document.getElementById('sb-theme-widget-wrap')) return;

    const wrap = document.createElement('div');
    wrap.id = 'sb-theme-widget-wrap';
    wrap.className = 'sb-theme-widget-wrap';
    wrap.innerHTML = `
      <!-- Tooltip Capsule -->
      <div id="sb-theme-tooltip" class="sb-theme-tooltip" role="tooltip">
        <span id="sb-theme-tooltip-text">Switch to Light Mode</span>
        <div class="sb-theme-tooltip-arrow"></div>
      </div>

      <!-- Floating Sun & Moon As One Button -->
      <button id="sb-theme-toggle-btn" class="sb-theme-toggle-btn" type="button" onclick="toggleSkillBridgeTheme()" aria-label="Toggle light and dark mode">
        <div class="sb-theme-icon-stage" id="sb-theme-icon-stage">
          <!-- Celestial Emblem: Sun & Moon As One (Intertwined Sol et Luna) -->
          <svg class="sb-celestial-svg" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Solar Flare Corona Rays -->
            <g class="sb-solar-rays">
              <path d="M16 2.5V5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <path d="M6.4 6.4L8.5 8.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <path d="M2.5 16H5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <path d="M6.4 25.6L8.5 23.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <path d="M16 26.5V29.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </g>

            <!-- Unified Core: Left Sun Disc + Right Crescent Moon -->
            <!-- Radiant Left Sun Disc -->
            <path class="sb-sun-disc" d="M16 8C11.5817 8 8 11.5817 8 16C8 20.4183 11.5817 24 16 24V8Z" fill="url(#sb-sun-grad)"/>

            <!-- Interlocking Right Crescent Moon -->
            <path class="sb-moon-crescent" d="M16 8C18.4 8 20.5 8.9 22 10.4C20 11.2 18.6 13.2 18.6 15.6C18.6 18.4 20.7 20.6 23.5 20.6C24.1 20.6 24.6 20.5 25.1 20.3C23.6 22.5 21 24 18 24C17.3 24 16.6 23.9 16 23.7V8Z" fill="url(#sb-moon-grad)"/>

            <!-- Celestial Stars & Flakes -->
            <circle class="sb-celestial-star" cx="24.5" cy="8.5" r="1.1" fill="currentColor"/>
            <circle class="sb-celestial-star" cx="26" cy="14" r="0.8" fill="currentColor"/>

            <defs>
              <linearGradient id="sb-sun-grad" x1="8" y1="8" x2="16" y2="24" gradientUnits="userSpaceOnUse">
                <stop stop-color="#fde047"/>
                <stop offset="1" stop-color="#f59e0b"/>
              </linearGradient>
              <linearGradient id="sb-moon-grad" x1="16" y1="8" x2="25" y2="24" gradientUnits="userSpaceOnUse">
                <stop stop-color="#c7d2fe"/>
                <stop offset="0.5" stop-color="#818cf8"/>
                <stop offset="1" stop-color="#4f46e5"/>
              </linearGradient>
            </defs>
          </svg>
        </div>

        <!-- Mode Indicator Badge -->
        <span class="sb-mode-badge" id="sb-mode-badge">
          <span class="material-symbols-outlined text-[12px]" id="sb-mode-badge-icon">dark_mode</span>
        </span>
      </button>
    `;

    document.body.appendChild(wrap);
    updateWidgetState(document.documentElement.getAttribute('data-theme') || DEFAULT_THEME);
  }

  // Ensure DOM is ready before mounting widget
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountThemeWidget);
  } else {
    mountThemeWidget();
  }
})();

