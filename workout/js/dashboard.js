// RepRise · The dashboard: the last 2 months by muscle group, with a chart and history for each exercise.

// ---- Dashboard: heaviest set, total reps and number of sets per workout, for each exercise ----
const DASH_MONTHS = 2;            // how far back the dashboard goes; older workouts stay saved
const onDash = () => location.hash === "#dashboard";
let openEx = null;                // names (as keys) of the expanded exercises; null until first shown
const charted = new Map();        // exercise key → the measure picked for its chart

// Exercises never done with weight have no weight measure.
const measures = h => h.byReps ? ["reps", "sets"] : ["weight", "reps", "sets"];
const unitFor = (h, m, n) => m === "weight" ? UNIT_LABEL[h.unit] : Math.abs(n) === 1 ? m.slice(0, -1) : m;

// The same date 2 months ago, or that month's last day if it's shorter (Apr 30 → Feb 28).
function dashStart() {
  const dt = parseDay(today), day = dt.getDate();
  dt.setMonth(dt.getMonth() - DASH_MONTHS);
  if (dt.getDate() !== day) dt.setDate(0);
  return dayStr(dt);
}

function growthData() {
  const map = new Map(), from = dashStart();
  const heavier = (a, b) => a.kg > b.kg + 1e-6 || (Math.abs(a.kg - b.kg) <= 1e-6 && a.reps > b.reps);
  Object.keys(state.days).filter(d => d >= from && d <= today).sort().forEach(d => {
    state.days[d].forEach(it => {
      const sets = it.sets.filter(s => s.reps > 0);
      if (!sets.length) return;
      const top = sets.reduce((a, s) => heavier(s, a) ? s : a);
      const reps = sets.reduce((a, s) => a + s.reps, 0);
      const k = keyOf(it.name);
      if (!map.has(k)) map.set(k, { k, points: [] });
      const h = map.get(k);
      h.name = it.name; h.type = typeOf(it.name, it.type); h.unit = it.unit;   // from the latest workout
      const last = h.points[h.points.length - 1];
      if (last && last.d === d) {
        last.sets += sets.length;
        last.reps += reps;
        if (heavier(top, last.top)) last.top = top;
      } else {
        h.points.push({ d, top, reps, sets: sets.length });
      }
    });
  });
  const out = [...map.values()];
  out.forEach(h => {
    h.byReps = h.points.every(p => p.top.kg <= 0);
    h.points.forEach(p => { p.val = { weight: round1(toDisp(p.top.kg, h.unit)), reps: p.reps, sets: p.sets }; });
    const n = h.points.length;
    h.first = h.points[0];
    h.now = h.points[n - 1];
    h.base = state.cmp === "first" ? h.first : h.points[Math.max(0, n - 2)];
    h.main = measures(h)[0];
    h.diff = m => round1(h.now.val[m] - h.base.val[m]);
  });
  return out.sort((a, b) => a.now.d < b.now.d ? 1 : a.now.d > b.now.d ? -1 : 0);
}

// Whole days since 1970, so daylight saving never shifts a point.
const dayNum = s => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d) / 864e5; };

function sparkline(h) {
  const W = 56, H = 28, p = 4;
  const t0 = dayNum(h.first.d), t1 = dayNum(h.now.d);
  const vs = h.points.map(x => x.val[h.main]), lo = Math.min(...vs), hi = Math.max(...vs);
  const xy = h.points.map(x => [
    p + (dayNum(x.d) - t0) / (t1 - t0) * (W - 2 * p),
    hi === lo ? H / 2 : H - p - (x.val[h.main] - lo) / (hi - lo) * (H - 2 * p)
  ].map(round1));
  const end = xy[xy.length - 1];
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M${xy.map(a => a.join(" ")).join("L")}"/><circle cx="${end[0]}" cy="${end[1]}" r="3.5"/></svg>`;
}

// Round axis values, about three steps apart.
function niceScale(lo, hi, whole) {
  const raw = Math.max((hi - lo) / 3, whole ? 1 : 2.5);   // never finer than a small plate
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  let step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(v => v >= raw - 1e-9);
  if (whole) step = Math.ceil(step);
  let a = Math.floor(lo / step + 1e-9) * step, b = Math.ceil(hi / step - 1e-9) * step;
  if (a === b) { a = Math.max(0, a - step); b += step; }
  const ticks = [];
  for (let v = a; v <= b + step / 2; v += step) ticks.push(round1(v));
  return { a, b, ticks };
}

function drawChart(box, h, m) {
  const W = Math.max(220, box.clientWidth), H = 176;
  const vs = h.points.map(p => p.val[m]);
  const { a, b, ticks } = niceScale(Math.min(...vs), Math.max(...vs), m !== "weight");
  const L = Math.max(...ticks.map(t => fmt(t).length)) * 7 + 12, R = 8, T = 20, B = 26;
  const t0 = dayNum(h.first.d), span = dayNum(h.now.d) - t0;
  const X = d => L + (dayNum(d) - t0) / span * (W - L - R);
  const Y = v => T + (b - v) / (b - a) * (H - T - B);
  const xy = h.points.map(p => [round1(X(p.d)), round1(Y(p.val[m]))]);
  const dateOpts = { month: "short", day: "numeric" };
  const dots = h.points.length <= 16 ? xy : xy.slice(-1);

  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" aria-hidden="true">
      ${ticks.map(t => `<line class="grid" x1="${L}" x2="${W - R}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${L - 8}" y="${Y(t) + 4}" text-anchor="end">${fmt(t)}</text>`).join("")}
      <text x="${L}" y="${H - 4}">${fmtDay(h.first.d, dateOpts)}</text>
      <text x="${W - R}" y="${H - 4}" text-anchor="end">${fmtDay(h.now.d, dateOpts)}</text>
      <line class="cross" y1="${T - 8}" y2="${H - B}" visibility="hidden"/>
      <path class="line" d="M${xy.map(p => p.join(" ")).join("L")}"/>
      ${dots.map(p => `<circle class="pt" cx="${p[0]}" cy="${p[1]}" r="5"/>`).join("")}
      <circle class="pt sel" r="7" visibility="hidden"/>
    </svg><div class="tip" role="status" hidden><strong></strong><span></span></div>`;

  const cross = box.querySelector(".cross"), sel = box.querySelector(".sel"), tip = box.querySelector(".tip");
  let at = -1;
  const show = i => {
    at = i;
    const on = i >= 0;
    cross.setAttribute("visibility", on ? "visible" : "hidden");
    sel.setAttribute("visibility", on ? "visible" : "hidden");
    tip.hidden = !on;
    if (!on) return;
    const p = h.points[i], [x, y] = xy[i];
    cross.setAttribute("x1", x); cross.setAttribute("x2", x);
    sel.setAttribute("cx", x); sel.setAttribute("cy", y);
    tip.querySelector("strong").textContent = m === "weight" ? setText(p.top, h.unit) : `${p.val[m]} ${unitFor(h, m, p.val[m])}`;
    tip.querySelector("span").textContent = fmtDay(p.d, SHORT);
    tip.style.left = Math.min(Math.max(x - tip.offsetWidth / 2, 0), W - tip.offsetWidth) + "px";
  };
  const nearest = e => {
    const px = e.clientX - box.getBoundingClientRect().left;
    show(xy.reduce((near, p, i) => Math.abs(p[0] - px) < Math.abs(xy[near][0] - px) ? i : near, 0));
  };
  box.onpointerdown = box.onpointermove = nearest;
  box.onpointerleave = e => { if (e.pointerType === "mouse") show(-1); };  // a tapped value stays up
  box.onfocus = () => { if (at < 0) show(xy.length - 1); };
  box.onblur = () => show(-1);
  box.onkeydown = e => {
    const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: xy.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    show(Math.min(Math.max(to, 0), xy.length - 1));
  };
}

// "▲ +2 reps", "▼ −5 lbs" or "No change".
function changeHTML(h, m, withUnit) {
  const d = h.diff(m);
  if (!d) return `<span class="chg">No change</span>`;
  return `<span class="chg ${d > 0 ? "up" : "down"}">${svg(d > 0 ? P.up : P.down, "tr")}${d > 0 ? "+" : "−"}${fmt(Math.abs(d))}${withUnit ? " " + unitFor(h, m, d) : ""}</span>`;
}

function exerciseBody(h) {
  const body = document.createElement("div");
  body.className = "ex-body";
  const when = p => fmtDay(p.d, { month: "short", day: "numeric" });
  if (h.points.length > 1) {
    const name = { weight: "Weight", reps: "Total reps", sets: "Sets" };
    const about = { weight: `Heaviest set, in ${UNIT_LABEL[h.unit]}`, reps: "Reps from all sets added up", sets: "Sets in each workout" };
    body.innerHTML = `
      <div class="stats" role="group" aria-label="Choose what the chart shows">
        ${measures(h).map(m => `<button type="button" data-m="${m}">
          <span class="k">${name[m]}</span>
          <span class="v">${fmt(h.now.val[m])}${m === "weight" ? ` <small>${UNIT_LABEL[h.unit]}</small>` : ""}</span>
          ${changeHTML(h, m, false)}</button>`).join("")}
      </div>
      <p><span class="about"></span><span class="best"></span></p>
      <div class="chart" tabindex="0" role="group"></div>`;
    const chart = body.querySelector(".chart");
    body.draw = () => {
      // Until one is picked, chart the first measure that has changed, so progress isn't hidden behind a flat line.
      const m = charted.get(h.k) ||
        measures(h).find(x => h.points.some(p => p.val[x] !== h.first.val[x])) || h.main;
      const best = h.points.reduce((a, p) => p.val[m] > a.val[m] ? p : a);
      body.querySelectorAll(".stats button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.m === m)));
      body.querySelector(".about").textContent = about[m];
      body.querySelector(".best").textContent = `Best ${fmt(best.val[m])} on ${when(best)}`;
      chart.setAttribute("aria-label", `${h.name}, ${name[m].toLowerCase()}: ${fmt(h.first.val[m])} to ${fmt(h.now.val[m])} over ${h.points.length} workouts. Use the arrow keys to read each one.`);
      drawChart(chart, h, m);
    };
    body.querySelectorAll(".stats button").forEach(b => b.addEventListener("click", () => {
      charted.set(h.k, b.dataset.m);
      body.draw();
    }));
  } else {
    body.innerHTML = `<p>One workout in the last ${DASH_MONTHS} months. Log this exercise on another day and its chart starts here.</p>`;
  }
  const hist = document.createElement("details");
  hist.className = "hist";
  hist.open = h.points.length === 1;
  hist.innerHTML = `<summary>Workout history${svg(P.chev, "chev")}</summary>
    <table><thead><tr><th scope="col">Date</th><th scope="col">${h.byReps ? "Best set" : "Heaviest set"}</th><th scope="col">Reps</th><th scope="col">Sets</th></tr></thead>
    <tbody>${h.points.slice().reverse().map(p =>
    `<tr><th scope="row">${when(p)}</th><td>${setText(p.top, h.unit)}</td><td>${p.reps}</td><td>${p.sets}</td></tr>`).join("")}</tbody></table>`;
  body.appendChild(hist);
  return body;
}

function renderDash() {
  // By muscle group; within each, the most recently done first.
  const order = Object.keys(MUSCLES);
  const data = growthData();
  data.forEach(h => { h.muscle = muscleOf(h.name); });
  data.sort((a, b) => order.indexOf(a.muscle) - order.indexOf(b.muscle));
  $("sub").textContent = "Dashboard" + (data.length ? ` · ${plural(data.length, "exercise")}` : "");
  $("dashRange").textContent = `Your last ${DASH_MONTHS} months of workouts, since ${fmtDay(dashStart(), { month: "short", day: "numeric" }).replace(/ /g, " ")}.`;
  $("dashEmpty").hidden = data.length > 0;
  $("dashHead").hidden = data.length === 0;
  if (!data.length) {
    const older = Object.keys(state.days).some(d => d < dashStart() && countSets(d));
    $("dashEmptyTitle").textContent = older ? `Nothing in the last ${DASH_MONTHS} months` : "Your growth shows up here";
    $("dashEmptyText").textContent = older
      ? "Log a set on the Workout tab to start again. Your older workouts are still saved there."
      : "Log your first set on the Workout tab. From the second workout on, each exercise gets its own chart.";
  }
  if (!openEx && data.length) openEx = new Set([(data.find(h => h.points.length > 1) || data[0]).k]);

  $("cmp").hidden = !data.some(h => h.points.length > 1);
  $("cmp").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.cmp === state.cmp)));

  const box = $("exList");
  box.textContent = "";
  data.forEach((h, i) => {
    if (!i || data[i - 1].muscle !== h.muscle) {
      const head = document.createElement("h3");
      head.className = "mgroup";
      head.textContent = MUSCLES[h.muscle];
      const n = document.createElement("span");
      n.textContent = ` · ${data.filter(x => x.muscle === h.muscle).length}`;
      head.appendChild(n);
      box.appendChild(head);
    }
    const many = h.points.length > 1;
    const changed = measures(h).filter(m => h.diff(m));
    const el = document.createElement("section");
    el.className = "ex";
    el.innerHTML = `
      <button type="button" class="ex-row">
        <span class="ico sm">${svg(TYPES[h.type].icon)}</span>
        <span class="ex-name"><strong></strong><small>${plural(h.points.length, "workout")}</small></span>
        ${many ? sparkline(h) : ""}
        <span class="ex-now"><strong>${fmt(h.now.val[h.main])} ${unitFor(h, h.main, h.now.val[h.main])}</strong></span>
        ${svg(P.chev, "chev")}
        ${many ? `<span class="chgs">${changed.length ? changed.map(m => changeHTML(h, m, true)).join("")
        : `<span class="chg">Same as ${state.cmp === "first" ? "your first workout" : "last time"}</span>`}</span>` : ""}
      </button>`;
    el.querySelector("strong").textContent = h.name;
    const row = el.querySelector(".ex-row");
    const setOpen = open => {
      row.setAttribute("aria-expanded", String(open));
      const old = el.querySelector(".ex-body");
      if (old) old.remove();
      if (!open) return;
      const body = exerciseBody(h);
      el.appendChild(body);
      if (body.draw) body.draw();     // the chart needs its width, so only once it's on the page
    };
    row.addEventListener("click", () => {
      const open = !openEx.has(h.k);
      if (open) openEx.add(h.k); else openEx.delete(h.k);
      setOpen(open);
    });
    box.appendChild(el);
    setOpen(openEx.has(h.k));
  });
}

$("cmp").querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
  state.cmp = b.dataset.cmp;
  save();
  renderDash();
}));
