# State-flow diagram

```mermaid
flowchart TD
  A[App launch] --> B[Load records from AsyncStorage]
  B --> C{Storage read succeeds?}
  C -- No --> E[Error state]
  C -- Yes --> D[Records dashboard]
  D --> F[Add or edit record]
  F --> G[Validate input]
  G --> H[Persist locally]
  H --> I[Set syncState = pending]
  I --> D
  D --> J[Network status listener]
  J --> K{Internet reachable?}
  K -- No --> L[Offline banner; retain local data]
  L --> D
  K -- Yes --> M[Sync Center / Retry]
  M --> N{Record conflict?}
  N -- Yes --> O[Show local and server copies]
  O --> P{User chooses a copy}
  P -- Keep local --> Q[Increment version; mark pending]
  P -- Use server --> R[Adopt server copy; mark synced]
  Q --> M
  R --> M
  N -- No --> S[Demo adapter acknowledges pending records]
  S --> T[Mark synced and persist]
  T --> D
```

## State model
- `synced`: local record matches the last acknowledged server version.
- `pending`: local changes are waiting for sync.
- `syncing`: reserved for an in-progress network operation.
- `failed`: a sync attempt failed; data remains local and retryable.
- `conflict`: local and server versions differ; user choice is required.

The sample app's sync adapter is simulated. A production API must perform server version comparison and return authoritative conflict information.
