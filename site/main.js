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
  setDark(localStorage.getItem("theme") === "dark");
} catch {}
