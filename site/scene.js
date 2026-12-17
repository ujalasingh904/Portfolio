import * as T from "three";
import { RoundedBoxGeometry } from "./rounded.js";

const stage = document.querySelector("#computer");
const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(),
  rig = new T.Group();
scene.add(rig);
const camera = new T.OrthographicCamera(-4, 4, 3.5, -3.5, 0.1, 70);
camera.position.set(0, 7.55, 19);
camera.lookAt(0, 2.05, 0.67);
const key = new T.DirectionalLight(0xfff9f6, 2.12);
key.position.set(-5, 10, 5);
key.castShadow = true;
Object.assign(key.shadow.camera, {
  left: -6,
  right: 6,
  top: 6,
  bottom: -6,
  near: 1,
  far: 30,
});
key.shadow.mapSize.set(1024, 1024);
key.shadow.normalBias = 0.014;
const rim = new T.DirectionalLight(0x84eaff, 2.6);
rim.position.set(3, 5, -6);
scene.add(key, rim, new T.HemisphereLight(0xf3ffff, 0xb4ceca, 1.69));
const ivory = 0xf5f6ff,
  edge = 0xb7bcb5,
  grey = 0x667389,
  ink = 0x243430,
  mint = 0x22efb3;
const materials = new Map(),
  shapes = new Map();
function box(x, y, z, w, h, d, r, color, group = rig) {
  const id = [w, h, d, r].join();
  if (!shapes.has(id))
    shapes.set(id, new RoundedBoxGeometry(w, h, d, r > 0.09 ? 5 : 2, r));
  if (!materials.has(color))
    materials.set(
      color,
      new T.MeshStandardMaterial({ color, roughness: 0.58 }),
    );
  const mesh = new T.Mesh(shapes.get(id), materials.get(color));
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}
function texture(w, h) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  const map = new T.CanvasTexture(el);
  map.colorSpace = T.SRGBColorSpace;
  return [el.getContext("2d"), map];
}
function plane(x, y, z, w, h, map, flat = false) {
  const obj = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  obj.position.set(x, y, z);
  if (flat) obj.rotation.x = -Math.PI / 2;
  rig.add(obj);
  return obj;
}
function shadow(x, z, w, d, opacity) {
  const [c, map] = texture(128, 128);
  const grad = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "#123f37");
  grad.addColorStop(1, "#123f3700");
  c.fillStyle = grad;
  c.fillRect(0, 0, 128, 128);
  plane(x, 0.002, z, w, d, map, true).material.opacity = opacity;
}
shadow(0.52, -0.25, 7.1, 5.4, 0.46);
shadow(0, 0, 5.7, 4.2, 0.8);
shadow(-0.3, 2.55, 5.6, 2.15, 0.6);
shadow(2.1, 2.34, 1.42, 2, 0.48);
// Case, vents and front panel
box(0, 0.22, 0, 3.16, 0.38, 2.44, 0.11, grey);
box(0, 0.36, 0, 3.32, 0.22, 2.56, 0.07, edge);
box(0, 2.27, -0.32, 3.47, 3.65, 2.16, 0.24, 0xc8d4e4);
box(0, 2.28, 0.73, 3.47, 3.53, 0.12, 0.05, grey);
box(0, 2.27, 1.05, 3.62, 3.76, 0.6, 0.19, ivory);
for (let i = 0; i < 12; i++) {
  for (let side of [-1, 1])
    box(side * 1.732, 3.49, -0.97 + i * 0.122, 0.016, 0.61, 0.052, 0.008, ink);
  box(-1.38 + i * 0.12, 4.094, -0.76, 0.058, 0.014, 0.82, 0.007, grey);
}
for (let i = 0; i < 7; i++)
  box(1.733, 0.92 + i * 0.093, -0.43, 0.013, 0.036, 1.29, 0.006, grey);
box(0, 2.635, 1.35, 3.2, 2.57, 0.15, 0.074, edge);
box(0, 2.635, 1.408, 3.06, 2.44, 0.15, 0.074, grey);
box(0, 2.635, 1.48, 2.98, 2.36, 0.24, 0.12, 0x122925);
const [ctx, map] = texture(640, 500);
plane(0, 2.635, 1.604, 2.91, 2.295, map);
let mood = 0;
function face(blink, look) {
  const c = ctx;
  c.clearRect(0, 0, 640, 500);
  c.save();
  c.beginPath();
  c.roundRect(0, 0, 640, 500, 42);
  c.clip();
  const g = c.createRadialGradient(320, 235, 20, 320, 250, 390);
  g.addColorStop(0, "#17564b");
  g.addColorStop(0.82, "#092623");
  g.addColorStop(1, "#081a18");
  c.fillStyle = g;
  c.fillRect(0, 0, 640, 500);
  c.save();
  c.translate(look, 0);
  c.shadowColor = "#42ffba";
  c.shadowBlur = 24;
  c.fillStyle = "#82ffd1";
  function pixel(x, y, w, h) {
    c.fillRect(320 + x * 14, 236 + y * 14, w * 14, h * 14);
  }
  if (mood === 1) {
    [
      "01110001110",
      "11111011111",
      "11111111111",
      "11111111111",
      "01111111110",
      "00111111100",
      "00011111000",
      "00001110000",
      "00000100000",
    ].forEach((row, j) =>
      [...row].forEach((v, i) => {
        if (+v) pixel(i * 2 - 11, j * 2 - 8, 2, 2);
      }),
    );
  } else {
    for (const x of [-8, 5]) {
      if (blink || (mood === 2 && x > 0)) pixel(x, -2, 4, 1.5);
      else pixel(x, -6, 3, 7);
    }
    pixel(-4, 7, 8, 1.5);
    for (let i = 0; i < 3; i++) {
      pixel(-5 - i, 6 - i, 1.5, 1.5);
      pixel(3.5 + i, 6 - i, 1.5, 1.5);
    }
    c.fillStyle = "#52dcae";
    pixel(-13, 2, 3, 1);
    pixel(10, 2, 3, 1);
  }
  c.restore();
  c.fillStyle = "#06181129";
  for (let i = 0; i < 500; i += 5) c.fillRect(0, i, 640, 2);
  const sheen = c.createLinearGradient(0, 0, 250, 460);
  sheen.addColorStop(0, "#ffffff32");
  sheen.addColorStop(0.55, "#ffffff00");
  c.fillStyle = sheen;
  c.fillRect(0, 0, 640, 500);
  c.restore();
  map.needsUpdate = true;
}
box(0.75, 0.977, 1.356, 1.49, 0.17, 0.035, 0.017, edge);
box(0.75, 0.977, 1.38, 1.37, 0.088, 0.036, 0.015, ink);
box(1.32, 0.744, 1.371, 0.29, 0.095, 0.06, 0.024, grey);
box(-1.28, 0.967, 1.362, 0.42, 0.42, 0.085, 0.04, mint);
const [logo, stamp] = texture(128, 128);
logo.fillStyle = "#103d34";
logo.font = "bold 72px monospace";
logo.fillText(">_", 19, 82);
plane(-1.28, 0.967, 1.409, 0.4, 0.4, stamp);
box(-0.79, 0.875, 1.36, 0.13, 0.05, 0.03, 0.015, ink);
box(-0.79, 0.875, 1.38, 0.095, 0.027, 0.016, 0.007, 0x6aff9d);
// Keyboard and mouse
box(-0.38, 0.15, 2.54, 3.89, 0.26, 1.36, 0.1, ivory);
box(-0.38, 0.276, 2.54, 3.65, 0.05, 1.18, 0.025, grey);
for (let j = 0; j < 5; j++)
  for (let i = 0; i < 14; i++) {
    if (j === 4 && i > 2 && i < 10) continue;
    const space = j === 4 && i === 2;
    box(
      -2.018 + (space ? 6 : i + 0.5) * 0.252,
      0.36,
      2.096 + j * 0.22,
      space ? 1.99 : 0.228,
      0.166,
      0.197,
      0.036,
      (i === 0 && !j) || (i === 13 && j === 2) || space
        ? mint
        : i < 1 || i > 11 || !j
          ? 0x97a7a3
          : ivory,
    );
  }
box(2.09, 0.192, 2.22, 0.68, 0.36, 1.02, 0.177, ivory);
box(2.09, 0.365, 2.06, 0.034, 0.014, 0.25, 0.006, grey);
box(2.09, 0.383, 2.1, 0.072, 0.07, 0.155, 0.029, mint);
function cable(points) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  const wire = new T.Mesh(
    new T.TubeGeometry(curve, 70, 0.037, 10, false),
    materials.get(ink),
  );
  wire.castShadow = true;
  rig.add(wire);
}
cable([
  [2.09, 0.2, 1.94],
  [2.23, 0.11, 1.23],
  [3, 0.06, 0.63],
  [3.02, 0.052, -0.57],
  [2.6, 0.06, -1.36],
  [1.4, 0.22, -1.59],
  [1, 0.6, -1],
]);
cable([
  [-1.64, 0.18, 2.03],
  [-2.14, 0.07, 1.51],
  [-2.49, 0.06, 0.72],
  [-2.32, 0.06, -0.64],
  [-1.36, 0.26, -1.22],
]);
let angle = -0.49,
  goal = angle,
  start,
  base,
  dragged = false,
  active = true,
  last = -100,
  oldFace = "";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function resize() {
  last = -100;
  const w = stage.clientWidth,
    h = stage.clientHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(w, h);
  camera.top = 3.27;
  camera.bottom = -3.27;
  camera.right = (3.27 * w) / h;
  camera.left = -camera.right;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);
resize();
let px = 0,
  py = 0,
  lookX = 0,
  lookY = 0,
  spin = 0,
  skillTime = 0,
  travel = 0;
window.addEventListener(
  "pointermove",
  (e) => {
    if (e.pointerType !== "mouse") return;
    px = (e.clientX / innerWidth) * 2 - 1;
    py = (e.clientY / innerHeight) * 2 - 1;
  },
  { passive: true },
);
document.addEventListener("skill", () => {
  skillTime = performance.now();
});
function draw(time) {
  if (!active || time - last < 33) return;
  const idle = !reduced.matches && start == null;
  lookX += ((idle ? px : 0) - lookX) * 0.1;
  lookY += ((idle ? py : 0) - lookY) * 0.1;
  const dock = Number(stage.style.getPropertyValue("--dock"));
  const high = idle && time - skillTime < 420;
  const blink = idle && time % 4200 > 4030;
  const glance = Math.round(lookX * 9) * 5;
  const code = [mood, blink, glance, high].join("-");
  if (code !== oldFace) {
    const previous = mood;
    if (high) mood = 1;
    face(blink, glance);
    mood = previous;
    oldFace = code;
  } else if (
    !idle &&
    Math.abs(angle - goal) < 0.001 &&
    last >= 0 &&
    start == null
  )
    return;
  last = time;
  angle += (goal - angle) * (reduced.matches ? 1 : 0.18);
  const small = dock > 0.93;
  if (renderer.shadowMap.enabled === small) {
    renderer.shadowMap.enabled = !small;
    renderer.setPixelRatio(small ? 0.55 : Math.min(devicePixelRatio, 1.75));
  }
  travel +=
    ((reduced.matches ? 0 : dock * 2 * Math.PI) - travel) *
    (reduced.matches ? 1 : 0.14);
  spin += (scrollY - spin) * 0.14;
  rig.rotation.y =
    angle +
    travel +
    (idle
      ? 0.064 * Math.sin(time * 0.00091) +
        lookX * 0.3 +
        Math.sin(spin * 0.005) * dock * 0.55
      : 0);
  rig.rotation.x = idle ? lookY * 0.115 + Math.sin(dock * Math.PI) * 0.23 : 0;
  rig.position.y = idle ? Math.sin(time * 0.00185) * 0.072 : 0;
  rig.rotation.z = idle ? -0.02 * lookX : 0;
  renderer.render(scene, camera);
}
draw(0);
stage.append(renderer.domElement);
stage.classList.add("ready");
renderer.setAnimationLoop(draw);
new IntersectionObserver(([e]) => {
  active = e.isIntersecting;
}).observe(stage);
stage.addEventListener("pointerdown", (e) => {
  start = e.clientX;
  base = goal;
  dragged = false;
  stage.setPointerCapture(e.pointerId);
});
stage.addEventListener("pointermove", (e) => {
  if (start == null) return;
  if (Math.abs(e.clientX - start) > 4) dragged = true;
  if (dragged) goal = base + ((e.clientX - start) * 6) / stage.clientWidth;
});
stage.onlostpointercapture = () => {
  start = null;
};
stage.onclick = (e) => {
  if (!dragged || !e.detail) mood = (mood + 1) % 3;
};
stage.onkeydown = (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    goal += e.key === "ArrowLeft" ? -0.38 : 0.38;
    e.preventDefault();
  }
  if (e.key === "Home") {
    goal = -0.49;
    e.preventDefault();
  }
};
renderer.domElement.addEventListener("webglcontextlost", () =>
  stage.classList.remove("ready"),
);
