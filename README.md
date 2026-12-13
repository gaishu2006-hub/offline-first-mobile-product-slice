# Offline-First Mobile Product Slice

A React Native and Expo Android application demonstrating an offline-first field-record workflow. The project was created for the RabTech Academy mobile product milestone.

## Overview

The app lets users create, edit, review, and delete field records while keeping a local copy on the device. It monitors network connectivity and displays an explicit synchronization state for each record.

## Features

- Three-screen workflow: **Records**, **Add/Edit**, and **Sync Center**.
- Local persistence with **AsyncStorage**.
- Network connectivity monitoring with **@react-native-community/netinfo**.
- Local-first record creation and editing while offline.
- Record states: `synced`, `pending`, `syncing`, `failed`, and `conflict`.
- Loading, empty, storage-error, offline, and sync-notice states.
- REST API synchronization through `api.js`.
- Seeded local/server-copy conflict example for demonstrating user choices.
- Scrollable record and form screens for Android phone layouts.

## Technology stack

- React Native 0.81.5
- Expo SDK 54
- React 19.1
- AsyncStorage 2.2
- NetInfo 11.4
- JavaScript

## Requirements

- Node.js LTS and npm
- Android Studio with Android SDK, or a physical Android device
- Expo Go for the Expo Go development workflow
- The separate backend service, when testing live synchronization

## Install and run

From the project directory:

```bash
npm install
npx expo start
```

For Android, press `a` in the Expo terminal, or run:

```bash
npx expo start --android
```

The repository's `package.json` also defines `npm run android`.

## Local-first data flow

1. On launch, the app reads the saved record collection from AsyncStorage.
2. Creating or editing a record updates the local collection first.
3. Local changes are assigned a sync state such as `pending`.
4. NetInfo reports connectivity changes, and the app displays an offline indicator when disconnected.
5. When online, the user can open Sync Center and retry pending or failed records.
6. The app sends the records selected for synchronization to the REST API.
7. An acknowledged request updates the matching submitted records to `synced`; a failed request leaves local data available and records the failed sync state for retry.

Local persistence is separate from server persistence. The app can continue showing locally saved records while the backend is unavailable.

## REST API integration

The API client is in `api.js`. It currently sends:

- **Method:** `POST`
- **Path:** `/records/sync`
- **Request body:** JSON object with a `records` array
- **Timeout:** 15 seconds
- **Development base URL:** `http://10.122.238.243:3000`

The base URL is a development-machine LAN address from the local test setup. It is not a public production endpoint. Change `API_BASE_URL` in `api.js` when the backend host or port changes. For a physical Android phone, the phone and development computer generally need to be reachable on the same network. Ensure the backend is running and that the computer firewall allows the development port.

This project does not include the Express backend source code. The local backend used for the reported test stored records in memory; its server-side data is therefore cleared when that backend process restarts. The mobile app's local AsyncStorage data is separate and persists across app restarts.

The current client uses cleartext HTTP for local development. Production deployments should use HTTPS. The API integration also needs production safeguards such as authentication, server-side validation, durable storage, idempotent requests, authoritative record versions/conflict responses, and a documented retry policy.

### Conflict-handling scope

The conflict example (including the seeded FR-003 local/server copies) is demonstration data. It illustrates the UI choices to keep a local copy or use a displayed server copy; it is not proof of server-authoritative conflict detection or version reconciliation. Do not describe this sample conflict flow as production-ready.

### Known implementation limitations

- The backend URL is currently hard-coded in `api.js`.
- The backend source is not included in this repository.
- The sample backend used for local testing stores data in memory.
- Conflict examples are seeded demonstration data rather than authoritative server conflicts.
- Concurrent local edits made while a sync request is in flight require additional race-condition protection and testing before the workflow can be considered robust against every timing scenario.
- Android rotation, keyboard overlap, native back navigation, slow-network behavior, and sync-failure recovery remain unverified unless their rows are marked passed in the device matrix.

## Test status

The following results were reported by the developer after testing on a physical Android phone on 2026-12-13:

| Scenario | Reported result |
|---|---|
| Offline workflow and local record availability | Passed |
| Reconnect and synchronize with backend | Passed |
| App displayed `Synced` and backend record was visible | Passed |
| Restart app and confirm local records remain | Passed |

These are developer-reported results, not an independently executed test run by this documentation update. See [DEVICE_TEST_MATRIX.md](DEVICE_TEST_MATRIX.md) for the full scenario list. Do not mark untested lifecycle or network scenarios as passed.

## Project structure

```text
App.js
api.js
app.json
babel.config.js
package.json
package-lock.json
offline-field-records.json
README.md
DEVICE_TEST_MATRIX.md
STATE_FLOW.md
OFFLINE_TEST_VIDEO.md
SUBMISSION_NOTES.md
```

## Documentation

- [Device test matrix](DEVICE_TEST_MATRIX.md) — test scenarios, observed results, and outstanding checks.
- [State-flow diagram](STATE_FLOW.md) — app screens, local persistence, connectivity, and REST sync flow.
- [Offline test video plan](OFFLINE_TEST_VIDEO.md) — steps for recording a real-device demonstration.
- [Submission notes](SUBMISSION_NOTES.md) — final review checklist and accurate submission wording.

The video document is a recording plan only. It does not mean a video has already been recorded or uploaded.

## Sample data

The app defines its seed records in `App.js`. The `offline-field-records.json` file is also present in the repository as a sample-data artifact; check the app source before assuming that JSON file is loaded at runtime. To reset the app's local state during testing, clear the app's stored data or reinstall the app.
