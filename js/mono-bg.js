/**
 * ReactBits Squares Background (Vanilla Canvas Adaptation)
 * Subtle drifting monochrome grid with pointer focus highlight and vignette.
 */
(function initReactBitsSquares() {
  const canvas = document.getElementById('rb-squares-bg');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const squareSize = 52;
  const speed = 0.28;
  const gridOffset = { x: 0, y: 0 };
  let hoveredSquare = null;

  function isLight() {
    return document.documentElement.getAttribute('data-theme') === 'light';
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawGrid() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const light = isLight();

    ctx.clearRect(0, 0, w, h);

    const startX = Math.floor(gridOffset.x / squareSize) * squareSize;
    const startY = Math.floor(gridOffset.y / squareSize) * squareSize;

    const borderColor = light ? 'rgba(0, 0, 0, 0.055)' : 'rgba(255, 255, 255, 0.055)';
    const hoverFill = light ? 'rgba(0, 0, 0, 0.045)' : 'rgba(255, 255, 255, 0.05)';

    ctx.lineWidth = 1;
    ctx.strokeStyle = borderColor;

    for (let x = startX; x < w + squareSize; x += squareSize) {
      for (let y = startY; y < h + squareSize; y += squareSize) {
        const squareX = x - (gridOffset.x % squareSize);
        const squareY = y - (gridOffset.y % squareSize);

        if (
          hoveredSquare &&
          Math.floor((x - startX) / squareSize) === hoveredSquare.x &&
          Math.floor((y - startY) / squareSize) === hoveredSquare.y
        ) {
          ctx.fillStyle = hoverFill;
          ctx.fillRect(squareX, squareY, squareSize, squareSize);
        }

        ctx.strokeRect(squareX + 0.5, squareY + 0.5, squareSize, squareSize);
      }
    }

    const gradient = ctx.createRadialGradient(
      w / 2, h / 2, 0,
      w / 2, h / 2, Math.sqrt(w * w + h * h) / 2
    );
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    gradient.addColorStop(1, light ? 'rgba(220, 226, 234, 0.72)' : 'rgba(0, 0, 0, 0.78)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
  }

  function updateAnimation() {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) {
      gridOffset.x = (gridOffset.x - speed + squareSize) % squareSize;
      gridOffset.y = (gridOffset.y - speed + squareSize) % squareSize;
    }
    drawGrid();
    requestAnimationFrame(updateAnimation);
  }

  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('mousemove', (e) => {
    const startX = Math.floor(gridOffset.x / squareSize) * squareSize;
    const startY = Math.floor(gridOffset.y / squareSize) * squareSize;
    hoveredSquare = {
      x: Math.floor((e.clientX + (gridOffset.x % squareSize) - startX + startX) / squareSize) - Math.floor(startX / squareSize),
      y: Math.floor((e.clientY + (gridOffset.y % squareSize) - startY + startY) / squareSize) - Math.floor(startY / squareSize)
    };
  });
  window.addEventListener('mouseleave', () => { hoveredSquare = null; });
  window.addEventListener('skillbridge-theme-change', drawGrid);

  resizeCanvas();
  updateAnimation();

  // Universal background scroll lock whenever any .sb-modal-backdrop is visible
  function syncModalBodyScrollLock() {
    const anyOpen = Array.from(document.querySelectorAll('.sb-modal-backdrop'))
      .some(el => !el.classList.contains('hidden'));
    document.documentElement.classList.toggle('sb-modal-open', anyOpen);
    document.body.classList.toggle('sb-modal-open', anyOpen);
  }

  if (typeof MutationObserver !== 'undefined') {
    const modalObserver = new MutationObserver(syncModalBodyScrollLock);
    document.querySelectorAll('.sb-modal-backdrop').forEach(el => {
      modalObserver.observe(el, { attributes: true, attributeFilter: ['class'] });
    });
  }
  syncModalBodyScrollLock();
})();
