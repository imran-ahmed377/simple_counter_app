// RepRise · Saved data in localStorage: loading, saving, and the picked icon and muscle group per exercise.
// Also holds the app state: today, the day being shown, and which set is being edited.

// ---- Saved data ----
// days: { "2026-12-01": [exercise, ...] }. Each exercise has its logged sets, a draft for the next set, and a note.
let state = load();
let today = todayStr();
let view = today;                 // the day being shown
const editing = new Map();        // exercise id → index of the set being edited
let prevCache = new Map();        // exercise id → the same exercise from an earlier day

function blank() {
  return { unit: "lb", cmp: "last", days: {}, custom: [], icons: Object.create(null), muscles: Object.create(null) };
}
function cleanSet(s) {
  return { kg: num(s && s.kg, MAX.weight), reps: Math.round(num(s && s.reps, MAX.reps)) };
}
function cleanItem(it) {
  if (!it || typeof it.name !== "string" || !norm(it.name)) return null;
  return {
    id: typeof it.id === "string" ? it.id : uid(),
    name: norm(it.name),
    type: isType(it.type) ? it.type : guessType(it.name),
    unit: it.unit === "kg" ? "kg" : "lb",
    sets: Array.isArray(it.sets) ? it.sets.slice(0, MAX.sets).map(cleanSet) : [],
    draft: cleanSet(it.draft || { reps: 10 }),
    note: typeof it.note === "string" ? it.note.slice(0, MAX.note) : ""
  };
}
function load() {
  const s = blank();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved && typeof saved === "object") {
      if (saved.unit === "kg") s.unit = "kg";
      if (saved.cmp === "first") s.cmp = "first";   // what the dashboard compares with
      if (Array.isArray(saved.custom)) {
        s.custom = saved.custom.filter(n => typeof n === "string" && norm(n)).map(norm);
      }
      // Icons picked for an exercise, by name.
      if (saved.icons && typeof saved.icons === "object") {
        Object.keys(saved.icons).forEach(k => { if (isType(saved.icons[k])) s.icons[k] = saved.icons[k]; });
      }
      // Muscle groups picked for an exercise, by name.
      if (saved.muscles && typeof saved.muscles === "object") {
        Object.keys(saved.muscles).forEach(k => { if (isMuscle(saved.muscles[k])) s.muscles[k] = saved.muscles[k]; });
      }
      if (saved.days && typeof saved.days === "object") {
        Object.keys(saved.days).forEach(d => {
          if (!DAY_RE.test(d) || !Array.isArray(saved.days[d])) return;
          const items = saved.days[d].map(cleanItem).filter(Boolean);
          if (items.length) s.days[d] = items;
        });
      }
    }
  } catch (e) { }
  return s;
}
function save() {
  Object.keys(state.days).forEach(d => { if (!state.days[d].length) delete state.days[d]; });
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { }
}
const itemsOf = d => state.days[d] || [];
const ensureDay = d => state.days[d] || (state.days[d] = []);
const countSets = d => itemsOf(d).reduce((a, it) => a + it.sets.length, 0);
const weekDays = () => { const s = weekStart(view); return [0, 1, 2, 3, 4, 5, 6].map(i => addDays(s, i)); };
// The days with a workout in the week being shown. Anything saved on a future day waits until that day comes.
const weekWorkouts = () => weekDays().filter(d => d <= today && itemsOf(d).length);

// An exercise's icon: the one picked for it, else the exercise list's, else the one it was saved with.
// So exercises logged before the newer icons existed show them too.
const LIB_TYPE = new Map(LIBRARY.map(e => [keyOf(e.name), e.type]));
function typeOf(name, saved) {
  const k = keyOf(name);
  return isType(state.icons[k]) ? state.icons[k] : LIB_TYPE.get(k) || (isType(saved) ? saved : "custom");
}
function setIcon(name, t) {
  const k = keyOf(name);
  if (LIB_TYPE.get(k) === t) delete state.icons[k]; else state.icons[k] = t;
}
// An exercise's muscle group: the one picked for it, else the exercise list's, else a guess from its name.
const LIB_MUSCLE = new Map(LIBRARY.map(e => [keyOf(e.name), e.muscle]));
function muscleOf(name) {
  const k = keyOf(name);
  return isMuscle(state.muscles[k]) ? state.muscles[k] : LIB_MUSCLE.get(k) || guessMuscle(name);
}
function setMuscle(name, m) {
  const k = keyOf(name);
  if ((LIB_MUSCLE.get(k) || guessMuscle(name)) === m) delete state.muscles[k]; else state.muscles[k] = m;
}

// The most recent earlier day that has logged sets for this exercise.
function findPrev(name, before) {
  const k = keyOf(name);
  const ds = Object.keys(state.days).filter(d => d < before).sort();
  for (let i = ds.length - 1; i >= 0; i--) {
    const it = state.days[ds[i]].find(x => keyOf(x.name) === k && x.sets.length);
    if (it) return { d: ds[i], unit: it.unit, sets: it.sets };
  }
  return null;
}

// The workout to offer for "Repeat": the last same weekday, otherwise the last workout.
function repeatSource() {
  const ds = Object.keys(state.days).filter(d => d < view && state.days[d].length).sort();
  if (!ds.length) return null;
  const wd = parseDay(view).getDay();
  for (let i = ds.length - 1; i >= 0; i--) {
    if (parseDay(ds[i]).getDay() === wd) return { d: ds[i], same: true };
  }
  return { d: ds[ds.length - 1], same: false };
}
