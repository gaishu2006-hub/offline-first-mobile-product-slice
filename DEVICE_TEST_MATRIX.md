# Device test matrix

Fill the **Observed result** and **Pass/Fail** columns after running on an Android device. Do not report a pass until the test has actually been performed.

| ID | Scenario | Steps | Expected behavior | Observed result | Pass/Fail |
|---|---|---|---|---|---|
| T01 | First launch | Clear app data; launch app | Loading state appears, then three seed records | Not yet run | Pending |
| T02 | Empty state | Delete all records | Empty-state message appears | Not yet run | Pending |
| T03 | Offline create | Enable airplane mode; add a record | Record is saved locally and marked Pending | Not yet run | Pending |
| T04 | Offline edit | Open a seed record; edit; save offline | Updated value persists after app restart | Not yet run | Pending |
| T05 | Reconnect | Disable airplane mode; open Sync Center; retry | Pending records are acknowledged by demo adapter | Not yet run | Pending |
| T06 | Conflict | Open Sync Center for FR-003 | Both local and server copies are visible | Not yet run | Pending |
| T07 | Keep local | Choose Keep my copy | Local title retained; record becomes Pending | Not yet run | Pending |
| T08 | Use server | Reset seed data; choose Use server copy | Server fixture title adopted; record becomes Synced | Not yet run | Pending |
| T09 | Process recreation | Create/edit record; force-stop and relaunch app | Persisted record and state are restored | Not yet run | Pending |
| T10 | Rotation | Rotate device while viewing form/list | Screen remains usable; saved data remains intact | Not yet run | Pending |
| T11 | Keyboard | Focus Notes field on narrow viewport | Input remains scrollable and accessible | Not yet run | Pending |
| T12 | Back navigation | Open Add/Edit then press Android Back | Native back behavior returns to prior app/OS state; unsaved text is not claimed as saved | Not yet run | Pending |
| T13 | Slow network | Apply emulator network throttling and retry | UI remains responsive; local data remains available | Not yet run | Pending |
| T14 | Sync failure | Simulate API failure after replacing demo adapter | Record becomes Failed and can be retried | Not yet run | Pending |

## Test environment record
- Device / emulator model:
- Android version:
- App build / commit:
- Screen width:
- Network profile:
- Date tested:
- Tester:
