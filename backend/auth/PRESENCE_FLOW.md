# Online status and presence flow

MayCode reports whether a friend is online in the Friends page. Presence is
based on open notification WebSocket connections. It is an in-memory,
real-time snapshot; it is not stored as an `online/offline` field in the auth
database.

## Main components

| Component | Responsibility |
|---|---|
| [useWebSocket.jsx](../../front-end/fornt-tranc/src/features/notifications/hooks/useWebSocket.jsx) | Opens the notification WebSocket and sends application heartbeats |
| [Friends.jsx](../../front-end/fornt-tranc/src/features/auth/components/Friends.jsx) | Fetches and polls the authenticated user's friend list every 5 seconds |
| [auth.controller.js](./auth-src/controllers/auth.controller.js) | Adds an `online` field to each returned friend |
| [notification.service.js](./auth-src/services/notification.service.js) | Calls the notification service internally with batches of friend IDs |
| [socket.manager.js](../notification-svc/src/sockets/socket.manager.js) | Tracks open WebSockets, verifies JWTs, and manages heartbeats |
| [internal.routes.js](../notification-svc/src/routes/internal.routes.js) | Checks the shared presence key and answers whether each user ID is online |
| [nginx.conf](../../front-end/fornt-tranc/nginx.conf) | Routes browser `/m5` traffic to `notif-svc` |

## Architecture

```mermaid
flowchart LR
    Browser["Browser<br/>React Friends page"]
    Auth["auth-svc<br/>Express"]
    AuthDB[("Auth PostgreSQL")]
    Nginx["Frontend Nginx"]
    Notif["notif-svc<br/>Fastify + WebSocket"]
    NotifDB[("Notification PostgreSQL")]

    Browser -->|"GET /auth/friends/list<br/>every 5 seconds"| Nginx
    Nginx -->|"proxy /auth"| Auth
    Auth --> AuthDB
    Auth -->|"POST /api/internal/presence<br/>shared Bearer key"| Notif
    Notif -->|"read activeSockets memory"| Notif
    Notif -. "WebsocketSession audit rows" .-> NotifDB

    Browser <-->|"WSS /m5/ws + PING/PONG"| Nginx
    Nginx <-->|"/m5 WebSocket proxy"| Notif

    classDef frontend fill:#eaf2ff,stroke:#2563eb,color:#111827
    classDef backend fill:#e8f7ed,stroke:#238636,color:#111827
    classDef storage fill:#fff7d6,stroke:#d69e00,color:#111827
    class Browser,Nginx frontend
    class Auth,Notif backend
    class AuthDB,NotifDB storage
```

## Connection lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant React as React WebSocketProvider
    participant Nginx as Frontend Nginx
    participant Notif as notif-svc
    participant Memory as activeSockets Map
    participant DB as Notification PostgreSQL

    User->>React: Sign in; access token becomes available
    React->>React: Fetch notification history
    React->>Nginx: WSS /m5/ws?token=<JWT>
    Nginx->>Notif: Upgrade to WebSocket
    Notif->>Notif: Verify JWT secret
    Notif->>Memory: Add connection to Set under user ID
    Notif->>DB: Create WebsocketSession row
    loop Every 30 seconds
        React->>Notif: PING application message
        Notif-->>React: PONG application message
        Notif->>Notif: Also send protocol ping
    end
    alt Connection closes
        React->>Notif: Browser closes connection
        Notif->>Memory: Remove this tab's connection
        Notif->>DB: Set disconnectedAt on session
    else Protocol heartbeat times out
        Notif->>Memory: Terminate connection and then remove it
    end
```

## WebSocket connection

The frontend provider creates the connection only when `auth.accessToken` exists.
It builds a same-origin WebSocket URL from `window.location.origin`, appends
`/m5/ws`, and supplies the access JWT as a query parameter:

```text
ws(s)://<frontend-origin>/m5/ws?token=<JWT>
```

In Docker, Nginx's `/m5` location upgrades the request and proxies it to:

```text
http://notif-svc:3001/m5/ws
```

The notification service verifies the token with `JWT_SECRET`. The user key uses
`decoded.id`, falling back to `decoded.username`.

The frontend:

- opens one WebSocket per mounted `WebSocketProvider`;
- sends `{ "type": "PING" }` every 30 seconds;
- expects `{ "type": "PONG" }`;
- retries with exponential delay from 1 second up to 30 seconds;
- clears the PING interval and closes the socket during cleanup;
- sets its local `isConnected` state to `true` or `false`.

The backend independently performs a WebSocket protocol heartbeat every 30
seconds. If a client misses the protocol response once, the server terminates
the connection.

## In-memory online state

The notification service exports:

```js
export const activeSockets = new Map();
```

Each entry is shaped like:

```text
Map {
  "42" => Set([socketForTabA, socketForTabB])
}
```

This supports multiple tabs or devices:

- opening a second tab adds another socket to the same user's Set;
- closing one tab removes only that socket;
- a user is removed from the Map only after their final socket closes;
- two open tabs still represent one online user.

Presence is based on the socket's current ready state, not just the Map entry.
The internal endpoint accepts up to 200 numeric user IDs per batch.

The presence value is process-local. It is lost when `notif-svc` restarts and
is not shared across multiple notification-service replicas. PostgreSQL
`WebsocketSession` rows are audit records and are not consulted when answering
presence.

## Presence request flow

The Friends page does not receive live friend-status events. It polls:

```text
GET /auth/friends/list
```

on initial render and every 5 seconds.

The auth service:

1. reads accepted friendships from PostgreSQL;
2. extracts the other user's IDs;
3. initializes every ID as offline;
4. calls `notif-svc` in batches of at most 200;
5. adds `online: true` or `online: false` to each friend.

The internal request is:

```text
POST http://notif-svc:3001/api/internal/presence
Authorization: Bearer <NOTIFICATION_PRESENCE_KEY>
Content-Type: application/json

{
  "userIds": [12, 42, 99]
}
```

The notification service verifies the shared key with a constant-time token
comparison. It returns:

```json
{
  "users": [
    { "userId": 12, "online": true },
    { "userId": 42, "online": false }
  ]
}
```

The auth response uses `no-store` caching and merges the result into the friend
objects:

```json
{
  "id": 42,
  "username": "friend-name",
  "avatar_url": "/uploads/avatars/42-example.webp",
  "online": true
}
```

The UI renders a green dot and `Online` for `true`, a gray dot and `Offline`
for `false`, and a pulsing dot with `Checking...` only if the field is missing
or unavailable.

## Error and fallback behavior

| Situation | Current behavior |
|---|---|
| Frontend has no access token | WebSocket is closed/not opened |
| WebSocket closes normally | Frontend marks disconnected and reconnects |
| Reconnect succeeds | Frontend refetches notification history |
| Notification service unreachable | Auth logs the error and keeps a friend offline |
| Presence key missing in auth | Auth returns offline for every requested friend |
| Presence key missing in notification service | Internal presence endpoint returns `503` |
| Invalid presence request | Internal endpoint returns `400` |
| Invalid shared presence key | Internal endpoint returns `401` |

If a presence lookup fails, auth does not currently expose an unknown state.
It converts the result to offline. The Friends UI's `Checking...` state is
primarily a loading placeholder before the first list response.

## Docker and environment configuration

The stack must define a shared presence key in both services:

- `auth-svc`: `NOTIFICATION_PRESENCE_KEY`
- `notif-svc`: `NOTIFICATION_PRESENCE_KEY`

The bootstrap script generates and writes it to the service environment files.
Run it before starting the stack if environment files are missing or the key
has changed:

```bash
./scripts/bootstrap-env.sh
docker compose up --build
```

Both services are on `MicroLend-network`. Auth reaches notification over Docker
DNS with:

```text
http://notif-svc:3001
```

`NOTIFY_BASE_URL` can override that default for auth's internal notifications
and presence calls.

## WebSocket versus status updates

The status architecture is polling plus WebSockets:

- WebSocket: connection presence is detected and notification delivery works;
- polling: the Friends page refreshes presence every 5 seconds;
- `activeSockets`: authoritative process-memory map for presence;
- WebsocketSession table: connection audit data, not a live-status source.

Therefore, a status change may take up to roughly 5 seconds to appear on the
Friends page after a connection opens or closes.
