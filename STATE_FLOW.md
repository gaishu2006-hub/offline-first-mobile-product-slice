# Application state-flow diagram

This diagram describes the current client workflow: records are stored locally first, and the Sync Center sends eligible records to the REST API client in `api.js`.

```mermaid
flowchart TD
  A[App launch] --> B[Read records from AsyncStorage]
  B --> C{Storage read succeeds?}
  C -- No --> E[Show storage error / recovery UI]
  C -- Yes --> D[Records screen]
  D --> F[Open Add or Edit]
  F --> G[Validate form]
  G --> H[Write updated collection to AsyncStorage]
  H --> I[Mark changed record pending]
  I --> D

  D --> J[NetInfo connectivity update]
  J --> K{Network available?}
  K -- No --> L[Show Offline indicator; keep local records]
  L --> D
  K -- Yes --> M[Open Sync Center]
  M --> N[Select pending or failed records]
  N --> O[POST /records/sync via api.js]
  O --> P{Request succeeds and API acknowledges?}
  P -- No --> Q[Mark submitted records failed; retain local data]
  Q --> R[User can retry later]
  R --> M
  P -- Yes --> S[Mark unchanged submitted records synced]
  S --> T[Persist updated local collection]
  T --> D

  M --> U{Seeded conflict example?}
  U -- Yes --> V[Display local and demonstration server copies]
  V --> W{User selects a copy}
  W -- Keep local --> X[Keep local value; mark pending]
  W -- Use displayed server copy --> Y[Adopt demonstration copy; mark synced]
  X --> M
  Y --> M
```

## Local record states

| State | Meaning |
|---|---|
| `synced` | The app considers the local record synchronized after an API acknowledgement or the sample conflict choice. |
| `pending` | A local change is waiting for a synchronization attempt. |
| `syncing` | A state label reserved for an in-progress operation; verify the actual UI behavior before relying on it as a per-record transition. |
| `failed` | A synchronization attempt failed; the local record remains available for another attempt. |
| `conflict` | The sample UI has a local/server-copy difference that requires a user choice. |

## Important scope notes

- AsyncStorage is the device-side persistence layer. It is not the backend database.
- NetInfo supplies connectivity information; being connected to a network does not guarantee that the API server is reachable.
- `api.js` currently sends a JSON body containing a `records` array to `POST /records/sync`, with a 15-second timeout.
- The development API base URL is hard-coded in `api.js` and must be changed when the backend host changes.
- The backend source is not included in this repository. The backend used during the reported local test stored data in memory.
- The FR-003 conflict is seeded demonstration data. The current diagram does not represent server-authoritative version checking or conflict resolution.
- Sync completion currently works from the submitted record snapshot. Concurrent edits during an in-flight request need additional state/race protection and dedicated testing to ensure a late response cannot overwrite newer local changes.
- This diagram documents the current implementation and its limitations; it is not a claim that every lifecycle or failure scenario has passed testing.
