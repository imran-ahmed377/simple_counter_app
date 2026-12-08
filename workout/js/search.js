// RepRise · The search box and its dropdown, and the + Custom pop-up.

// ---- Search box and dropdown ----
const header = $("top"), q = $("q"), list = $("list"), clearq = $("clearq"), scrim = $("scrim");
let opts = [], active = -1, closeTimer;

function entries() {
  const seen = new Set(), out = [];
  // type: the icon shown; group: where a listed exercise sits in the list.
  const push = (name, type, custom, group) => {
    const k = keyOf(name);
    if (seen.has(k)) return;
    seen.add(k);
    out.push({ name, type, custom, k, group });
  };
  state.custom.forEach(n => push(n, typeOf(n, guessType(n)), true));
  LIBRARY.forEach(e => push(e.name, typeOf(e.name, e.type), false, e.type));
  return out;
}

function recentKeys() {
  const out = [];
  const ds = Object.keys(state.days).sort().reverse();
  for (const d of ds) {
    for (const it of state.days[d].slice().reverse()) {
      const k = keyOf(it.name);
      if (!out.includes(k)) out.push(k);
      if (out.length >= 5) return out;
    }
  }
  return out;
}

function buildGroups(query) {
  const all = entries();
  const qq = keyOf(query);
  if (!qq) {
    const byKey = new Map(all.map(e => [e.k, e]));
    const recent = recentKeys().filter(k => byKey.has(k)).map(k => byKey.get(k));
    const groups = [];
    if (recent.length) groups.push({ title: "Recent", items: recent, showType: true });
    const mine = all.filter(e => e.custom);
    if (mine.length) groups.push({ title: "Your exercises", items: mine, removable: true });
    Object.keys(TYPES).forEach(t => {
      const items = all.filter(e => !e.custom && e.group === t).sort((a, b) => a.name.localeCompare(b.name));
      if (items.length) groups.push({ title: TYPES[t].label, items });
    });
    return groups;
  }
  const stem = t => t.length > 2 ? t.replace(/ies$/, "y").replace(/(es|ed|s|d)$/, "") : t;
  const tokens = qq.split(" ").map(stem);
  const scored = [];
  all.forEach((e, i) => {
    const hay = e.k + " " + (e.custom ? "custom" : TYPES[e.group].label.toLowerCase()) + " " + MUSCLES[muscleOf(e.name)].toLowerCase();
    if (!tokens.every(t => hay.includes(t))) return;
    const rank = e.k.startsWith(qq) ? 0 : e.k.split(/[\s-]+/).some(w => w.startsWith(tokens[0])) ? 1 : 2;
    scored.push({ e, rank, i });
  });
  scored.sort((a, b) => a.rank - b.rank || a.i - b.i);
  const groups = [];
  if (!all.some(e => e.k === qq)) groups.push({ items: [{ create: true, name: norm(query) }] });
  if (scored.length) groups.push({ items: scored.map(s => s.e), showType: true, removable: true });
  return groups;
}

function renderList() {
  const groups = buildGroups(q.value);
  list.textContent = "";
  opts = [];
  active = -1;
  groups.forEach(g => {
    if (g.title) {
      const h = document.createElement("li");
      h.className = "grp";
      h.setAttribute("role", "presentation");
      h.textContent = g.title;
      list.appendChild(h);
    }
    g.items.forEach(e => {
      const li = document.createElement("li");
      li.id = "opt-" + opts.length;
      li.className = "opt" + (e.create ? " create" : "");
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", "false");
      li.innerHTML = `<span class="ico sm">${svg(e.create ? P.plus : TYPES[e.type].icon)}</span><span class="oname"></span>`;
      const nm = li.querySelector(".oname");
      if (e.create) {
        nm.append("Add “");
        const b = document.createElement("b");
        b.textContent = e.name;
        nm.append(b, "”");
      } else {
        nm.textContent = e.name;
      }
      if (!e.create && e.custom && g.removable) {
        const del = document.createElement("button");
        del.type = "button";
        del.className = "iconbtn odel";
        del.setAttribute("aria-label", `Remove ${e.name} from your exercises`);
        del.innerHTML = svg(P.x);
        del.addEventListener("click", ev => { ev.stopPropagation(); removeCustom(e.name); });
        li.appendChild(del);
      } else if (!e.create && g.showType) {
        const t = document.createElement("span");
        t.className = "otype";
        t.textContent = e.custom ? "Custom" : TYPES[e.type].label;
        li.appendChild(t);
      }
      li.addEventListener("click", () => choose(e));
      list.appendChild(li);
      opts.push({ el: li, e });
    });
  });
  list.scrollTop = 0;
  // While typing, highlight the best match so Enter picks it.
  if (q.value.trim() && opts.length) setActive(opts.length > 1 && opts[0].e.create ? 1 : 0);
  else q.removeAttribute("aria-activedescendant");
}

function setActive(i) {
  if (opts[active]) {
    opts[active].el.classList.remove("active");
    opts[active].el.setAttribute("aria-selected", "false");
  }
  active = i;
  const o = opts[i];
  if (!o) { q.removeAttribute("aria-activedescendant"); return; }
  o.el.classList.add("active");
  o.el.setAttribute("aria-selected", "true");
  q.setAttribute("aria-activedescendant", o.el.id);
  const top = o.el.offsetTop, bottom = top + o.el.offsetHeight;
  if (top < list.scrollTop) list.scrollTop = top - 6;
  else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight + 6;
}

// Keep the dropdown above the on-screen keyboard.
function sizeList() {
  if (list.hidden) return;
  const vv = window.visualViewport;
  const bottom = vv ? vv.offsetTop + vv.height : window.innerHeight;
  const top = list.getBoundingClientRect().top;
  list.style.maxHeight = Math.max(150, Math.min(440, bottom - top - 12)) + "px";
}

function openList() {
  clearTimeout(closeTimer);
  if (!list.hidden) return;
  header.classList.add("searching");
  scrim.hidden = false;
  list.hidden = false;
  q.setAttribute("aria-expanded", "true");
  renderList();
  requestAnimationFrame(sizeList);
}

function closeList() {
  clearTimeout(closeTimer);
  list.hidden = true;
  scrim.hidden = true;
  header.classList.remove("searching");
  q.setAttribute("aria-expanded", "false");
  q.removeAttribute("aria-activedescendant");
  active = -1;
}

function choose(e) {
  let name = e.name, type = e.type;
  if (e.create) {
    name = norm(name);
    if (!name) return;
    const known = entries().find(x => x.k === keyOf(name));
    if (known) {
      name = known.name;
      type = known.type;
    } else {
      state.custom.unshift(name);
      type = guessType(name);
    }
    if (e.icon && e.icon !== type) {   // picked in the Custom dialog
      setIcon(name, e.icon);
      type = e.icon;
    }
    if (e.muscle) setMuscle(name, e.muscle);
  }
  q.value = "";
  clearq.hidden = true;
  closeList();
  q.blur();
  addItem(name, type);
}

function removeCustom(name) {
  state.custom = state.custom.filter(n => keyOf(n) !== keyOf(name));
  save();
  renderList();
  sizeList();
}

q.addEventListener("focus", openList);
q.addEventListener("click", openList);
q.addEventListener("input", () => {
  clearq.hidden = !q.value;
  if (list.hidden) openList();
  else renderList();
});
q.addEventListener("blur", () => { closeTimer = setTimeout(closeList, 150); });
q.addEventListener("keydown", e => {
  if (e.key === "ArrowDown") {
    e.preventDefault();
    openList();
    setActive(Math.min(active + 1, opts.length - 1));
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    setActive(Math.max(active - 1, 0));
  } else if (e.key === "Enter") {
    e.preventDefault();
    if (opts[active]) choose(opts[active].e);
    else if (norm(q.value)) choose({ create: true, name: q.value });
  } else if (e.key === "Escape") {
    e.preventDefault();
    q.value = "";
    clearq.hidden = true;
    closeList();
    q.blur();
  }
});
// Tapping inside the dropdown must not take focus away from the search box.
list.addEventListener("mousedown", e => e.preventDefault());
clearq.addEventListener("mousedown", e => e.preventDefault());
clearq.innerHTML = svg(P.x);
clearq.addEventListener("click", () => {
  q.value = "";
  clearq.hidden = true;
  q.focus();
  renderList();
});
$("cancel").addEventListener("click", () => {
  q.value = "";
  clearq.hidden = true;
  closeList();
  q.blur();
});
scrim.addEventListener("click", () => { closeList(); q.blur(); });
if (window.visualViewport) window.visualViewport.addEventListener("resize", sizeList);

// ---- Custom exercise dialog ----
const dlg = $("customDlg"), customName = $("customName"), customIcon = makePicker("customIcon");
const customMuscle = makeMuscleMenu("customMuscle");
const checkName = () => { $("customAdd").disabled = !norm(customName.value); };
$("customBtn").innerHTML = `${svg(P.plus)}<span>Custom</span>`;
$("customBtn").addEventListener("click", () => {
  customName.value = "";
  checkName();
  customIcon.set("custom");
  customIcon.touched = false;
  customMuscle.value = "other";
  customMuscle.touched = false;
  dlg.showModal();
  customName.focus();
});
customName.addEventListener("input", () => {
  checkName();
  if (!customIcon.touched) customIcon.set(iconForName(customName.value, "custom"));
  if (!customMuscle.touched) customMuscle.value = muscleForName(customName.value, "other");
});
$("customCancel").addEventListener("click", () => dlg.close());
[dlg, exDlg, renameDlg].forEach(d => d.addEventListener("click", e => {
  const r = d.getBoundingClientRect();
  if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) d.close();
}));
$("customForm").addEventListener("submit", () => choose({ create: true, name: customName.value, icon: customIcon.get(), muscle: customMuscle.value }));
