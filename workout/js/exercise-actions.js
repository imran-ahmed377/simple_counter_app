// RepRise · Adding, removing and repeating exercises, the ⋯ menu (move up/down), and Edit exercise.

// ---- Adding and removing exercises ----
function newItem(name, type, unit, first) {
  return {
    id: uid(), name, type, unit, sets: [], note: "",
    draft: first ? { kg: first.kg, reps: first.reps || 10 } : { kg: 0, reps: 10 }
  };
}

function addItem(name, type) {
  const prev = findPrev(name, view);
  const it = newItem(name, type, prev ? prev.unit : state.unit, prev && prev.sets[0]);
  ensureDay(view).push(it);
  openId = it.id;
  save();
  renderCards();
  const el = cardEls.get(it.id);
  el.classList.add("new");
  setTimeout(() => el.scrollIntoView({
    behavior: reduceMotion.matches ? "auto" : "smooth", block: "nearest"
  }), 80);
}

function repeatWorkout() {
  if (!repeatSrc) return;
  const src = itemsOf(repeatSrc.d);
  const list = ensureDay(view), first = list.length;
  src.forEach(s => list.push(newItem(s.name, s.type, s.unit, s.sets[0] || s.draft)));
  openId = list[first].id;
  save();
  renderCards();
  toast(`Added ${plural(src.length, "exercise")} from ${fmtDay(repeatSrc.d, { month: "short", day: "numeric" })}`);
}
$("repeatIco").innerHTML = svg(P.repeat);
$("repeat").addEventListener("click", repeatWorkout);

function removeItem(it) {
  const day = view;
  const list = itemsOf(day);
  const i = list.indexOf(it);
  if (i < 0) return;
  list.splice(i, 1);
  editing.delete(it.id);
  save();
  renderCards();
  toast(`Removed ${it.name}`, "Undo", () => {
    const l = ensureDay(day);
    l.splice(Math.min(i, l.length), 0, it);
    save();
    if (view === day) renderCards(); else renderMeta();
  });
}

// ---- Exercise menu: edit name, move up or down, remove ----
const exDlg = $("exDlg");
let exItem = null;
$("exRename").innerHTML = `${svg(P.note)}<span>Edit exercise</span>`;
$("exUp").innerHTML = `${svg(P.moveUp)}<span>Move up</span>`;
$("exDown").innerHTML = `${svg(P.moveDown)}<span>Move down</span>`;
$("exRemove").innerHTML = `${svg(P.x)}<span>Remove exercise</span>`;

function openExMenu(it) {
  const list = itemsOf(view), i = list.indexOf(it);
  if (i < 0) return;
  exItem = it;
  $("exName").textContent = it.name;
  $("exPos").textContent = `Exercise ${i + 1} of ${list.length}`;
  $("exPos").hidden = $("exUp").hidden = $("exDown").hidden = list.length < 2;
  $("exUp").disabled = i === 0;
  $("exDown").disabled = i === list.length - 1;
  exDlg.showModal();
}
const fromMenu = fn => () => {
  const it = exItem;
  exDlg.close();
  if (it) fn(it);
};
$("exRename").addEventListener("click", fromMenu(openRename));
$("exUp").addEventListener("click", fromMenu(it => moveItem(it, -1)));
$("exDown").addEventListener("click", fromMenu(it => moveItem(it, 1)));
$("exRemove").addEventListener("click", fromMenu(removeItem));
$("exCancel").addEventListener("click", () => exDlg.close());

function moveItem(it, dir) {
  const list = itemsOf(view), i = list.indexOf(it), j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  save();
  renderCards();
  const el = cardEls.get(it.id);
  el.classList.add("new");
  el.querySelector(".more").focus({ preventScroll: true });
  el.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "nearest" });
}

// ---- Edit name and icon. A new name: this day only, or every day it was logged. ----
const renameDlg = $("renameDlg"), renameName = $("renameName"), renameIcon = makePicker("renameIcon");
const renameMuscle = makeMuscleMenu("renameMuscle");
let renaming = null, renameFrom = "custom", renameMuscleFrom = "other";

function openRename(it) {
  renaming = it;
  const k = keyOf(it.name);
  const others = Object.keys(state.days).filter(d => d !== view && state.days[d].some(x => keyOf(x.name) === k)).length;
  renameName.value = it.name;
  renameFrom = typeOf(it.name, it.type);
  renameIcon.set(renameFrom);
  renameIcon.touched = false;
  renameMuscle.value = renameMuscleFrom = muscleOf(it.name);
  renameMuscle.touched = false;
  $("renameSave").disabled = false;
  $("renameAll").checked = false;
  $("renameAllRow").hidden = !others;
  $("renameAllText").textContent = `Also rename it on ${plural(others, "other day")}`;
  renameDlg.showModal();
  renameName.focus();
  renameName.select();
}
renameName.addEventListener("input", () => {
  $("renameSave").disabled = !norm(renameName.value);
  if (!renameIcon.touched) renameIcon.set(iconForName(renameName.value, renameFrom));
  if (!renameMuscle.touched) renameMuscle.value = muscleForName(renameName.value, renameMuscleFrom);
});
$("renameCancel").addEventListener("click", () => renameDlg.close());
$("renameForm").addEventListener("submit", () => {
  if (renaming) renameItem(renaming, renameName.value, $("renameAll").checked, renameIcon.get(), renameMuscle.value);
});

function renameItem(it, raw, everywhere, icon, muscle) {
  let name = norm(raw);
  if (!name) return;
  const k = keyOf(name), oldK = keyOf(it.name);
  const lib = LIBRARY.find(e => keyOf(e.name) === k);
  if (lib) name = lib.name;              // a listed exercise keeps its usual spelling

  const targets = everywhere ? Object.values(state.days).flat().filter(x => keyOf(x.name) === oldK) : [it];
  const renamed = targets.some(x => x.name !== name);
  const iconChanged = icon !== typeOf(it.name, it.type), muscleChanged = muscle !== muscleOf(it.name);
  if (!renamed && !iconChanged && !muscleChanged) return;
  const before = targets.map(x => [x, x.name, x.type]), custom = state.custom.slice();
  const icons = Object.assign(Object.create(null), state.icons), muscles = Object.assign(Object.create(null), state.muscles);
  targets.forEach(x => { x.name = name; x.type = icon; });
  setIcon(name, icon);                   // the icon and muscle group go with the name, on every day
  setMuscle(name, muscle);

  // Keep the new name in "Your exercises" so it can be picked again.
  if (!lib) {
    const at = state.custom.findIndex(n => keyOf(n) === k);
    const old = everywhere ? state.custom.findIndex(n => keyOf(n) === oldK) : -1;
    if (at >= 0) state.custom[at] = name;
    else if (old >= 0) state.custom[old] = name;
    else state.custom.unshift(name);
  }
  if (everywhere && oldK !== k) state.custom = state.custom.filter(n => keyOf(n) !== oldK);

  save();
  renderCards();
  const msg = renamed ? `Renamed to ${name}` : iconChanged && muscleChanged ? "Changes saved"
    : iconChanged ? "Icon changed" : `Muscle group: ${MUSCLES[muscle]}`;
  toast(msg, "Undo", () => {
    before.forEach(([x, n, t]) => { x.name = n; x.type = t; });
    state.custom = custom;
    state.icons = icons;
    state.muscles = muscles;
    save();
    renderCards();
  });
}

function clearDay() {
  const day = view;
  const items = itemsOf(day);
  if (!items.length) return;
  delete state.days[day];
  editing.clear();
  save();
  renderCards();
  window.scrollTo({ top: 0 });
  toast("Workout cleared", "Undo", () => {
    state.days[day] = items.concat(itemsOf(day));
    save();
    if (view === day) renderCards(); else renderMeta();
  });
}
$("clear").addEventListener("click", clearDay);
