// RepRise · Tabs, copy as text, the toast, the theme button, and starting the app. Loaded last.

// ---- Tabs: #workout and #dashboard, so the phone's back button works ----
$("tabLog").innerHTML = `${svg(P.dumbbell)}<span>Workout</span>`;
$("tabDash").innerHTML = `${svg(P.chart)}<span>Dashboard</span>`;
let logScroll = 0;
function route() {
  const dash = onDash();
  if (dash && !$("logView").hidden) logScroll = window.scrollY;
  $("logView").hidden = dash;
  $("dashView").hidden = !dash;
  header.classList.toggle("dash", dash);
  $(dash ? "tabDash" : "tabLog").setAttribute("aria-current", "page");
  $(dash ? "tabLog" : "tabDash").removeAttribute("aria-current");
  renderCards();
  window.scrollTo({ top: dash ? 0 : logScroll });
}
window.addEventListener("hashchange", route);
let resizeTimer, lastWidth = window.innerWidth;
window.addEventListener("resize", () => {
  if (window.innerWidth === lastWidth) return;   // only the height changed, e.g. the keyboard opened
  lastWidth = window.innerWidth;
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { if (onDash()) renderDash(); else fitNotes(); }, 120);
});

// ---- Copy as text ----
function dayLines(d) {
  const lines = [];
  itemsOf(d).forEach((it, i) => {
    lines.push(`${i + 1}. ${it.name}${it.sets.length ? "" : " (no sets logged)"}`);
    it.sets.forEach((s, j) => {
      const w = s.kg > 0 ? `${fmt(toDisp(s.kg, it.unit))} ${UNIT_LABEL[it.unit]} × ` : "";
      lines.push(`   Set ${j + 1}: ${w}${plural(s.reps, "rep")}`);
    });
    if (it.note.trim()) lines.push(`   Note: ${it.note.trim().replace(/\n/g, "\n   ")}`);
  });
  return lines;
}

async function copyText(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    toast(done);
  } catch (e) {
    prompt("Copy this:", text);
  }
}

$("copy").innerHTML = `${svg(P.copy)}<span>Copy workout as text</span>`;
$("copy").addEventListener("click", () => {
  const n = itemsOf(view).length;
  if (!n) return;
  const lines = [
    `Workout · ${fmtDay(view, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}`,
    "",
    ...dayLines(view),
    "",
    `Total: ${plural(n, "exercise")}, ${plural(countSets(view), "set")}`
  ];
  copyText(lines.join("\n"), "Workout copied");
});

$("copyWeek").addEventListener("click", () => {
  const days = weekWorkouts();
  if (!days.length) return;
  const all = weekDays();
  const lines = [`Week of ${fmtDay(all[0], { month: "short", day: "numeric" })} – ${fmtDay(all[6], { month: "short", day: "numeric", year: "numeric" })}`];
  let ex = 0, sets = 0;
  days.forEach(d => {
    lines.push("", fmtDay(d, { weekday: "long", month: "short", day: "numeric" }).toUpperCase(), ...dayLines(d));
    ex += itemsOf(d).length;
    sets += countSets(d);
  });
  lines.push("", `Total: ${plural(days.length, "workout")}, ${plural(ex, "exercise")}, ${plural(sets, "set")}`);
  copyText(lines.join("\n"), "Week copied");
});

// ---- Toast ----
let toastTimer;
function toast(msg, actLabel, actFn) {
  const t = $("toast"), b = $("toastAct");
  $("toastMsg").textContent = msg;
  b.hidden = !actFn;
  b.textContent = actLabel || "";
  b.onclick = actFn ? () => { hideToast(); actFn(); } : null;
  t.classList.toggle("has-act", !!actFn);
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, actFn ? 5000 : 1600);
}
function hideToast() {
  $("toast").classList.remove("show");
}

// ---- Theme ----
const themeBtn = $("theme");
const currentTheme = () => document.documentElement.dataset.theme;
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  themeBtn.innerHTML = svg(t === "dark" ? P.sun : P.moon);
  themeBtn.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme");
}
themeBtn.addEventListener("click", () => {
  const next = currentTheme() === "dark" ? "light" : "dark";
  setTheme(next);
  try { localStorage.setItem(THEME_KEY, next); } catch (e) { }
});
// Follow the phone's setting until the user picks a theme here.
const sysDark = matchMedia("(prefers-color-scheme: dark)");
if (sysDark.addEventListener) sysDark.addEventListener("change", () => {
  let picked = null;
  try { picked = localStorage.getItem(THEME_KEY); } catch (e) { }
  if (!picked) setTheme(sysDark.matches ? "dark" : "light");
});

// ---- Start ----
const setHeaderHeight = () =>
  document.documentElement.style.setProperty("--hh", header.offsetHeight + "px");
if (window.ResizeObserver) new ResizeObserver(setHeaderHeight).observe(header);
setHeaderHeight();

setTheme(currentTheme());
route();
if (document.fonts) document.fonts.ready.then(fitNotes);

// When the app comes back after midnight, move "today" along with it.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  const t = todayStr();
  if (t === today) return;
  if (view === today || view > t) view = t;
  today = t;
  editing.clear();
  renderCards();
});
// If it's on screen at midnight, unlock the new day but stay on the workout being logged.
setInterval(() => {
  const t = todayStr();
  if (document.hidden || t <= today) return;
  today = t;
  renderMeta();
}, 20000);
