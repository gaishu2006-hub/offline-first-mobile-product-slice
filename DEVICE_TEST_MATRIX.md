# Device test matrix

**Test date:** 2026-12-13  
**Test target:** Physical Android phone  
**Project:** React Native offline-first mobile workflow

The results below reflect tests reported as completed on a physical Android phone. Only mark scenarios as passed when they were actually performed. Environment details that have not yet been recorded are left as unknown.

| ID | Scenario | Steps | Expected behavior | Observed result | Pass/Fail |
|---|---|---|---|---|---|
| T01 | First launch | Launch the app after installation or clearing app data | Loading state appears, then the app displays its available records | Not yet recorded | Pending |
| T02 | Empty state | Delete all records or use an empty data set | A clear empty-state message appears | Not yet run | Pending |
| T03 | Offline create / local availability | Enable airplane mode; create a record and view it while offline | The record is saved locally and remains available without a network connection; sync state indicates it is waiting to sync | Offline test reported passed; local/offline workflow remained usable | **Passed** |
| T04 | Offline edit | Open an existing record; edit and save while offline; restart the app | Updated value persists after restart and is queued for sync | Not yet run | Pending |
| T05 | Reconnect and backend sync | Restore network connectivity; trigger or wait for sync; check the app status and backend | Pending local data is sent to the real backend; the app reports Synced after acknowledgement | Reconnect and sync reported passed; app sync status showed Synced and the backend record was visible | **Passed** |
| T06 | Conflict | Open Sync Center for FR-003 | Both local and server copies are visible | Not yet run | Pending |
| T07 | Keep local | Choose Keep my copy | Local title retained; record becomes Pending | Not yet run | Pending |
| T08 | Use server | Reset seed data; choose Use server copy | Server fixture title adopted; record becomes Synced | Not yet run | Pending |
| T09 | App restart / persistence | Create or update a record, close or restart the app, then reopen it | Persisted record and its sync state are restored without data loss | App restart test reported passed | **Passed** |
| T10 | Rotation | Rotate device while viewing form/list | Screen remains usable; saved data remains intact | Not yet run | Pending |
| T11 | Keyboard | Focus Notes field on narrow viewport | Input remains scrollable and accessible | Not yet run | Pending |
| T12 | Back navigation | Open Add/Edit then press Android Back | Native back behavior returns to prior app/OS state; unsaved text is not claimed as saved | Not yet run | Pending |
| T13 | Slow network | Apply network throttling and retry | UI remains responsive; local data remains available | Not yet run | Pending |
| T14 | Sync failure and retry | Simulate a backend/API failure, then retry after service recovery | Record shows a recoverable failure state and can be retried without losing local data | Not yet run | Pending |

## Test environment record

- Device / emulator model: Physical Android phone (exact model not recorded)
- Android version: Not recorded
- App build / commit: Not recorded
- Screen width: Not recorded
- Network profile: Offline mode, then reconnected to network
- Date tested: 2026-12-13
- Tester: Not recorded

## Test summary

- **Passed:** T03 offline workflow, T05 reconnect and real-backend sync, T09 app restart.
- **Confirmed backend result:** The app displayed **Synced**, and the corresponding backend record was visible.
- **Not yet verified:** Conflict handling, rotation, keyboard overlap, back navigation, slow-network behavior, and sync-failure recovery.
- Do not treat pending scenarios as passed until they have been tested and their observed results recorded.
