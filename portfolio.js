// Project a trefoil ribbon once at the requested resolution. The whole
// canvas tilts on hover so pointer movement doesn't rebuild the geometry.
const figure = document.querySelector(".figure");
const canvas = figure.querySelector("canvas");
const ctx = canvas.getContext("2d");
const { sin, cos, PI } = Math;

function drawRibbon() {
  const w = figure.clientWidth,
    h = figure.clientHeight;
  const dpr = Math.min(devicePixelRatio, 2);
  if (!w || !h) return;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.scale(dpr, dpr);
  const count = w < 460 ? 64 : 94;
  const segments = 440;
  const lines = [];
  let left = Infinity,
    top = Infinity,
    right = -Infinity,
    bottom = -Infinity;
  for (let j = 0; j < count; j++) {
    const u = j / (count - 1) - 0.5;
    const path = new Path2D();
    for (let i = 0; i < segments; i++) {
      const t = (2 * PI * i) / segments;
      const a = 2 * t - PI / 2;
      const b = 3 * t + u * 1.45;
      const r = 1 + 0.52 * cos(b) + 0.18 * u;
      const z = 0.58 * sin(b) + 0.25 * u;
      const x = r * cos(a) + 0.16 * z;
      const y = 0.91 * r * sin(a) + 0.17 * z;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      path.lineTo(x, y);
    }
    path.closePath();
    lines.push(path);
  }
  const unit = Math.min(
    (w * 0.72) / (right - left),
    (h * 0.76) / (bottom - top),
  );
  ctx.translate(
    (w - unit * (left + right)) / 2,
    (h - unit * (top + bottom)) / 2,
  );
  ctx.scale(unit, unit);
  const light = ctx.createLinearGradient(
    left,
    top * 0.65,
    right,
    bottom * 0.65,
  );
  light.addColorStop(0, "#359fff");
  light.addColorStop(0.32, "#00d9ff");
  light.addColorStop(0.55, "#16ffb9");
  light.addColorStop(0.79, "#ffd34d");
  light.addColorStop(1, "#ff8533");
  ctx.strokeStyle = light;
  ctx.globalCompositeOperation = "lighter";
  ctx.lineWidth = 0.85 / unit;
  for (let j = 0; j < count; j++) {
    ctx.globalAlpha = 0.6 + 0.2 * cos((2 * PI * j) / (count - 1));
    ctx.stroke(lines[j]);
  }
}
new ResizeObserver(drawRibbon).observe(figure);

const motion = matchMedia(
  "(prefers-reduced-motion: no-preference) and (hover: hover)",
);
figure.addEventListener("pointermove", (event) => {
  if (!motion.matches || event.pointerType !== "mouse") return;
  const rect = figure.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  canvas.style.transform = `perspective(1100px) rotateX(${-18 * y}deg) rotateY(${22 * x}deg) rotateZ(${8 * x}deg)`;
});
figure.addEventListener("pointerleave", () =>
  canvas.style.removeProperty("transform"),
);

// Keep the resume readable in the current tab, including on mobile.
const cv = document.getElementById("cv");
if (typeof cv.showModal === "function") {
  function showResume() {
    cv.showModal();
    cv.querySelector(".cv-body").scrollTop = 0;
  }
  document.getElementById("resume-link").addEventListener("click", (event) => {
    event.preventDefault();
    showResume();
  });
  function openLinkedResume() {
    if (location.hash === "#resume" && !cv.open) showResume();
  }
  cv.addEventListener("close", () => {
    if (location.hash === "#resume")
      history.replaceState(null, "", location.pathname + location.search);
  });
  window.addEventListener("hashchange", openLinkedResume);
  openLinkedResume();
}
