# Offline-First Mobile Product Slice

A React Native / Expo Android demonstration app for the RabTech Academy milestone.

## Features
- Three-screen flow: Records, Add/Edit Record, Sync Center.
- Loading, empty, error, offline, and success/notice states.
- Persistent local storage with AsyncStorage.
- Explicit sync states: `synced`, `pending`, `syncing`, `failed`, `conflict`.
- Conflict resolution: keep the local copy or accept the supplied server copy.
- Network awareness with NetInfo.
- Keyboard-aware form, scrollable narrow viewport, and native back navigation defaults.
- Seed records loaded from the supplied `offline-field-records.json`.

## Important implementation boundary
The included `runSync` function is a **demo sync adapter**. It simulates a server acknowledgement for pending records; it does not contact a real backend. Before production use, replace that block with an authenticated API request, server-side version checking, and durable retry/backoff. The sample conflict record includes a server-copy fixture so the conflict-resolution UI can be demonstrated without a backend.

## Requirements
- Node.js LTS
- Android Studio / Android SDK and an Android emulator, or a physical Android device with USB debugging
- Expo CLI is invoked through `npx`, so a global install is not required

## Run
```bash
npm install
npx expo start
```
Then press `a` to open Android, or use:
```bash
npx expo run:android
```
For a physical device, install Expo Go if using the Expo Go workflow. For a standalone native build, use an Android development build / EAS Build.

## Test checklist
See `docs/DEVICE_TEST_MATRIX.md` and `docs/OFFLINE_TEST_VIDEO.md`.

## Project structure
```text
App.js
app.json
package.json
assets/
docs/
  DEVICE_TEST_MATRIX.md
  OFFLINE_TEST_VIDEO.md
  STATE_FLOW.md
data/
  offline-field-records.json
```

## Reset demo data
Clear app storage / reinstall the app. On first launch the supplied three seed records are loaded again.
