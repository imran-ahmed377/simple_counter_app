// RepRise · The week strip: Mon–Sun buttons, ‹ › and Today. Days that haven't come yet can't be picked.

// ---- Week strip ----
function renderWeek() {
  const days = weekDays();
  const fmtShort = d => fmtDay(d, { month: "short", day: "numeric" });
  const range = `${fmtShort(days[0])} – ${fmtShort(days[6])}`;
  const isThisWeek = days[0] === weekStart(today);
  const done = weekWorkouts(), n = done.length;
  $("weekRange").textContent = isThisWeek ? "This week" : range;
  // Each piece stays on one line, so narrow screens wrap between them, not inside them.
  const parts = [isThisWeek ? range : "", n ? plural(n, "workout") : isThisWeek ? "" : "No workouts"].filter(Boolean);
  const wc = $("weekCount");
  wc.textContent = "";
  parts.forEach((t, i) => {
    const s = document.createElement("span");
    s.textContent = (i ? " · " : "") + t;
    wc.appendChild(s);
  });
  $("todayBtn").hidden = view === today;
  $("nextWeek").disabled = isThisWeek;

  const box = $("days");
  box.textContent = "";
  days.forEach(d => {
    const has = done.includes(d);
    const b = document.createElement("button");
    b.type = "button";
    b.disabled = d > today;
    b.className = "day" + (d === today ? " today" : "") + (has ? " has" : "");
    b.setAttribute("aria-pressed", String(d === view));
    b.setAttribute("aria-label",
      fmtDay(d, { weekday: "long", month: "long", day: "numeric" }) + (d === today ? ", today" : "") + (has ? ", has a workout" : ""));
    b.innerHTML = `<span class="dn"></span><span class="dd"></span><span class="dot"></span>`;
    b.querySelector(".dn").textContent = fmtDay(d, { weekday: "short" });
    b.querySelector(".dd").textContent = String(parseDay(d).getDate());
    b.addEventListener("click", () => selectDay(d));
    box.appendChild(b);
  });
}

function selectDay(d) {
  if (d > today) d = today;       // e.g. going forward a week from last Saturday
  if (d === view) return;
  view = d;
  editing.clear();
  renderCards();
}

$("prevWeek").innerHTML = svg(P.left);
$("nextWeek").innerHTML = svg(P.right);
$("prevWeek").addEventListener("click", () => selectDay(addDays(view, -7)));
$("nextWeek").addEventListener("click", () => selectDay(addDays(view, 7)));
$("todayBtn").addEventListener("click", () => selectDay(today));
