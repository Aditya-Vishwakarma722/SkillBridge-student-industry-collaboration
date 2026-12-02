/**
 * ReactBits Squares Background (Optimized Batched Canvas + Modal Scroll Lock)
 * Uses a single batched path per frame and pauses automatically when occluded.
 */
(function initReactBitsSquares() {
  const canvas = document.getElementById('rb-squares-bg');
  const prefersReducedMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  if (canvas) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const squareSize = 52;
      const speed = 0.25;
      let offsetX = 0;
      let offsetY = 0;
      let viewW = window.innerWidth;
      let viewH = window.innerHeight;
      let lightTheme = document.documentElement.getAttribute('data-theme') === 'light';
      let cachedGradient = null;
      let pointerX = -9999;
      let pointerY = -9999;
      let pointerActive = false;
      let rafId = null;

      function rebuildGradient() {
        lightTheme = document.documentElement.getAttribute('data-theme') === 'light';
        const grad = ctx.createRadialGradient(
          viewW / 2, viewH / 2, 0,
          viewW / 2, viewH / 2, Math.hypot(viewW, viewH) / 2
        );
        grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
        grad.addColorStop(1, lightTheme ? 'rgba(220, 226, 234, 0.72)' : 'rgba(0, 0, 0, 0.78)');
        cachedGradient = grad;
      }

      function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        viewW = window.innerWidth;
        viewH = window.innerHeight;
        canvas.width = Math.round(viewW * dpr);
        canvas.height = Math.round(viewH * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        rebuildGradient();
        drawGrid();
      }

      function drawGrid() {
        ctx.clearRect(0, 0, viewW, viewH);

        const shiftX = ((offsetX % squareSize) + squareSize) % squareSize;
        const shiftY = ((offsetY % squareSize) + squareSize) % squareSize;

        if (pointerActive && !document.body.classList.contains('sb-modal-open')) {
          const hx = Math.floor((pointerX + shiftX) / squareSize) * squareSize - shiftX;
          const hy = Math.floor((pointerY + shiftY) / squareSize) * squareSize - shiftY;
          ctx.fillStyle = lightTheme ? 'rgba(0, 0, 0, 0.045)' : 'rgba(255, 255, 255, 0.05)';
          ctx.fillRect(hx, hy, squareSize, squareSize);
        }

        // Single batched stroke for all vertical and horizontal grid lines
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
        ctx.strokeStyle = lightTheme ? 'rgba(0, 0, 0, 0.055)' : 'rgba(255, 255, 255, 0.055)';
        ctx.stroke();

        if (cachedGradient) {
          ctx.fillStyle = cachedGradient;
          ctx.fillRect(0, 0, viewW, viewH);
        }
      }

      function tick() {
        rafId = null;
        if (document.hidden || document.body.classList.contains('sb-modal-open')) {
          return;
        }
        if (!prefersReducedMotion) {
          offsetX = (offsetX + speed) % squareSize;
          offsetY = (offsetY + speed) % squareSize;
        }
        drawGrid();
        if (!prefersReducedMotion) {
          rafId = requestAnimationFrame(tick);
        }
      }

      function startLoop() {
        if (rafId !== null) return;
        if (prefersReducedMotion) {
          drawGrid();
          return;
        }
        rafId = requestAnimationFrame(tick);
      }

      window.addEventListener('resize', resizeCanvas, { passive: true });
      window.addEventListener('mousemove', (e) => {
        pointerX = e.clientX;
        pointerY = e.clientY;
        pointerActive = true;
      }, { passive: true });
      window.addEventListener('mouseleave', () => { pointerActive = false; }, { passive: true });
      window.addEventListener('skillbridge-theme-change', () => {
        rebuildGradient();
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

  // Universal background scroll lock whenever any .sb-modal-backdrop is visible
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
