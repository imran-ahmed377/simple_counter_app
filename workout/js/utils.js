// RepRise · Settings, small helpers, dates ("YYYY-MM-DD", weeks start on Monday) and set helpers.

// ---- Settings ----
const KEY = "workoutTracker.v2";            // separate from the counter page's storage
const THEME_KEY = "workoutTracker.theme";
const LB_PER_KG = 2.20462262;
const STEP = { lb: 5, kg: 2.5 };             // how much one tap of +/− changes the weight
const UNIT_LABEL = { lb: "lbs", kg: "kg" };
const FIELD_LABEL = { kg: "weight", reps: "reps" };
const MAX = { weight: 2000, reps: 999, sets: 50, note: 1000 };

// ---- Helpers ----
const $ = id => document.getElementById(id);
const norm = s => String(s).trim().replace(/\s+/g, " ");
const keyOf = s => norm(s).toLowerCase();
const round1 = n => Math.round(n * 10) / 10;
const fmt = n => String(round1(n));
const toDisp = (kg, unit) => unit === "lb" ? kg * LB_PER_KG : kg;
const toKg = (v, unit) => unit === "lb" ? v / LB_PER_KG : v;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const num = (v, max) => { v = Number(v); return Number.isFinite(v) && v >= 0 ? Math.min(v, max) : 0; };
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

// ---- Dates: days are "YYYY-MM-DD" in local time, weeks start on Monday ----
const pad = n => String(n).padStart(2, "0");
const dayStr = dt => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
const parseDay = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const todayStr = () => dayStr(new Date());
const addDays = (s, n) => { const dt = parseDay(s); dt.setDate(dt.getDate() + n); return dayStr(dt); };
const weekStart = s => { const dt = parseDay(s); dt.setDate(dt.getDate() - (dt.getDay() + 6) % 7); return dayStr(dt); };
const fmtDay = (s, opts) => parseDay(s).toLocaleDateString(undefined, opts);
const weekdayName = s => fmtDay(s, { weekday: "long" });
const SHORT = { weekday: "short", month: "short", day: "numeric" };
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

// ---- Set helpers ----
// A set is { kg, reps }. Weight is always stored in kg and shown in the exercise's unit.
const score = s => s.kg > 0 ? s.kg * (1 + s.reps / 30) : s.reps / 1000; // estimated 1-rep max
function trend(s, p) {
  if (!p) return 0;
  const a = score(s), b = score(p);
  return a > b * 1.005 ? 1 : a < b * 0.995 ? -1 : 0;
}
const setText = (s, unit) => s.kg > 0
  ? `${fmt(toDisp(s.kg, unit))} ${UNIT_LABEL[unit]} × ${s.reps}`
  : plural(s.reps, "rep");
const shortSet = (s, unit) => s.kg > 0 ? `${fmt(toDisp(s.kg, unit))} × ${s.reps}` : `${s.reps} reps`;
