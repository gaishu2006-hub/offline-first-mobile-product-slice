# RabTech Academy submission notes

## Suggested GitHub repository description

Offline-first React Native Android field-record app with AsyncStorage persistence, network awareness, REST API sync, and a documented Android test matrix.

## What this repository contains

- React Native / Expo mobile application source.
- AsyncStorage-based local record persistence.
- NetInfo connectivity monitoring.
- REST API client in `api.js`.
- Documentation for the state flow, device test matrix, and test-video recording plan.
- Seeded local/server-copy conflict demonstration.

## Important scope and limitations

- The REST API client targets `POST /records/sync`; its development base URL is currently hard-coded in `api.js`.
- The backend source code is not included in this repository.
- The backend used in the reported local test stores records in memory and is intended for development demonstration, not production.
- The seeded FR-003 conflict is not server-authoritative conflict detection.
- Concurrent edits during an in-flight sync request need additional race-condition protection and testing.
- The test-video document is a plan. A video must be recorded and uploaded separately before it can be submitted as evidence.

## Final submission checklist

- [ ] Clone or open this repository in the intended development environment.
- [ ] Run `npm install` and confirm dependency installation succeeds.
- [ ] Start the Expo app and confirm it runs on an Android emulator or physical device.
- [ ] Confirm the separate backend is running and the URL in `api.js` is reachable from the device.
- [ ] Test offline record creation and confirm the local record remains available.
- [ ] Reconnect and verify a real backend write, not only an on-screen status.
- [ ] Restart the app and verify local persistence.
- [ ] Complete the remaining device-matrix scenarios, including rotation, keyboard overlap, Android Back, slow network, and sync-failure retry.
- [ ] Test concurrent edits while synchronization is in progress before claiming race-safe sync behavior.
- [ ] Record the offline demonstration video, verify that it plays, and upload it to the required submission location.
- [ ] Check that the repository contains the final source and documentation, then submit the public GitHub URL.

## Reporting guidance

Use the results in `DEVICE_TEST_MATRIX.md` as the source of truth for test status. The current documented passed scenarios are developer-reported: offline workflow, reconnect/backend sync, and app restart. Other scenarios remain pending until they are actually tested.

Do not claim that the backend source, a production database, a recorded video, automated test coverage, or unverified lifecycle behavior is included or complete. Update this checklist only when the corresponding work has been performed.
