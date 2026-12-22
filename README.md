# TCS NQT 2027 study planner

[Open the live dashboard](https://code-with-soham.github.io/TCS-NQT-2027/)

A 45-day coding-first study plan with C++17 practice, 90-minute fixed and adaptive mocks, hidden-case scoring, weak-topic analysis, and spaced revision.

## Weekly progress report

Choose **Weekly report** in Progress or **Weekly progress report** in Quick access. Reports use local Monday–Sunday weeks and rebuild automatically from graded submissions. Use the arrows to review earlier weeks. Readiness is the rolling score as of the end of each period. Accuracy counts fully solved coding questions across all mocks submitted that week. Mock average includes partial credit. With no new mocks, the report leaves both weekly measures blank and still includes revision results.

The report groups recurring errors by failed submission, highlights topics below 80% and shows how many retries passed. This week’s results update next week’s roadmap as you practise. When Monday arrives, the previous report continues to guide that week. The planner prioritises up to two topics below 85% and prefers drills matching repeated case feedback. Select a forecast day to open the session.

The default mock interval is four days while rebuilding accuracy, three for timed practice and five for maintaining a confirmed 85+. Weekly hours, rest days, today’s override, due reviews, full simulations and the final exam taper can change these intervals. With no graded work in the reporting week, the regular daily planner applies.

## Coding mistake notebook

Open **Mistake notebook** from Quick access, Progress, Smart revision or a graded result. The notebook reads existing fixed and adaptive mock results and revision history. It shows each graded question below 50/50, including unanswered questions. A later pass changes the question’s status to **Now passing** while keeping the earlier attempts. The notebook stays closed during a timed mock.

An issue becomes recurring after two failed submissions. Each verdict or practice cue counts once per submission. Some fixed-paper case descriptions identify skills to check, such as 64-bit arithmetic or tie-breaking. These cues suggest what to test and cannot identify the exact bug. Filter by issue, topic, attempt type or status to narrow the recommendations.

Expand an attempt to inspect feedback and submitted C++, save a review note, mark it reviewed or retry the original hidden tests. Notes and flags use the existing graded records and sync with your history. The two suggested drills prioritise unfinished exercises in the selected topic. Drills outside your existing plan stay optional. Only graded mocks and retries affect readiness.

## Daily plan for 85+

Set the expected exam date in **Settings & backup**. The planner uses your recent coding readiness score, weakest topics and time before the target date. Start on **Today**. Select **Why this plan?** for the next seven sessions and **Roadmap** for all 45 days. Timed mocks and scheduled reviews count automatically when graded. Optional exercises stay available in Practice.

The score is a practice estimate. It remains provisional until three graded coding mocks cover at least four topics within the latest five attempts. The plan keeps the final two days light and stops scheduling new work on the target date.

### Weekly schedule

Open **Weekly schedule** in the daily plan, Roadmap or Settings. Each weekday can use **Auto** for the usual workload, **Study** for a recurring limit in hours and minutes, or **Off** for a rest day. Preview the next seven days and select **Save schedule**. **All automatic** followed by **Save schedule** clears the recurring limits.

The forecast uses local weekdays within the 45-day course. Due reviews get the first available slots. Postponing a review shifts subsequent practice dates, and only graded attempts advance the review sequence. Coding mocks need a full 90-minute slot. Short sessions can use a coding warm-up, and catch-up stays within its daily limits. Rest days add no new backlog. The weekly settings are included in backups and cloud sync.

### Set today’s study time

Choose **Set study time** on Today or open **Settings & backup**. Pick a preset, enter a whole number of minutes (0–1,440), or choose **Day off**. Preview the split and select **Update plan**. A one-day override takes priority even on a rest day. Choose **Use weekly schedule** or **Use automatic plan** to clear it. It expires at local midnight and syncs with your other progress.

The total includes estimated minutes for completed work and any running mock. Due reviews take priority over new mocks. If 90 minutes won’t fit, the planner looks for a later mock slot. A mock already underway keeps its clock. Coding practice and catch-up use the remaining time. A short coding warm-up saves a draft without marking the full exercise complete. Extra minutes can stay free, and the final week keeps its lighter limits. A day off creates no new backlog. Earlier missed tasks and due reviews remain available.

### Missed study days

Unfinished required exercises carry forward automatically. Open **Backlog** in the daily plan or roadmap to see new dates and tasks on hold. The planner prioritises weak coding topics, flagged work, existing drafts and high-priority exercises. It uses available time or moves an untouched exercise of equal or lower priority into optional practice. Each exercise keeps its original ID, draft and notes. A completed catch-up keeps its time slot for the rest of the day.

The daily catch-up limit is two tasks within 60 minutes below 70 readiness or before the first score. At 70+ or during the final week it is one task within 45 minutes. Coding mock days allow one task within 30 minutes. Full simulations and the last two days before the exam are protected. Timed mocks and spaced reviews keep their own schedules.

The saved forecast covers days when the app is closed. For older dates without a forecast, the planner estimates required tasks from the original course plan.

## Save and move progress

Use **Sign in** on the live dashboard with your personal sign-in code. Start on the device with your progress, wait for **Synced**, then sign in on the second device with the same code. Open **Settings & backup → Cloud sync** to sync immediately or sign out. This deployment has one private account. Keep the code in a password manager. It is also the key to your encrypted save.

The browser saves edits locally first. While signed in, it checks for changes after edits, on reconnect, when the tab becomes visible, and periodically while open. Finish editing and close any open editor to apply pending updates. If the same field changes on both devices, open **Review** to download both versions and resolve the conflict. To avoid overlapping mock timers, use one device at a time during an exam.

Tasks, session notes, the exam target, C++ drafts, active coding mocks, attempts and revision history sync. Appearance, navigation, local resources and the focus timer stay on each device. Signing out keeps the local copy unless you select the option to clear it. Use trusted browsers and keep a backup before clearing storage.

### Moving an existing local save

The local file uses separate browser storage. If your progress is there, migrate it before signing in on the live dashboard.

1. Open the original dashboard where you studied.
2. In **Settings & backup**, select **Export backup**. Keep the JSON file private.
3. Open the live dashboard, select **Settings & backup → Restore backup**, and choose the JSON file. Restoring replaces the destination's current progress.

## Study files

On the live dashboard, use **Resources → Choose folder** to connect the local `resource` folder for the current tab. Reconnect after a reload. Course documents and personal screenshots stay on your device. Mocks, the compiler and the daily plan work without that folder.

## Run locally

Open `index.html` in a recent Chromium browser. For direct file links, keep the original `resource` folder next to it. The first C++ run loads the bundled compiler (about 40 MB). The compiler and grader run in the browser. Hidden tests are concealed in the practice interface and visible in the public source code.

## Deployment

GitHub Pages serves the root of the `main` branch. No build step is needed. See [compiler notes](compiler/README.md) for technical details and third-party licenses. Font and icon licenses are in `assets`.


The sync API deploys separately from `sync-api/` as a Vercel Node function with a private Blob store. The server validates a bearer credential against the production-only `NQT_LOGIN_DIGEST` setting and stores an encrypted snapshot with conditional writes. Browser sessions and the personal code are excluded from study backups. JSON backups contain the study data in plain text. Keep them private.
