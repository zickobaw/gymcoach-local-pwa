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
- A movement visual on every exercise detail page: 59 locally bundled, looping CC BY-SA 4.0 3D animations for matched exercises and 3 original shaded 3D-style stills for exercises without a suitable animation. Some animations show a clearly identified related variation; the written steps remain specific to the selected exercise. All visuals are pre-cached for offline use.
- Weekly schedule exceptions to skip or move a workout without changing the repeating plan; replacing an exercise only affects the current session.
- Local progress history, best logged loads, bodyweight entries, JSON restore/export, and CSV export.

Technique coverage is explicitly incomplete: GymCoach catalog notes and licensed band-data instructions are shown as source material, but not every exercise has verified common mistakes, breathing guidance, or one-to-one alternatives. Movement pictures are visual aids, not medical advice; a related animation can differ in grip, posture, or equipment, and is labeled as an example variation. The original source attribution and full media license are in `THIRD_PARTY_NOTICES.md` and `EXERCISE_MEDIA_LICENSE_CC-BY-SA-4.0.txt`.

Nutrition and grocery tracking are not implemented yet. No calorie/protein target or Tunisia price estimate is included.

## Preview on this PC

The project includes a tiny read-only static preview server, bound to loopback only. With the portable Node.js runtime prepared in `%LOCALAPPDATA%`, run from the project root:

```powershell
& "$env:LOCALAPPDATA\GymCoachRuntime\node-v22.24.0-win-x64\node.exe" .\local-pwa\preview-server.mjs
```

Open <http://127.0.0.1:4180>. Press Ctrl+C to stop the preview. The preview server does not store app data and cannot be reached from an iPhone because it listens only on this PC.

## Install on iPhone

The PWA is published as a free static site at <https://zickobaw.github.io/gymcoach-local-pwa/>. It needs HTTPS for first install and updates. Open the address in Safari on your iPhone, choose **Share → Add to Home Screen**, then open the installed app once online so its service worker caches the app, catalogs, and movement visuals.

The public repository exposes app code, exercise text, licensed movement visuals, and attribution notices—not workout records. GitHub can observe ordinary connection metadata such as IP and request time. Do not upload `.env`, PostgreSQL files, backups, or personal data. Before changing the app's origin later, export JSON; browser storage is origin-bound and will not automatically follow.

The app bundle and original 3D-style stills use MIT; exercise text also includes the attributed Unlicense band records; selected exercise animations are CC BY-SA 4.0. See `THIRD_PARTY_NOTICES.md` and the bundled license text for details.
