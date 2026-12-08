// RepRise · The icon picker and muscle group menu used by the Custom and Edit pop-ups.

// ---- Icon picker: a row of icons to choose from ----
function makePicker(id) {
  const box = $(id), out = $(id + "Name");
  box.innerHTML = Object.keys(TYPES).map(t => `<label title="${TYPES[t].label}"><input type="radio" name="${id}" value="${t}"
    aria-label="${TYPES[t].label}"><span>${svg(TYPES[t].icon)}</span></label>`).join("");
  const p = {
    touched: false,               // once an icon is tapped, typing a name no longer changes it
    get: () => box.querySelector("input:checked").value,
    set(t) {
      box.querySelector(`input[value="${t}"]`).checked = true;
      out.textContent = TYPES[t].label;
    }
  };
  box.addEventListener("change", () => { p.touched = true; out.textContent = TYPES[p.get()].label; });
  return p;
}
// Muscle group menus. Until one is picked, they follow the name typed.
function makeMuscleMenu(id) {
  const sel = $(id);
  sel.innerHTML = Object.keys(MUSCLES).map(m => `<option value="${m}">${MUSCLES[m]}</option>`).join("");
  sel.insertAdjacentHTML("afterend", svg(P.chev));
  sel.touched = false;
  sel.addEventListener("change", () => { sel.touched = true; });
  return sel;
}
function muscleForName(raw, fallback) {
  const known = entries().find(x => x.k === keyOf(norm(raw)));
  if (known) return muscleOf(known.name);
  const g = guessMuscle(raw);
  return g !== "other" ? g : fallback;
}

// The icon a typed name would get: a known exercise's, else a guess from the name.
function iconForName(raw, fallback) {
  const known = entries().find(x => x.k === keyOf(norm(raw)));
  if (known) return known.type;
  const g = guessType(raw);
  return g !== "custom" ? g : fallback;
}
