// RepRise · Exercise cards: building them, the minimized summary, opening one at a time,
// the sets table, notes, and changing weight and reps.

// ---- Exercise cards ----
const cardsEl = $("cards");
const cardEls = new Map();

function stepperHTML(f, big) {
  return `<div class="stepper${big ? " big" : ""}">
      <button type="button" class="step" data-f="${f}" data-d="-1">${svg(P.minus)}</button>
      <label class="val"><input data-f="${f}" type="text" inputmode="${f === "kg" ? "decimal" : "numeric"}" autocomplete="off" enterkeyhint="done">${f === "kg" ? '<span class="u"></span>' : ""}</label>
      <button type="button" class="step" data-f="${f}" data-d="1">${svg(P.plus)}</button>
    </div>`;
}

let bodyIds = 0;
function buildCard(it) {
  const el = document.createElement("article");
  el.className = "card";
  el.innerHTML = `
    <div class="head">
      <h3 class="title"><button type="button" class="toggle" aria-expanded="false">
        <span class="ico">${svg(TYPES[typeOf(it.name, it.type)].icon)}</span>
        <span class="ttext"><span class="nm"></span><span class="sum"></span><span class="prev"></span></span>
        ${svg(P.chev, "chev")}
      </button></h3>
      <button type="button" class="iconbtn more" aria-haspopup="dialog">${svg(P.more)}</button>
    </div>
    <div class="body" hidden>
    <div class="sets"></div>
    <div class="editor">
      <div class="flabel">
        <span class="elabel">Weight</span>
        <div class="seg" role="group">
          <button type="button" data-u="lb">lbs</button><button type="button" data-u="kg">kg</button>
        </div>
      </div>
      ${stepperHTML("kg", true)}
      <div class="pair">
        <div><div class="flabel"><span>Reps</span></div>${stepperHTML("reps", false)}</div>
        <button type="button" class="log"></button>
      </div>
    </div>
    <div class="note">
      <button type="button" class="notebtn">${svg(P.note)}<span>Add note</span></button>
      <label class="notebox"><span>Note</span><textarea rows="1" maxlength="${MAX.note}" placeholder="How it felt, machine settings, form cues…"></textarea></label>
    </div>
    </div>`;

  // Names are user text, so they only ever go in via textContent / attributes.
  el.querySelector(".nm").textContent = it.name;
  const body = el.querySelector(".body");
  body.id = "card-body-" + (++bodyIds);
  el.querySelector(".toggle").setAttribute("aria-controls", body.id);
  el.querySelector(".toggle").addEventListener("click", () => toggleOpen(it));
  el.querySelector(".more").setAttribute("aria-label", `Edit, move or remove ${it.name}`);
  el.querySelector(".seg").setAttribute("aria-label", `Weight unit for ${it.name}`);

  el.querySelectorAll(".step").forEach(b => {
    const f = b.dataset.f, d = Number(b.dataset.d);
    b.setAttribute("aria-label", `${d > 0 ? "Increase" : "Decrease"} ${FIELD_LABEL[f]} for ${it.name}`);
    holdToRepeat(b, () => step(it, f, d));
  });
  el.querySelectorAll("input").forEach(inp => {
    inp.setAttribute("aria-label", `${FIELD_LABEL[inp.dataset.f]} for ${it.name}`);
    inp.addEventListener("focus", () => setTimeout(() => inp.select(), 0));
    inp.addEventListener("input", () => fitWidth(inp));
    inp.addEventListener("keydown", e => { if (e.key === "Enter") inp.blur(); });
    inp.addEventListener("change", () => typed(it, inp.dataset.f, inp.value));
  });
  el.querySelectorAll(".seg button").forEach(b =>
    b.addEventListener("click", () => setUnit(it, b.dataset.u)));
  el.querySelector(".more").addEventListener("click", () => openExMenu(it));
  el.querySelector(".log").addEventListener("click", () => logSet(it));
  el.querySelector(".sets").addEventListener("click", e => {
    const del = e.target.closest(".sdel");
    const row = e.target.closest(".sedit");
    if (del) deleteSet(it, Number(del.dataset.i));
    else if (row) toggleEdit(it, Number(row.dataset.i));
  });
  setupNote(it, el);
  return el;
}

// A note is saved as it's typed. Left empty, it folds back to the "Add note" button.
function setupNote(it, el) {
  const btn = el.querySelector(".notebtn"), box = el.querySelector(".notebox"), ta = box.querySelector("textarea");
  const show = open => { btn.hidden = open; box.hidden = !open; };
  btn.setAttribute("aria-label", `Add note for ${it.name}`);
  ta.setAttribute("aria-label", `Note for ${it.name}`);
  ta.value = it.note;
  show(!!it.note);
  btn.addEventListener("click", () => { show(true); fitNote(ta); ta.focus(); });
  ta.addEventListener("input", () => { it.note = ta.value; fitNote(ta); save(); });
  ta.addEventListener("blur", () => {
    it.note = ta.value = ta.value.trim();
    fitNote(ta);
    save();
    show(!!it.note);
  });
}
function fitNote(ta) {
  ta.style.height = "auto";
  ta.style.height = ta.scrollHeight + 2 + "px";
}
const fitNotes = () => cardsEl.querySelectorAll(".card.open .notebox:not([hidden]) textarea").forEach(fitNote);

// ---- One card open at a time; the others are minimized ----
let openId = null;                // stays the same across days, since every exercise has its own id
function showOpen(el, open) {
  el.classList.toggle("open", open);
  el.querySelector(".toggle").setAttribute("aria-expanded", String(open));
  el.querySelector(".body").hidden = !open;
  if (open) el.querySelectorAll(".notebox:not([hidden]) textarea").forEach(fitNote);
}
function toggleOpen(it) {
  const was = openId;
  openId = was === it.id ? null : it.id;
  if (was && editing.has(was)) {        // leave set editing when a card closes
    editing.delete(was);
    const w = itemsOf(view).find(x => x.id === was);
    if (w) updateCard(w);
  }
  cardEls.forEach((el, id) => showOpen(el, id === openId));
  if (!openId) return;
  // Closing the card above can move this one out of sight, so bring it back.
  const el = cardEls.get(openId), r = el.getBoundingClientRect();
  if (r.top < header.offsetHeight || r.bottom > innerHeight - document.querySelector(".tabs").offsetHeight) {
    el.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
  }
}

function fitWidth(inp) {
  inp.style.width = (Math.max(1, inp.value.length) + 0.6) + "ch";
}
function setVal(inp, v) {
  inp.value = v;
  fitWidth(inp);
}

// The steppers change the set being edited, or the draft for the next set.
function target(it) {
  const i = editing.get(it.id);
  return i != null && it.sets[i] ? it.sets[i] : it.draft;
}

function renderSets(it, box) {
  const prev = prevCache.get(it.id);
  const n = Math.max(it.sets.length, prev ? prev.sets.length : 0);
  box.hidden = n === 0;
  box.classList.toggle("has-prev", !!prev);
  if (!n) { box.textContent = ""; return; }
  const ed = editing.get(it.id);
  let html = `<div class="srow shead"><div class="sgrid"><span>Set</span>${prev ? "<span>Previous</span>" : ""}<span>Lifted</span></div></div>`;
  for (let i = 0; i < n; i++) {
    const s = it.sets[i], p = prev && prev.sets[i];
    const pCell = prev ? `<span class="sp">${p ? shortSet(p, it.unit) : "—"}</span>` : "";
    if (s) {
      const t = trend(s, p);
      const val = s.kg > 0
        ? `${fmt(toDisp(s.kg, it.unit))}<small>${UNIT_LABEL[it.unit]}</small>× ${s.reps}`
        : `${s.reps}<small>reps</small>`;
      const label = `Set ${i + 1}: ${setText(s, it.unit)}` +
        (p ? `, last time ${setText(p, it.unit)}${t > 0 ? ", better" : t < 0 ? ", lower" : ""}` : "") + ". Tap to edit";
      html += `<div class="srow${ed === i ? " sel" : ""}">
          <button type="button" class="sgrid sedit" data-i="${i}" aria-label="${label}" aria-pressed="${ed === i}">
            <span class="sn">${i + 1}</span>${pCell}
            <span class="sv">${val}${t ? svg(t > 0 ? P.up : P.down, "tr " + (t > 0 ? "up" : "down")) : ""}</span>
          </button>
          <button type="button" class="iconbtn sdel" data-i="${i}" aria-label="Delete set ${i + 1}">${svg(P.x)}</button>
        </div>`;
    } else {
      html += `<div class="srow ghost"><div class="sgrid"><span class="sn">${i + 1}</span>${pCell}<span class="sv">—</span></div></div>`;
    }
  }
  box.innerHTML = html;
}

function updateCard(it, bump) {
  const el = cardEls.get(it.id);
  if (!el) return;
  if (editing.has(it.id) && !it.sets[editing.get(it.id)]) editing.delete(it.id);
  const ed = editing.has(it.id) ? editing.get(it.id) : null;
  const t = target(it);
  const inputs = {};
  el.querySelectorAll("input").forEach(i => inputs[i.dataset.f] = i);
  setVal(inputs.kg, fmt(toDisp(t.kg, it.unit)));
  setVal(inputs.reps, String(t.reps));
  el.querySelector(".u").textContent = UNIT_LABEL[it.unit];
  el.querySelectorAll(".seg button").forEach(b =>
    b.setAttribute("aria-pressed", String(b.dataset.u === it.unit)));
  el.querySelectorAll('.step[data-d="-1"]').forEach(b => { b.disabled = t[b.dataset.f] <= 0; });

  el.querySelector(".editor").classList.toggle("editing", ed !== null);
  el.querySelector(".elabel").textContent = ed !== null ? `Editing set ${ed + 1}` : "Weight";
  const log = el.querySelector(".log");
  log.classList.toggle("done", ed !== null);
  log.innerHTML = ed !== null
    ? `${svg(P.check)}<span>Done</span>`
    : `${svg(P.plus)}<span>Log set ${it.sets.length + 1}</span>`;
  log.disabled = ed === null && (t.reps <= 0 || it.sets.length >= MAX.sets);

  const prev = prevCache.get(it.id);
  let prevLine = "";
  if (prev) {
    const best = prev.sets.reduce((a, s) => score(s) > score(a) ? s : a);
    prevLine = `Last time ${fmtDay(prev.d, SHORT)} · best ${setText(best, it.unit)}`;
  }
  el.querySelector(".prev").textContent = prevLine;

  // The minimized card's summary: sets so far and the best one, or what to beat.
  const sum = el.querySelector(".sum");
  const prevBest = prev && prev.sets.reduce((a, s) => score(s) > score(a) ? s : a);
  if (it.sets.length) {
    const best = it.sets.reduce((a, s) => score(s) > score(a) ? s : a);
    const tr = trend(best, prevBest);
    // The best set and its ▲/▼ stay together on one line.
    const nw = document.createElement("span");
    nw.className = "nw";
    nw.textContent = `best ${setText(best, it.unit)}`;
    if (tr) nw.insertAdjacentHTML("beforeend", svg(tr > 0 ? P.up : P.down, "tr " + (tr > 0 ? "up" : "down")) +
      `<span class="vh"> ${tr > 0 ? "better" : "lower"} than last time</span>`);
    sum.replaceChildren(`${plural(it.sets.length, "set")} · `, nw);
  } else {
    sum.textContent = prevBest ? `No sets yet · last time ${setText(prevBest, it.unit)}` : "No sets yet";
  }
  renderSets(it, el.querySelector(".sets"));

  if (bump && inputs[bump]) {
    const n = inputs[bump];
    n.classList.remove("bump"); void n.offsetWidth; n.classList.add("bump");
  }
}

function renderCards() {
  const items = itemsOf(view);
  prevCache = new Map(items.map(it => [it.id, findPrev(it.name, view)]));
  cardsEl.textContent = "";
  cardEls.clear();
  items.forEach(it => {
    const el = buildCard(it);
    cardsEl.appendChild(el);
    cardEls.set(it.id, el);
    updateCard(it);
    showOpen(el, it.id === openId);
  });
  fitNotes();
  renderMeta();
}

let repeatSrc = null;
function renderMeta() {
  const n = itemsOf(view).length;
  const sets = countSets(view);
  if (onDash()) renderDash();
  else $("sub").textContent = (view === today ? "Today" : fmtDay(view, SHORT)) +
    (n ? ` · ${plural(n, "exercise")} · ${plural(sets, "set")}` : "");

  $("empty").hidden = n > 0;
  if (!n) {
    $("emptyTitle").textContent = view === today ? "Ready to lift?" : `No workout on ${weekdayName(view)}`;
    $("emptyText").textContent = view === today
      ? "Search above or type any exercise name to add it to today’s workout."
      : "Add exercises above to log what you did that day.";
    repeatSrc = repeatSource();
    $("repeat").hidden = !repeatSrc;
    if (repeatSrc) {
      const names = itemsOf(repeatSrc.d).map(it => it.name);
      $("repeatTitle").textContent = repeatSrc.same
        ? `Repeat last ${weekdayName(repeatSrc.d)}’s workout`
        : "Repeat your last workout";
      $("repeatText").textContent = `${fmtDay(repeatSrc.d, SHORT)} · ${names.slice(0, 3).join(", ")}` +
        (names.length > 3 ? ` +${names.length - 3} more` : "");
    }
  }

  $("actions").hidden = !weekWorkouts().length;
  $("copy").hidden = $("clear").hidden = n === 0;
  renderWeek();
}

// ---- Changing numbers ----
function commit(it, bump) {
  save();
  updateCard(it, bump);
  renderMeta();
}

function step(it, f, dir) {
  const t = target(it);
  if (f === "kg") {
    // Snap to the nearest step, so 61.2 kg goes to 62.5 / 60.
    const s = STEP[it.unit];
    const cur = toDisp(t.kg, it.unit);
    const n = dir > 0 ? Math.floor(cur / s + 1e-3) + 1 : Math.ceil(cur / s - 1e-3) - 1;
    const v = Math.min(Math.max(n * s, 0), MAX.weight);
    if (v === round1(cur)) return;
    t.kg = toKg(v, it.unit);
  } else {
    const v = Math.min(Math.max(t.reps + dir, 0), MAX.reps);
    if (v === t.reps) return;
    t.reps = v;
  }
  commit(it, f);
  if (navigator.vibrate) navigator.vibrate(8);
}

function typed(it, f, raw) {
  const t = target(it);
  const v = parseFloat(String(raw).replace(",", "."));
  if (Number.isFinite(v) && v >= 0) {
    if (f === "kg") t.kg = toKg(Math.min(round1(v), MAX.weight), it.unit);
    else t.reps = Math.min(Math.round(v), MAX.reps);
  }
  commit(it);
}

function setUnit(it, u) {
  if (it.unit === u) return;
  it.unit = u;        // weights are converted, not relabelled
  state.unit = u;     // new exercises start in this unit
  commit(it, "kg");
}

function logSet(it) {
  if (editing.has(it.id)) {           // "Done" while editing a set
    editing.delete(it.id);
    commit(it);
    return;
  }
  const d = it.draft;
  if (d.reps <= 0 || it.sets.length >= MAX.sets) return;
  it.sets.push({ kg: d.kg, reps: d.reps });
  commit(it);
  const row = cardEls.get(it.id).querySelector(`.sedit[data-i="${it.sets.length - 1}"]`);
  if (row) row.parentElement.classList.add("new");
  if (navigator.vibrate) navigator.vibrate(25);
}

function toggleEdit(it, i) {
  if (editing.get(it.id) === i) editing.delete(it.id);
  else editing.set(it.id, i);
  updateCard(it);
}

function deleteSet(it, i) {
  const [s] = it.sets.splice(i, 1);
  if (!s) return;
  const ed = editing.get(it.id);
  if (ed === i) editing.delete(it.id);
  else if (ed > i) editing.set(it.id, ed - 1);
  commit(it);
  toast(`Deleted set ${i + 1}`, "Undo", () => {
    it.sets.splice(Math.min(i, it.sets.length), 0, s);
    editing.delete(it.id);
    commit(it);
  });
}

// Tap to change by one step; press and hold to keep changing.
// A finger that starts scrolling on a button does not change anything.
function holdToRepeat(btn, fn) {
  let delay, rep, held = false, live = false, lastUp = 0;
  const stop = () => { clearTimeout(delay); clearInterval(rep); live = false; };
  btn.addEventListener("pointerdown", e => {
    if (btn.disabled || (e.pointerType === "mouse" && e.button !== 0)) return;
    held = false; live = true;
    delay = setTimeout(() => { held = true; fn(); rep = setInterval(fn, 90); }, 420);
  });
  btn.addEventListener("pointerup", () => {
    lastUp = performance.now();
    if (live && !held) fn();
    stop();
  });
  btn.addEventListener("pointercancel", stop);
  btn.addEventListener("pointerleave", stop);
  // Keyboard and screen readers send a click without pointer events.
  btn.addEventListener("click", () => { if (performance.now() - lastUp > 800) fn(); });
  btn.addEventListener("contextmenu", e => e.preventDefault());
}
