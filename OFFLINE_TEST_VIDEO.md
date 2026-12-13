# Offline test video recording plan

This file is a checklist for making a real recording on an Android phone or emulator. It is not a video file and does not claim that a recording has already been made.

## Before recording

- [ ] Start the React Native app and confirm it opens.
- [ ] Start the separate backend service used by the project.
- [ ] Confirm the development API URL in `api.js` points to the reachable backend.
- [ ] Confirm the Android device and backend host can communicate.
- [ ] Prepare a way to view the backend's stored records so the server-side result can be shown.
- [ ] Start screen recording and avoid showing passwords, tokens, or private information.

## Suggested recording sequence

1. Show the app opening to the Records screen.
2. Briefly show the current network indicator and the existing sample records.
3. Disable network connectivity (for example, enable Airplane mode) and show the Offline indicator.
4. Create a clearly named test record while offline.
5. Return to Records and show that the new record is available locally with a pending state.
6. Close and reopen the app, then show that the locally stored record remains available.
7. Restore network connectivity.
8. Confirm the backend service is running and reachable from the phone.
9. Open Sync Center and start a sync attempt.
10. Show the app's resulting sync status. If the request succeeds, show the record as Synced.
11. Show the corresponding record in the backend's record view or logs. Do not claim a server write unless it is visible in the backend.
12. If demonstrating FR-003, explain that its local/server-copy difference is seeded demonstration data and not an authoritative server conflict.
13. End by showing the app still contains the test record after returning to the Records screen.

## Evidence and reporting

- Save the original recording and verify that it plays before submitting it.
- Include the repository commit or version used for the recording if possible.
- Report only what the recording actually demonstrates.
- If sync fails, show the failure honestly and retain the local record; do not edit the recording to imply a successful backend write.
- Do not describe the seeded conflict example as production conflict detection.
- The backend used for the local test is documented as in-memory; its server-side records may reset when the backend process restarts. This does not remove the app's separately stored local records.

## Suggested evidence filename

`offline-first-android-demo.mp4`

The suggested filename is not a file link and does not indicate that the video exists yet.
