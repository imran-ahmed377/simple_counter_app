// RepRise · The exercises the dropdown suggests, each with an icon kind (type) and a muscle group,
// plus the list of muscle groups and the guess for names people type themselves.
// To add an exercise, add a line to LIBRARY.

// ---- Exercise suggestions. Edit this list to change what the dropdown offers. ----
// type (icon and group in the list): barbell, ezbar, dumbbell, kettlebell, plate, machine, legmachine,
//   cable, band, pullup, bodyweight or core. muscle (dashboard section): legs, chest, back, shoulders,
//   arms, core or full.
const LIBRARY = [
  { name: "Bench Press", type: "barbell", muscle: "chest" },
  { name: "Incline Bench Press", type: "barbell", muscle: "chest" },
  { name: "Close-Grip Bench Press", type: "barbell", muscle: "arms" },
  { name: "Back Squat", type: "barbell", muscle: "legs" },
  { name: "Front Squat", type: "barbell", muscle: "legs" },
  { name: "Deadlift", type: "barbell", muscle: "back" },
  { name: "Romanian Deadlift", type: "barbell", muscle: "legs" },
  { name: "Overhead Press", type: "barbell", muscle: "shoulders" },
  { name: "Barbell Row", type: "barbell", muscle: "back" },
  { name: "Hip Thrust", type: "barbell", muscle: "legs" },
  { name: "Barbell Curl", type: "barbell", muscle: "arms" },
  { name: "Squat", type: "barbell", muscle: "legs" },
  { name: "Decline Bench Press", type: "barbell", muscle: "chest" },
  { name: "Sumo Deadlift", type: "barbell", muscle: "legs" },
  { name: "Good Morning", type: "barbell", muscle: "legs" },
  { name: "T-Bar Row", type: "barbell", muscle: "back" },
  { name: "Upright Row", type: "barbell", muscle: "shoulders" },

  { name: "Preacher Curl", type: "ezbar", muscle: "arms" },
  { name: "Skull Crusher", type: "ezbar", muscle: "arms" },
  { name: "EZ-Bar Curl", type: "ezbar", muscle: "arms" },

  { name: "Dumbbell Bench Press", type: "dumbbell", muscle: "chest" },
  { name: "Incline Dumbbell Press", type: "dumbbell", muscle: "chest" },
  { name: "Dumbbell Shoulder Press", type: "dumbbell", muscle: "shoulders" },
  { name: "Lateral Raise", type: "dumbbell", muscle: "shoulders" },
  { name: "Dumbbell Fly", type: "dumbbell", muscle: "chest" },
  { name: "Dumbbell Row", type: "dumbbell", muscle: "back" },
  { name: "Dumbbell Curl", type: "dumbbell", muscle: "arms" },
  { name: "Hammer Curl", type: "dumbbell", muscle: "arms" },
  { name: "Overhead Triceps Extension", type: "dumbbell", muscle: "arms" },
  { name: "Goblet Squat", type: "dumbbell", muscle: "legs" },
  { name: "Dumbbell Lunge", type: "dumbbell", muscle: "legs" },
  { name: "Bulgarian Split Squat", type: "dumbbell", muscle: "legs" },
  { name: "Flat Dumbbell Chest Press", type: "dumbbell", muscle: "chest" },
  { name: "Incline Dumbbell Chest Press", type: "dumbbell", muscle: "chest" },
  { name: "Shoulder Press", type: "dumbbell", muscle: "shoulders" },
  { name: "Arnold Press", type: "dumbbell", muscle: "shoulders" },
  { name: "Biceps Curl", type: "dumbbell", muscle: "arms" },
  { name: "Concentration Curl", type: "dumbbell", muscle: "arms" },
  { name: "Forearm Curl", type: "dumbbell", muscle: "arms" },
  { name: "Triceps Kickback", type: "dumbbell", muscle: "arms" },
  { name: "Shrug", type: "dumbbell", muscle: "shoulders" },
  { name: "Step-up", type: "dumbbell", muscle: "legs" },

  { name: "Kettlebell Swing", type: "kettlebell", muscle: "full" },
  { name: "Kettlebell Goblet Squat", type: "kettlebell", muscle: "legs" },
  { name: "Kettlebell Deadlift", type: "kettlebell", muscle: "legs" },
  { name: "Turkish Get-up", type: "kettlebell", muscle: "full" },

  { name: "Plate Front Raise", type: "plate", muscle: "shoulders" },
  { name: "Plate Pinch", type: "plate", muscle: "arms" },

  { name: "Chest Press Machine", type: "machine", muscle: "chest" },
  { name: "Shoulder Press Machine", type: "machine", muscle: "shoulders" },
  { name: "Pec Deck", type: "machine", muscle: "chest" },
  { name: "Smith Machine Squat", type: "machine", muscle: "legs" },
  { name: "Pec Fly", type: "machine", muscle: "chest" },
  { name: "Rear Delt Fly", type: "machine", muscle: "shoulders" },
  { name: "Seated Row", type: "machine", muscle: "back" },
  { name: "Triceps Press", type: "machine", muscle: "arms" },
  { name: "Triceps Extension", type: "machine", muscle: "arms" },
  { name: "Assisted Pull-up", type: "machine", muscle: "back" },

  { name: "Leg Press", type: "legmachine", muscle: "legs" },
  { name: "Hack Squat", type: "legmachine", muscle: "legs" },
  { name: "Leg Extension", type: "legmachine", muscle: "legs" },
  { name: "Leg Curl", type: "legmachine", muscle: "legs" },
  { name: "Calf Raise", type: "legmachine", muscle: "legs" },
  { name: "Seated Calf Raise", type: "legmachine", muscle: "legs" },
  { name: "Hip Abduction", type: "legmachine", muscle: "legs" },
  { name: "Hip Adduction", type: "legmachine", muscle: "legs" },

  { name: "Lat Pulldown", type: "cable", muscle: "back" },
  { name: "Seated Cable Row", type: "cable", muscle: "back" },
  { name: "Cable Fly", type: "cable", muscle: "chest" },
  { name: "Triceps Pushdown", type: "cable", muscle: "arms" },
  { name: "Face Pull", type: "cable", muscle: "shoulders" },
  { name: "Cable Lateral Raise", type: "cable", muscle: "shoulders" },
  { name: "Close-Grip Pulldown", type: "cable", muscle: "back" },
  { name: "Straight-Arm Pulldown", type: "cable", muscle: "back" },
  { name: "Cable Curl", type: "cable", muscle: "arms" },
  { name: "Glute Kickback", type: "cable", muscle: "legs" },
  { name: "Woodchopper", type: "cable", muscle: "core" },

  { name: "Band Pull-Apart", type: "band", muscle: "shoulders" },
  { name: "Band Lateral Walk", type: "band", muscle: "legs" },
  { name: "Banded Glute Bridge", type: "band", muscle: "legs" },

  { name: "Pull-up", type: "pullup", muscle: "back" },
  { name: "Chin-up", type: "pullup", muscle: "back" },
  { name: "Bodyweight Pull-up", type: "pullup", muscle: "back" },

  { name: "Push-up", type: "bodyweight", muscle: "chest" },
  { name: "Dip", type: "bodyweight", muscle: "chest" },
  { name: "45° Back Extension", type: "bodyweight", muscle: "back" },

  { name: "Cable Crunch", type: "core", muscle: "core" },
  { name: "Hanging Leg Raise", type: "core", muscle: "core" },
  { name: "Sit-up", type: "core", muscle: "core" },
  { name: "Incline Crunch", type: "core", muscle: "core" },
  { name: "Crunch", type: "core", muscle: "core" },
  { name: "Lying Leg Raise", type: "core", muscle: "core" },
  { name: "Plank", type: "core", muscle: "core" },
  { name: "Russian Twist", type: "core", muscle: "core" },
  { name: "Ab Wheel Rollout", type: "core", muscle: "core" }
];

// Muscle groups: the dashboard's sections, in this order.
const MUSCLES = { legs: "Legs", chest: "Chest", back: "Back", shoulders: "Shoulders", arms: "Arms", core: "Core", full: "Full body", other: "Other" };
const isMuscle = m => typeof m === "string" && Object.prototype.hasOwnProperty.call(MUSCLES, m);
// For names the user typed. Checked in this order, so "leg raise" is core and "leg curl" is legs.
const MUSCLE_GUESS = [
  ["core", /crunch|sit-?ups?\b|plank|\babs?\b|leg raise|knee raise|knee tuck|russian twist|ab wheel|oblique|woodchop|hollow|v-?ups?\b|dead ?bug|\bcore\b/],
  ["full", /swing|\bclean|snatch|thruster|burpee|get-?up|farmer|full body/],
  ["legs", /squat|lunge|leg (press|extension|curl)|calf|calves|hamstring|quad|glute|hip thrust|romanian|\brdl\b|stiff.?leg|sumo|good morning|step-?ups?\b|abduct|adduct|lateral walk|bridge|sled|box jump|\blegs?\b/],
  ["shoulders", /shoulder|overhead press|military|\bohp\b|lateral raise|front raise|rear delt|reverse (fly|pec)|face pull|arnold|upright row|\bdelts?\b|shrug|pull-?apart/],
  ["arms", /curl|tricep|bicep|skull|pushdown|kickback|forearm|wrist|hammer|preacher|close-?grip bench|pinch/],
  ["chest", /bench|chest|(in|de)cline.*press|\bpec|fly|flye|push-?ups?\b|\bdips?\b/],
  ["back", /\brows?\b|pull-?down|pull-?ups?\b|chin-?ups?\b|\blats?\b|deadlift|back extension|hyperextension|pullover|\bback\b/]
];
function guessMuscle(name) {
  const n = name.toLowerCase(), hit = MUSCLE_GUESS.find(([, re]) => re.test(n));
  return hit ? hit[0] : "other";
}
