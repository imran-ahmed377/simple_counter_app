# Simple Counter App

Two mobile-friendly web pages for tracking things on your phone. Each page saves its data in your browser, with no sign-up, no server and no tracking.

| Page | Link | What it's for |
|---|---|---|
| **Wearables Demo Counter** | https://imran-ahmed377.github.io/simple_counter_app/ | Counting customer engagements, demos and sales during a retail shift |
| **RepRise** | https://imran-ahmed377.github.io/simple_counter_app/workout.html | Logging gym workouts set by set, and seeing your weight, reps and sets go up |

The two pages save their data separately, so using one never changes the other.

Tip: add either page to your home screen so it opens like an app.
- **iPhone (Safari):** Share → Add to Home Screen
- **Android (Chrome):** ⋮ menu → Add to Home screen

---

## Wearables Demo Counter

**Link:** https://imran-ahmed377.github.io/simple_counter_app/ (file: `index.html`)

A tap counter for keeping track of customer interactions during a retail shift. Tap to count engagements, demos and sales as they happen, then use the totals to fill in your end-of-shift survey.

### Features

- Counters grouped into five sections: Engagements, Demos, In-store sales, Ship-to-home/store sales, and Accessories
- Large **+** buttons for quick one-handed tapping, plus **−** to correct mistakes
- **Undo** button to reverse your last tap
- Counts are saved in your browser, so closing the page or locking your phone won't lose them
- Reminder to reset when you open the app on a new day
- **Copy summary** button to copy all your numbers at once
- Works in light and dark mode

### How to use

1. Open the page on your phone.
2. Tap **+** each time you have an interaction, demo, or sale.
3. At the end of your shift, tap **Copy summary for survey** and use the numbers to fill in your survey.
4. Tap **Reset all to 0** before starting your next shift.

---

## RepRise

<img src="icons/reprise.svg" alt="RepRise logo" width="72">

**Link:** https://imran-ahmed377.github.io/simple_counter_app/workout.html (file: `workout.html`)

A workout log for the gym. Add exercises, log each set's weight and reps, compare each set with what you lifted last time, and follow your progress on the dashboard.

### Features

- **Week view:** a Monday–Sunday strip shows which days have a workout. Tap a day to see that day's exercises and weights, and use ‹ › to move between weeks. Days that haven't come yet can't be picked.
- **Exercise search:** a dropdown suggests about 95 common exercises, grouped by equipment or kind (barbell, EZ bar, dumbbell, kettlebell, plate, machine, leg machine, cable, band, pull-up bar, bodyweight and core) and listed A–Z. Search finds them however you type them, such as "pull ups" or "bicep curl".
- **Custom exercises:** tap **+ Custom**, type any name and pick an icon. It's saved to your list for next time.
- **Minimized exercises:** each exercise shows as one short row with its icon, name, sets so far and best set, with ▲ or ▼ against last time. Tap it to open it and log sets. One exercise is open at a time, so the page stays short.
- **Edit, move or remove:** tap **⋯** on an exercise to edit its name or icon, move it up or down the list, or remove it. A new name can apply to that day only, or to every day you logged the exercise, which keeps its history together. An icon applies everywhere you did that exercise.
- **Set-by-set logging:** set the weight and reps, then tap **Log set**. Each set gets its own row, which you can tap to edit or delete.
- **Progress per set:** each set is shown next to the same set from last time, with ▲ when you beat it and ▼ when you did less.
- **Notes:** add a note to any exercise, such as how it felt or your machine settings. Notes are saved with that day and included when you copy it.
- **Dashboard:** covers your last 2 months of workouts. Each exercise shows how its weight (heaviest set), total reps and number of sets have changed, with a chart for each. Compare with last time or with your first workout in those 2 months. Exercises done without weight show reps and sets only. Older workouts stay saved in the week view.
- **lbs / kg** switch for each exercise. Switching converts the numbers.
- **Repeat last workout:** an empty day offers to copy the exercises from the same weekday last time, such as last Monday.
- **Copy as text:** copy one day's workout, or the whole week, to paste into notes or a message.
- Light and dark theme button. It follows your phone's setting until you choose one.
- Undo after renaming, changing the icon of or removing an exercise, deleting a set or clearing a workout.

### How to use

1. Open the page on your phone. It starts on today.
2. Tap **Add exercise…** and pick from the list, or tap **+ Custom** and type your own.
3. Tap an exercise to open it. Set the weight with **+ / −** (or tap the number to type it) and set the reps.
4. Tap **Log set** after each set.
5. Tap **Add note** under an exercise to write something down, or tap **⋯** to rename it or change its place in the list.
6. To look back, tap a day in the week strip, or use ‹ to go to an earlier week.
7. Open the **Dashboard** tab and tap an exercise to see its chart. Tap **Weight**, **Total reps** or **Sets** to switch the chart, and tap a point to see that day's number.

---

## Deploying with GitHub Pages

1. Put `index.html`, `workout.html` and the `icons` folder in the root of this repository.
2. Go to **Settings → Pages**.
3. Under **Branch**, select `main` and `/ (root)`, then click **Save**.
4. After a minute or two, the pages are live at:
   - `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/` (counter)
   - `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/workout.html` (RepRise)

## Customizing

- **Counter:** all counter labels and survey questions are near the top of the `<script>` section in `index.html`, in the `SECTIONS` list. Edit the text there to rename, add, or remove counters.
- **RepRise:** the exercises the dropdown suggests are near the top of the `<script>` section in `workout.html`, in the `LIBRARY` list. Each entry has a `name` and a `type` (`barbell`, `ezbar`, `dumbbell`, `kettlebell`, `plate`, `machine`, `legmachine`, `cable`, `band`, `pullup`, `bodyweight` or `core`), which sets its icon and its group in the list. To change how far back the dashboard goes, edit `DASH_MONTHS` in the same file.

## Notes

- Both pages store data in your browser's local storage, so use the same phone and browser each time.
- Clearing your browser data erases saved counts and workouts.

## License

Free to use and modify.
