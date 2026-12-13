# Android device test matrix

**Test date for reported results:** 2026-12-13  
**Test target:** Physical Android phone  
**Project:** React Native offline-first mobile workflow

The three passed results below were reported by the developer. This document update did not execute the app or independently repeat the tests. Unknown environment details are left as unknown.

| ID | Scenario | Steps | Expected behavior | Observed result | Status |
|---|---|---|---|---|---|
| T01 | First launch | Launch after installation or clearing app data | Loading completes and the Records screen displays the available initial state | Not recorded | Pending |
| T02 | Empty state | Use an empty record collection | A clear empty-state message appears | Not run | Pending |
| T03 | Offline create / local availability | Enable Airplane mode; create a record and view it while offline | The record is saved locally and remains available; its state indicates it is waiting to sync | Offline test reported passed; local/offline workflow remained usable | **Passed (reported)** |
| T04 | Offline edit | Edit an existing record while offline, save, and restart | Updated value persists and is queued for sync | Not run | Pending |
| T05 | Reconnect and backend sync | Restore connectivity; trigger sync; inspect app and backend | Pending local data reaches the backend and the app reports Synced after acknowledgement | Reconnect/sync reported passed; app showed Synced and the backend record was visible | **Passed (reported)** |
| T06 | Conflict display | Open Sync Center for seeded FR-003 | Local and demonstration server copies are visible | Not run | Pending |
| T07 | Keep local demonstration copy | Choose Keep my copy | Local value is retained and queued as pending | Not run | Pending |
| T08 | Use displayed server demonstration copy | Choose Use server copy for the seeded example | Displayed server fixture value is adopted | Not run | Pending |
| T09 | App restart / local persistence | Create or update a record, close/restart app, and reopen | Locally persisted record and sync state are restored | App restart test reported passed | **Passed (reported)** |
| T10 | Rotation | Rotate while viewing the list and form | UI remains usable and data remains intact | Not run | Pending |
| T11 | Keyboard overlap | Focus the Notes field on a narrow viewport | Input remains visible or can be reached by scrolling | Not run | Pending |
| T12 | Android Back navigation | Open Add/Edit and press the device Back button | Navigation behaves predictably and unsaved text is not presented as saved | Not run | Pending |
| T13 | Slow network | Apply network throttling and attempt sync | UI remains responsive; local data remains available during the request | Not run | Pending |
| T14 | API failure and retry | Make the backend unavailable, attempt sync, restore service, retry | Failure is visible; local data remains; retry can complete without data loss | Not run | Pending |
| T15 | Edit during in-flight sync | Start sync, edit the same record before the response returns, then inspect local storage and server | Newer local edit must not be overwritten or incorrectly marked synced by the older response | Not run; known area requiring additional race-condition protection | Pending |

## Test environment record

- Device / emulator model: Physical Android phone (exact model not recorded)
- Android version: Not recorded
- App build / commit: Not recorded
- Screen width / viewport: Not recorded
- Network profile: Offline mode, then reconnected to network
- Date of reported tests: 2026-12-13
- Tester: Not recorded

## Summary

- **Passed (developer-reported):** T03 offline workflow, T05 reconnect and backend sync, T09 app restart.
- **Backend evidence reported:** The app displayed **Synced**, and the corresponding backend record was visible.
- **Pending:** First launch, empty state, offline edit, conflict choices, rotation, keyboard overlap, Android Back, slow network, API failure/retry, and edit-during-sync.
- Do not treat pending scenarios as passed. Add device/build details and concise observations when each test is performed.
