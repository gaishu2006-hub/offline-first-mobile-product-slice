# Offline-First Mobile Product Slice

A React Native and Expo Android application demonstrating an offline-first field-record workflow. The project was created for the RabTech Academy mobile product milestone.

## Overview

The app lets users create, edit, review, and delete field records while keeping a local copy on the device. It monitors connectivity and displays an explicit synchronization state for each record.

## Features

- Three-screen workflow: **Records**, **Add/Edit**, and **Sync Center**.
- Local persistence using **AsyncStorage**.
- Network connectivity monitoring using **NetInfo**.
- Offline banner and local-first record creation.
- Record sync states: `synced`, `pending`, `syncing`, `failed`, and `conflict`.
- Empty, loading, storage-error, offline, and success/notice UI states.
- Basic local/server-copy conflict-resolution demonstration.
- Scrollable record and form screens designed for Android phone layouts.

## Technology stack

- React Native 0.81
- Expo SDK 54
- React 19
- AsyncStorage
- @react-native-community/netinfo

## Getting started

### Prerequisites

- Node.js LTS
- Android Studio and Android SDK, or a physical Android device
- Expo Go for the Expo Go development workflow

### Install and run

```bash
npm install
npx expo start
```

For Android, press `a` in the Expo terminal, or run:

```bash
npx expo start --android
```

## How offline storage works

1. The app loads saved records from AsyncStorage when it starts.
2. New and edited records are saved locally first.
3. A new or edited record is marked `pending`.
4. NetInfo monitors the device's network connection and the app displays an offline indicator when disconnected.
5. Pending records can be retried from the Sync Center when a connection is available.

## Synchronization implementation status

**Important:** The repository now includes a REST API client in `api.js` and connects the Sync Center in `App.js` to the Express endpoint `POST /records/sync`. The client uses a 15-second request timeout. Successful acknowledgements mark unchanged submitted records as synced; failed requests mark unchanged submitted records as failed while retaining their local data for retry. Records edited while a request is in flight are not incorrectly marked synced.

The API base URL is currently configured as `http://10.122.238.243:3000` in `api.js`. This is the development computer's LAN address from the local test setup; update it if that address changes. The Android phone and computer must be on the same Wi-Fi network, and Android must permit cleartext HTTP for this development endpoint if the app's build blocks it.

The conflict examples are still seeded demonstration data, not server-authoritative conflict detection. The local Express backend stores records in memory, so its data is cleared when the server process restarts. It is suitable for development demonstrations only, not production use.

The sample Express backend used during local testing stores records in memory, so its data is cleared when the server process restarts. It is suitable for development demonstrations only, not production use.

Before production deployment, add durable server-side storage, authentication, request validation, idempotent updates, authoritative version/conflict handling, and retry/backoff behavior.

## Test status

The following tests were reported as passed on a physical Android phone during the local development session:

| Test | Result |
|---|---|
| Create and retain a record while offline | Passed |
| Reconnect and synchronize with the backend | Passed |
| Restart the app and confirm local records remain | Passed |

Android lifecycle interruption, rotation, keyboard overlap, back navigation, slow-network behavior, and broader device-matrix tests have not been confirmed in this README. Record those results only after testing them.

## Project files

```text
App.js
app.json
package.json
package-lock.json
offline-field-records.json
DEVICE_TEST_MATRIX.md
OFFLINE_TEST_VIDEO.md
STATE_FLOW.md
SUBMISSION_NOTES.md
```

## Test documentation

- [Device test matrix](DEVICE_TEST_MATRIX.md) — scenarios and observed results.
- [State-flow diagram](STATE_FLOW.md) — screens, storage, connectivity, and sync states.
- [Offline test video plan](OFFLINE_TEST_VIDEO.md) — suggested real-device demonstration sequence.

The test video is a recording plan; it is not evidence that a video has already been recorded.

## Resetting sample data

To reload the sample seed records, clear the app's stored data or reinstall the app. The seed records are defined in `App.js`.
