/**
 * ReactBits Squares Background (Scroll-Yielding Batched Canvas + Modal Lock)
 * - Throttled to ~28 FPS cleanly without full-viewport radial gradient fillRect per frame
 * - Automatically pauses during active scroll/wheel gestures so scrolling stays locked at native 60/120 FPS
 * - Pauses when tab is hidden or any modal is open
 */
(function initReactBitsSquares() {
  const canvas = document.getElementById('rb-squares-bg');
  const prefersReducedMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  if (canvas) {
    const ctx = canvas.getContext('2d', { alpha: true });
    if (ctx) {
      const squareSize = 52;
      const speed = 0.4;
      const frameIntervalMs = 34; // ~30fps smooth ambient drift without starving scroll compositor
      let offsetX = 0;
      let offsetY = 0;
      let viewW = window.innerWidth;
      let viewH = window.innerHeight;
      let lightTheme = document.documentElement.getAttribute('data-theme') === 'light';
      let strokeColor = lightTheme ? 'rgba(0, 0, 0, 0.055)' : 'rgba(255, 255, 255, 0.055)';
      let pointerX = -9999;
      let pointerY = -9999;
      let pointerActive = false;
      let lastTouchTs = 0;
      let rafId = null;
      let lastDrawTs = 0;
      let isScrolling = false;
      let scrollResumeTimer = null;

      function updateThemeColors() {
        lightTheme = document.documentElement.getAttribute('data-theme') === 'light';
        strokeColor = lightTheme ? 'rgba(0, 0, 0, 0.055)' : 'rgba(255, 255, 255, 0.055)';
      }

      function resizeCanvas() {
        viewW = window.innerWidth;
        viewH = window.innerHeight;
        // 1x CSS pixel grid keeps 1px crisp strokes with 55%+ less GPU texture bandwidth
        canvas.width = viewW;
        canvas.height = viewH;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        updateThemeColors();
        drawGrid();
      }

      function drawGrid() {
        ctx.clearRect(0, 0, viewW, viewH);

        const shiftX = ((offsetX % squareSize) + squareSize) % squareSize;
        const shiftY = ((offsetY % squareSize) + squareSize) % squareSize;

        if (pointerActive && !isScrolling && !document.body.classList.contains('sb-modal-open')) {
          const hx = Math.floor((pointerX + shiftX) / squareSize) * squareSize - shiftX;
          const hy = Math.floor((pointerY + shiftY) / squareSize) * squareSize - shiftY;
          ctx.fillStyle = lightTheme ? 'rgba(0, 0, 0, 0.045)' : 'rgba(255, 255, 255, 0.05)';
          ctx.fillRect(hx, hy, squareSize, squareSize);
        }

        ctx.beginPath();
        for (let x = -shiftX; x < viewW + squareSize; x += squareSize) {
          const px = Math.floor(x) + 0.5;
          ctx.moveTo(px, 0);
          ctx.lineTo(px, viewH);
        }
        for (let y = -shiftY; y < viewH + squareSize; y += squareSize) {
          const py = Math.floor(y) + 0.5;
          ctx.moveTo(0, py);
          ctx.lineTo(viewW, py);
        }
        ctx.lineWidth = 1;
        ctx.strokeStyle = strokeColor;
        ctx.stroke();
      }

      function tick(now) {
        rafId = null;
        if (document.hidden || isScrolling || document.body.classList.contains('sb-modal-open')) {
          return;
        }
        if (now - lastDrawTs >= frameIntervalMs) {
          lastDrawTs = now;
          if (!prefersReducedMotion) {
            offsetX = (offsetX + speed) % squareSize;
            offsetY = (offsetY + speed) % squareSize;
          }
          drawGrid();
        }
        if (!prefersReducedMotion) {
          rafId = requestAnimationFrame(tick);
        }
      }

      function startLoop() {
        if (rafId !== null || document.hidden || isScrolling) return;
        if (prefersReducedMotion) {
          drawGrid();
          return;
        }
        rafId = requestAnimationFrame(tick);
      }

      function pauseDuringScroll() {
        isScrolling = true;
        if (scrollResumeTimer) clearTimeout(scrollResumeTimer);
        scrollResumeTimer = setTimeout(() => {
          isScrolling = false;
          startLoop();
        }, 120);
      }

      window.addEventListener('scroll', pauseDuringScroll, { passive: true });
      window.addEventListener('wheel', pauseDuringScroll, { passive: true });
      window.addEventListener('touchstart', () => {
        lastTouchTs = Date.now();
        pointerActive = false;
        pauseDuringScroll();
      }, { passive: true });
      window.addEventListener('touchmove', () => {
        lastTouchTs = Date.now();
        pointerActive = false;
        pauseDuringScroll();
      }, { passive: true });
      window.addEventListener('resize', resizeCanvas, { passive: true });
      window.addEventListener('mousemove', (e) => {
        if (Date.now() - lastTouchTs < 650) return;
        pointerX = e.clientX;
        pointerY = e.clientY;
        pointerActive = true;
      }, { passive: true });
      window.addEventListener('mouseleave', () => { pointerActive = false; }, { passive: true });
      window.addEventListener('skillbridge-theme-change', () => {
        updateThemeColors();
        drawGrid();
      });
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) startLoop();
      });

      window.__sbResumeSquares = startLoop;
      resizeCanvas();
      startLoop();
    }
  }

  function syncModalBodyScrollLock() {
    const anyOpen = Array.from(document.querySelectorAll('.sb-modal-backdrop'))
      .some(el => !el.classList.contains('hidden'));
    document.documentElement.classList.toggle('sb-modal-open', anyOpen);
    document.body.classList.toggle('sb-modal-open', anyOpen);
    if (!anyOpen && typeof window.__sbResumeSquares === 'function') {
      window.__sbResumeSquares();
    }
  }

  if (typeof MutationObserver !== 'undefined') {
    const modalObserver = new MutationObserver(syncModalBodyScrollLock);
    document.querySelectorAll('.sb-modal-backdrop').forEach(el => {
      modalObserver.observe(el, { attributes: true, attributeFilter: ['class'] });
    });
  }
  syncModalBodyScrollLock();
})();
