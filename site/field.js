// A local patch of the background mesh bends toward the pointer.
// Only this patch is redrawn, independent of the WebGL scene.
(() => {
  const canvas = document.querySelector("#field");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const size = 560,
    half = size / 2,
    step = 33;
  const ratio = Math.min(devicePixelRatio, 1.5);
  canvas.width = canvas.height = size * ratio;
  canvas.style.width = canvas.style.height = size + "px";
  ctx.scale(ratio, ratio);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    last = -Infinity,
    frame = 0;
  function draw(now) {
    frame = 0;
    const elapsed = now - last;
    ctx.clearRect(0, 0, size, size);
    if (elapsed > 1450 || reduced.matches) return;
    const dark = document.documentElement.classList.contains("dark");
    const color = dark ? "76,243,201" : "0,113,104";
    const opacity = Math.min(1, (1450 - elapsed) / 800);
    x += (tx - x) * 0.19;
    y += (ty - y) * 0.19;
    const left = Math.round(x) - half,
      top = Math.round(y) - half;
    canvas.style.transform = "translate3d(" + left + "px," + top + "px,0)";
    const glow = ctx.createRadialGradient(half, half, 0, half, half, half);
    glow.addColorStop(0, "rgba(" + color + ",.16)");
    glow.addColorStop(0.58, "rgba(" + color + ",.055)");
    glow.addColorStop(1, "rgba(" + color + ",0)");
    ctx.globalAlpha = opacity;
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);
    const row = [];
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = ctx.fillStyle = "rgb(" + color + ")";
    for (let j = -(top % step); j < size; j += step) {
      let previous = null;
      for (let i = -(left % step), column = 0; i < size; i += step, column++) {
        const dx = i - half,
          dy = j - half,
          distance = Math.hypot(dx, dy);
        const falloff = Math.max(0, 1 - distance / (half - 10));
        const wave =
          falloff * (0.34 * Math.sin(distance * 0.045 - now * 0.005) - 0.2);
        const point = { x: i + dx * wave, y: j + dy * wave, a: falloff };
        if (falloff > 0) {
          for (const neighbor of [previous, row[column]]) {
            if (!neighbor || !neighbor.a) continue;
            ctx.globalAlpha = opacity * Math.min(neighbor.a, falloff) * 0.38;
            ctx.beginPath();
            ctx.moveTo(point.x, point.y);
            ctx.lineTo(neighbor.x, neighbor.y);
            ctx.stroke();
          }
          ctx.globalAlpha = opacity * falloff * 0.82;
          ctx.beginPath();
          ctx.arc(point.x, point.y, 0.6 + 1.65 * falloff, 0, Math.PI * 2);
          ctx.fill();
        }
        previous = row[column] = point;
      }
    }
    frame = requestAnimationFrame(draw);
  }
  window.addEventListener(
    "pointermove",
    (e) => {
      if (reduced.matches || e.pointerType === "touch") return;
      tx = e.clientX;
      ty = e.clientY;
      last = performance.now();
      if (!frame) {
        x = tx;
        y = ty;
        frame = requestAnimationFrame(draw);
      }
    },
    { passive: true },
  );
})();
