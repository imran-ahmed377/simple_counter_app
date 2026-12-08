// RepRise · Icon drawings (P), the svg() helper, the icon kinds (TYPES) and the guess for typed names.

// ---- Icons (simple line drawings, 24×24) ----
const P = {
  barbell: '<path d="M2 12h3M8 12h8M19 12h3"/><rect x="5" y="6" width="3" height="12" rx="1"/><rect x="16" y="6" width="3" height="12" rx="1"/>',
  dumbbell: '<g transform="rotate(-45 12 12)"><path d="M9.5 12h5M3.5 10.5v3M20.5 10.5v3"/><rect x="5.5" y="8" width="4" height="8" rx="1.5"/><rect x="14.5" y="8" width="4" height="8" rx="1.5"/></g>',
  machine: '<path d="M12 2.5v6M9 2.5h6"/><rect x="5" y="8.5" width="14" height="3.5" rx="1"/><rect x="5" y="13.5" width="14" height="3.5" rx="1"/><rect x="5" y="18.5" width="14" height="3" rx="1"/>',
  cable: '<circle cx="12" cy="5.5" r="3"/><path d="M12 8.5v6M7.5 14.5h9M8.5 14.5V16a3.5 3.5 0 0 0 7 0v-1.5"/>',
  bodyweight: '<circle cx="12" cy="4.5" r="2"/><path d="M5 9.5 12 8l7 1.5M12 8v6.5M8.5 21l3.5-6.5 3.5 6.5"/>',
  ezbar: '<path d="M2 12h3M19 12h3"/><rect x="5" y="6" width="3" height="12" rx="1"/><rect x="16" y="6" width="3" height="12" rx="1"/><path d="M8 12c.8 0 1.2-2.2 2-2.2s1.2 2.2 2 2.2 1.2-2.2 2-2.2 1.2 2.2 2 2.2"/>',
  kettlebell: '<path d="M9 9.9V7.5a3 3 0 0 1 6 0v2.4"/><path d="M7.4 19a6 6 0 1 1 9.2 0z"/>',
  plate: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M8.6 6.6a6.4 6.4 0 0 1 6.8 0M8.6 17.4a6.4 6.4 0 0 0 6.8 0"/>',
  legmachine: '<path d="M5 3.5v11h7l5-4.5"/><circle cx="18.7" cy="8.6" r="2"/><path d="M5 14.5v6M11 14.5v6M3.5 20.5h9"/>',
  band: '<rect x="2.5" y="7.5" width="3" height="9" rx="1.5"/><rect x="18.5" y="7.5" width="3" height="9" rx="1.5"/><path d="M5.5 12c2.2-3.2 4.3 3.2 6.5 0s4.3-3.2 6.5 0"/>',
  pullup: '<path d="M3 3.5h18"/><path d="M6.5 3.5 10 10.5h4l3.5-7"/><circle cx="12" cy="6.9" r="1.4"/><path d="M12 10.5V16m-2 5 2-5 2 5"/>',
  core: '<rect x="6.8" y="3.5" width="4.4" height="4.7" rx="1.5"/><rect x="12.8" y="3.5" width="4.4" height="4.7" rx="1.5"/><rect x="6.8" y="9.7" width="4.4" height="4.6" rx="1.5"/><rect x="12.8" y="9.7" width="4.4" height="4.6" rx="1.5"/><rect x="6.8" y="15.8" width="4.4" height="4.7" rx="1.5"/><rect x="12.8" y="15.8" width="4.4" height="4.7" rx="1.5"/>',
  custom: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  repeat: '<path d="M17 2.5 20.5 6 17 9.5"/><path d="M3.5 11.5V10a4 4 0 0 1 4-4h13"/><path d="M7 21.5 3.5 18 7 14.5"/><path d="M20.5 12.5V14a4 4 0 0 1-4 4h-13"/>',
  up: '<path d="M12 6.5 18 16H6z" fill="currentColor" stroke="none"/>',
  down: '<path d="M12 17.5 6 8h12z" fill="currentColor" stroke="none"/>',
  note: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  chart: '<path d="M3 20.5h18"/><path d="m4 15.5 5-5 4 3.5 7-8"/><path d="M15.5 6H20v4.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1.5v2M12 20.5v2M4.6 4.6 6 6M18 18l1.4 1.4M1.5 12h2M20.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  more: '<circle cx="5" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="19" cy="12" r="1.2" fill="currentColor"/>',
  moveUp: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  moveDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'
};
const svg = (p, cls) => `<svg${cls ? ` class="${cls}"` : ""} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;

// Equipment and exercise kinds: each has an icon and a group in the exercise list.
const TYPES = {
  barbell: { label: "Barbell", icon: P.barbell },
  ezbar: { label: "EZ bar", icon: P.ezbar },
  dumbbell: { label: "Dumbbell", icon: P.dumbbell },
  kettlebell: { label: "Kettlebell", icon: P.kettlebell },
  plate: { label: "Plate", icon: P.plate },
  machine: { label: "Machine", icon: P.machine },
  legmachine: { label: "Leg machine", icon: P.legmachine },
  cable: { label: "Cable", icon: P.cable },
  band: { label: "Band", icon: P.band },
  pullup: { label: "Pull-up bar", icon: P.pullup },
  bodyweight: { label: "Bodyweight", icon: P.bodyweight },
  core: { label: "Core", icon: P.core },
  custom: { label: "Other", icon: P.custom }
};
const isType = t => typeof t === "string" && Object.prototype.hasOwnProperty.call(TYPES, t);

// Pick an icon for a name the user typed themselves.
function guessType(name) {
  const n = name.toLowerCase();
  if (/kettlebell|\bkb\b/.test(n)) return "kettlebell";
  if (/\bez\b|ez-?bar|skull/.test(n)) return "ezbar";
  if (/dumbbell|\bdb\b/.test(n)) return "dumbbell";
  if (/barbell|\bbb\b/.test(n)) return "barbell";
  if (/\bbands?\b|banded|resistance/.test(n)) return "band";
  if (/\bplates?\b(?!.?loaded)/.test(n)) return "plate";
  if (/leg (press|extension|curl)|calf|hack squat|abduct|adduct/.test(n)) return "legmachine";
  if (/cable|pulldown|pushdown/.test(n)) return "cable";
  if (/machine|smith|assisted|loaded/.test(n)) return "machine";
  if (/pull-?ups?\b|chin-?ups?\b/.test(n)) return "pullup";
  if (/crunch|sit-?ups?\b|plank|\babs?\b|leg raise|russian twist|ab wheel/.test(n)) return "core";
  if (/push-?ups?\b|\bdips?\b|bodyweight|lunge|burpee/.test(n)) return "bodyweight";
  return "custom";
}
