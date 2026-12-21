# TCS NQT 2027 study planner

[Open the live dashboard](https://code-with-soham.github.io/TCS-NQT-2027/)

A 45-day coding-first study plan with C++17 practice, 90-minute fixed and adaptive mocks, hidden-case scoring, weak-topic analysis, and spaced revision.

## Save and move progress

The app saves progress, notes, code, timers and mock attempts in browser storage. Use the same browser profile and site to continue. GitHub Pages hosts the app. It does not sync study data between devices.

1. Open the original dashboard where you studied.
2. In **Settings & backup**, select **Export backup**. Keep the JSON file private.
3. Open the live dashboard, select **Settings & backup → Restore backup**, and choose the JSON file. Restoring replaces the destination's current progress.

## Study files

On the live dashboard, use **Resources → Choose folder** to connect the local `resource` folder for the current tab. Reconnect after a reload. Course documents and personal screenshots stay on your device. Mocks, the compiler and the daily plan work without that folder.

## Run locally

Open `index.html` in a recent Chromium browser. For direct file links, keep the original `resource` folder next to it. The first C++ run loads the bundled compiler (about 40 MB). The compiler and grader run in the browser. Hidden tests are concealed in the practice interface and visible in the public source code.

## Deployment

GitHub Pages serves the root of the `main` branch. No build step is needed. See [compiler notes](compiler/README.md) for technical details and third-party licenses. Font and icon licenses are in `assets`.

