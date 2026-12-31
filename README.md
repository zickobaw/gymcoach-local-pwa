# GymCoach Local — iPhone-first PWA

This standalone PWA is the local-only direction selected for personal iPhone use. It is separate from the server-backed GymCoach app in the project root.

## Data and privacy

- Workout logs, schedule changes, bodyweight entries, and active sessions are stored in this browser's IndexedDB on the device.
- There is no account, app API, PostgreSQL connection, AI provider, analytics, or automatic sync in this PWA.
- The service worker pre-caches the app shell and exercise text on first install. After that, the core app can open offline. The service worker only handles requests to its own origin; the app makes no third-party data requests.
- Browsers may clear local website data. The Data tab has full JSON export/restore and workout CSV export. Keep periodic JSON backups somewhere private. CSV is export-only.
- Hosting the static files over HTTPS is still needed for iPhone Home Screen installation. A static host can see connection metadata (such as IP and request time), but this PWA never sends workout records to that host.

## Included MVP

- Monday–Friday schedule: Upper A, Lower A, optional easy walk, Upper B, Lower B; weekends rest.
- Set logging in kg/reps/RIR, effort notes, previous performance, and a rest timer.
- Cardio duration/distance in minutes and km, with walking as the default easy option and skipping rope as an optional replacement.
- Exercise search/filter and details from the checked GymCoach catalog; six additional band movements carry their source and Unlicense attribution.
- Weekly schedule exceptions to skip or move a workout without changing the repeating plan; replacing an exercise only affects the current session.
- Local progress history, best logged loads, bodyweight entries, JSON restore/export, and CSV export.

Technique coverage is explicitly incomplete: GymCoach catalog notes and the licensed band-data instructions are shown as source material, but not every exercise has verified common mistakes, breathing guidance, or one-to-one alternatives. No exercise media images are bundled here because the upstream dataset cautions that image rights should not be assumed from its data license.

Nutrition and grocery tracking are not implemented yet. No calorie/protein target or Tunisia price estimate is included.

## Preview on this PC

The project includes a tiny read-only static preview server, bound to loopback only. With the portable Node.js runtime prepared in `%LOCALAPPDATA%`, run from the project root:

```powershell
& "$env:LOCALAPPDATA\GymCoachRuntime\node-v22.24.0-win-x64\node.exe" .\local-pwa\preview-server.mjs
```

Open <http://127.0.0.1:4180>. Press Ctrl+C to stop the preview. The preview server does not store app data and cannot be reached from an iPhone because it listens only on this PC.

## Install on iPhone

The PWA needs an HTTPS static website for its first install and updates. One free option is GitHub Pages:

1. Create a **new public repository containing only the contents of this folder** (not the whole GymCoach project or backup workspace).
2. In that repository, open **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
3. When GitHub Pages shows the HTTPS address, open it in Safari on your iPhone and choose **Share → Add to Home Screen**. Open the installed app once online so the service worker caches the shell and exercise catalog.

The repository would expose only the app code, catalog text, and license notices—not your workouts. GitHub can still observe normal connection metadata such as IP and request time. I have not published or uploaded anything. Do not upload `.env`, PostgreSQL files, backups, or personal data. Before changing the app's origin later, export JSON; browser storage is origin-bound and will not automatically follow.

The app bundle and exercise catalog use MIT/Unlicense text data as documented in `THIRD_PARTY_NOTICES.md`. Exercise media images are deliberately excluded pending separate verification of their rights.
