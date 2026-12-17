const $ = (s) => document.querySelector(s);
lucide.createIcons();
const theme = $("#theme");
function setDark(on) {
  document.documentElement.classList.toggle("dark", on);
  theme.innerHTML = on
    ? '<i data-lucide="sun"></i>'
    : '<i data-lucide="moon"></i>';
  theme.setAttribute("aria-pressed", on);
  lucide.createIcons();
}
theme.onclick = () => {
  const on = !document.documentElement.classList.contains("dark");
  setDark(on);
  localStorage.setItem("theme", on ? "dark" : "light");
};
const menu = $("#menu");
function openMenu(on) {
  menu.setAttribute("aria-expanded", on);
  $("#nav").classList.toggle("visible", on);
}
menu.onclick = () => openMenu(menu.getAttribute("aria-expanded") !== "true");
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) openMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("#nav").classList.contains("visible")) {
    openMenu(false);
    menu.focus();
  }
});
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($(".mail a").textContent);
    $("output").textContent = "Copied!";
  } catch {
    const range = document.createRange();
    range.selectNodeContents($(".mail a"));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    $("output").textContent = "Email selected";
  }
  setTimeout(() => ($("output").textContent = ""), 2000);
};
const reveal = new IntersectionObserver((entries) =>
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add("show");
      reveal.unobserve(e.target);
    }
  }),
);
document.querySelectorAll("article,.job,.bio,h2").forEach((el) => {
  el.classList.add("enter");
  reveal.observe(el);
});
function fallback() {
  const button = $("#computer");
  button.classList.add("fallback");
  button.setAttribute("aria-label", "Retro computer. Click to flip.");
  button.onclick = () => button.classList.toggle("flip");
}
import("./scene.js").catch(fallback);
try {
  setDark(localStorage.getItem("theme") !== "light");
} catch {}

const motion = matchMedia("(prefers-reduced-motion: reduce)");
const titles = [
  "Full-Stack Developer",
  "LLM Evaluator",
  "Software Engineer",
  "AI Data Annotator",
  "React Developer",
  "Annotation Team Lead",
  "Backend Developer",
  "AI Quality Analyst",
];
let roleIndex = 0,
  erase = true,
  timeout;
function type() {
  const node = $("#typing");
  const current = node.textContent;
  if (motion.matches) {
    node.textContent = "Developer & LLM Evaluator";
    return;
  }
  if (erase && !current) {
    erase = false;
    roleIndex = (roleIndex + 1) % titles.length;
  }
  node.textContent = erase
    ? current.slice(0, -1)
    : titles[roleIndex].slice(0, current.length + 1);
  const complete = node.textContent === titles[roleIndex];
  if (complete) erase = true;
  timeout = setTimeout(type, complete ? 1900 : erase ? 37 : 75);
}
motion.addEventListener("change", () => {
  clearTimeout(timeout);
  erase = true;
  type();
});
if (motion.matches) type();
else timeout = setTimeout(type, 1600);

const keys = $("#keys"),
  filters = $("#filters");
function showSkills(category) {
  for (const button of filters.children)
    button.setAttribute("aria-pressed", button.textContent === category);
  keys.replaceChildren();
  for (const [name, icon, desc] of groups[category]) {
    const key = document.createElement("button");
    key.innerHTML =
      (logos[icon] || '<i data-lucide="' + icon.slice(1) + '"></i>') +
      "<strong>" +
      name +
      "</strong>";
    key.style.setProperty("--delay", keys.children.length * 22 + "ms");
    key.setAttribute("aria-pressed", "false");
    const select = () => {
      if (key.getAttribute("aria-pressed") === "true") return;
      keys
        .querySelector("[aria-pressed=true]")
        ?.setAttribute("aria-pressed", "false");
      key.setAttribute("aria-pressed", "true");
      const label = document.createElement("strong");
      label.textContent = name;
      $("#detail").replaceChildren(label, document.createTextNode(desc));
      document.dispatchEvent(new CustomEvent("skill", { detail: name }));
    };
    key.onfocus = select;
    key.onclick = select;
    key.onpointerenter = (e) => {
      if (e.pointerType === "mouse") select();
    };
    keys.append(key);
  }
  lucide.createIcons();
  keys.firstElementChild.click();
}
for (const category of Object.keys(groups)) {
  const btn = document.createElement("button");
  btn.textContent = category;
  btn.onclick = () => showSkills(category);
  filters.append(btn);
}
showSkills("Frontend");
for (const tile of document.querySelectorAll("[data-logo]"))
  tile.innerHTML = logos[tile.dataset.logo];

// Keep the same WebGL surface alive from the hero to the footer.
const art = $(".art"),
  computer = $("#computer");
let frame = 0;
function positionComputer() {
  frame = 0;
  const rect = art.getBoundingClientRect();
  const compact = innerWidth < 781;
  const start = rect.top + scrollY + rect.height * 0.5;
  const end = compact ? start : Math.max(start, innerHeight * 0.65);
  let p = Math.min(
    1,
    Math.max(
      0,
      (scrollY - (compact ? start * 0.52 : 0)) / (compact ? end * 0.48 : end),
    ),
  );
  p = p * p * (3 - 2 * p);
  if (motion.matches) p = +(p > 0.8);
  const width = Math.min(innerWidth * 0.126, 166);
  // Fit the desktop companion into the page gutter. On small screens
  // fade it behind the page when a text or control region crosses it.
  const gutter = document.querySelector(".intro").getBoundingClientRect().left;
  const dock = compact ? 78 : Math.min(width, Math.max(56, gutter));
  const occupied =
    (p > 0.06 && p < 0.98) ||
    (p >= 0.98 &&
      (compact || gutter < 60) &&
      Array.from(
        document.querySelectorAll(
          "p,li,a,button:not(#computer),summary,h2,h3,.interests,.job strong,.degree,.readout",
        ),
      ).some((el) => {
        const r = el.getBoundingClientRect();
        return (
          r.right > innerWidth - dock - 12 &&
          r.top < innerHeight &&
          r.bottom > innerHeight - dock - 15
        );
      }));
  computer.classList.toggle("behind", occupied);
  const scale = 1 - p * (1 - dock / rect.width);
  const x = rect.left + (innerWidth - dock - 1 - rect.left) * p;
  const y = rect.top + (innerHeight - dock / 1.19 - 12 - rect.top) * p;
  computer.style.width = rect.width + "px";
  computer.style.height = rect.height + "px";
  computer.style.setProperty(
    "--place",
    "translate3d(" + x + "px," + y + "px,0) scale(" + scale + ")",
  );
  computer.style.setProperty("--dock", p);
  computer.classList.toggle("docked", p > 0.94);
  computer.classList.toggle("moving", p > 0.04 && p < 0.94);
  art.style.setProperty("--fade", 1 - p);
  document.documentElement.style.setProperty("--scroll", scrollY);
}
function queue() {
  if (!frame) frame = requestAnimationFrame(positionComputer);
}
window.addEventListener("scroll", queue, { passive: true });
window.addEventListener("resize", queue);
new ResizeObserver(queue).observe(art);
positionComputer();
const root = document.documentElement;
window.addEventListener(
  "pointermove",
  (e) => {
    if (motion.matches || e.pointerType !== "mouse") return;
    root.style.setProperty("--mx", e.clientX / innerWidth - 0.5);
    root.style.setProperty("--my", e.clientY / innerHeight - 0.5);
  },
  { passive: true },
);
for (const panel of document.querySelectorAll(".demo,.keys,.job")) {
  panel.addEventListener("pointermove", (e) => {
    if (motion.matches || e.pointerType !== "mouse") return;
    const r = panel.getBoundingClientRect();
    panel.style.setProperty(
      "--rx",
      (0.5 - (e.clientY - r.top) / r.height) * 16 + "deg",
    );
    panel.style.setProperty(
      "--ry",
      ((e.clientX - r.left) / r.width - 0.5) * 21 + "deg",
    );
  });
  panel.addEventListener("pointerleave", () => {
    panel.style.removeProperty("--rx");
    panel.style.removeProperty("--ry");
  });
}
