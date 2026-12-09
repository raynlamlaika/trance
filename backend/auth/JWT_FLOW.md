# JWT authentication and session flow

This guide describes how the auth service creates and handles its own JSON Web
Tokens (JWTs). These are **application tokens**: they are different from
Google's or GitHub's provider tokens described in [OAuth flow](./OAUTH_FLOW.md).

## At a glance

```mermaid
flowchart LR
    User([User signs in])
    Login["Register / login / OAuth callback"]
    Issue["Sign app JWTs<br/>access: 15m<br/>refresh: 7d"]
    DB[("user_sessions<br/>stores refresh JWT")]
    Cookies["HttpOnly cookies"]
    App["React AuthProvider<br/>access JWT in memory"]
    Request["Protected API request<br/>Authorization: Bearer ..."]
    Check["Passport JWT strategy<br/>verify signature + type"]
    UserDB[("users table<br/>load active user")]
    Route["Protected route<br/>req.user is the DB user"]
    Refresh["POST /auth/refresh<br/>refresh cookie"]

    User --> Login --> Issue
    Issue -->|save refresh JWT| DB
    Issue -->|set access + refresh cookies| Cookies
    Issue -->|access token in response| App
    App --> Request --> Check --> UserDB --> Route
    Cookies -->|refresh cookie| Refresh
    Refresh -->|validate stored session| DB
    Refresh -->|new access JWT| App

    classDef action fill:#eaf2ff,stroke:#2563eb,color:#111827
    classDef token fill:#e8f7ed,stroke:#238636,color:#111827
    classDef store fill:#fff7d6,stroke:#d69e00,color:#111827
    classDef route fill:#f2eaff,stroke:#7c3aed,color:#111827
    class User,Login,Issue,Request,Check,Refresh action
    class Cookies,App token
    class DB,UserDB store
    class Route route
```

## The two app tokens

| | Access JWT | Refresh JWT |
|---|---|---|
| Purpose | Authorize API requests | Obtain a new access JWT |
| Lifetime in JWT | 15 minutes | 7 days |
| Browser handling | HttpOnly cookie; returned in JSON by register/login/refresh so React can keep it in memory | HttpOnly cookie; not returned to frontend JavaScript |
| Database record | Not stored | Full token stored in `user_sessions.session_token`, with a 7-day `expires_at` |
| JWT ID (`jti`) | Not set by `generateAccessToken` | A random UUID is added by `generateRefreshToken` |

The refresh token is looked up in the database as a whole token. The code does
not store the `jti` in a separate database column.

## How a JWT is created

`generateJWT` signs a payload containing the user's `id`, `email`, `username`,
`role`, and `tokenType`. The configured `JWT_SECRET` is used to sign it; it
must remain on the backend and must not be put in frontend code.

```js
export function generateAccessToken(user) {
  return generateJWT({ ...user, tokenType: 'access' }, '15m');
}

export function generateRefreshToken(user) {
  return generateJWT(
    { ...user, tokenType: 'refresh' },
    '7d',
    randomUUID()
  );
}
```

The JWT payload is signed, **not encrypted**. Treat its contents as readable;
do not place passwords or other secrets in it.

Source: [auth.controller.js](./auth-src/controllers/auth.controller.js#L216)

## Issuing tokens on sign-in

Register and password login call the token generators, save the refresh token
in `user_sessions`, then the controller sets cookies and returns the access
token in JSON. OAuth uses the same generators and creates the refresh session
in the shared provider callback.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant UI as React app
    participant API as Auth API
    participant DB as Prisma database

    User->>UI: Submit registration or login
    UI->>API: POST /auth/register or /auth/login
    API->>API: Validate registration or password
    API->>API: Sign access JWT (15m) and refresh JWT (7d + jti)
    API->>DB: Save refresh JWT and 7-day session expiry
    DB-->>API: Session saved
    API-->>UI: Set HttpOnly cookies; return user + access JWT
    UI->>UI: Keep access JWT in AuthContext memory
```

For OAuth, the provider callback redirects to the dashboard instead of
returning a JSON login response. See [OAuth flow](./OAUTH_FLOW.md#4-the-callback-creates-the-app-session).

Sources:
[auth.service.js login](./auth-src/services/auth.service.js#L179),
[register](./auth-src/services/auth.service.js#L60),
[auth.routes.js](./auth-src/routes/auth.routes.js#L18)

## How protected API requests are checked

The `authenticate` middleware uses Passport's JWT strategy. The strategy reads
the **Bearer token in the `Authorization` header**, verifies its signature and
expiration, requires `tokenType === "access"`, then loads the user from the
database and rejects a missing or inactive account. On success, Passport puts
that database user on `req.user`. Although `role` is also in the signed JWT
payload, the strategy uses the freshly loaded database user for `req.user`.

```mermaid
flowchart TD
    Request["Request to protected route"] --> HasBearer{"Authorization: Bearer JWT?"}
    HasBearer -->|No| Reject401["Reject as unauthenticated"]
    HasBearer -->|Yes| Verify["Verify signature and exp with JWT_SECRET"]
    Verify --> Valid{"JWT valid?"}
    Valid -->|No| Reject401
    Valid -->|Yes| Type{"tokenType is access?"}
    Type -->|No: refresh token| Reject401
    Type -->|Yes| Lookup["Load user by JWT id"]
    Lookup --> Active{"User exists and status is active?"}
    Active -->|No| Reject401
    Active -->|Yes| Continue["Set req.user and continue to route"]

    classDef decision fill:#fff7d6,stroke:#d69e00,color:#111827
    classDef reject fill:#ffe8e8,stroke:#dc2626,color:#111827
    classDef success fill:#e8f7ed,stroke:#238636,color:#111827
    class HasBearer,Valid,Type,Active decision
    class Reject401 reject
    class Continue success
```

The strategy extracts Bearer tokens from the authorization header; it does not
authenticate protected routes by reading the access-token cookie. The frontend
therefore sends its in-memory access token as `Authorization: Bearer ...`.

Sources:
[authenticate.js](./auth-src/middleware/authenticate.js),
[JWT strategy in passport.js](./auth-src/lib/passport.js#L12)

## How refresh works

When the app starts, `AuthProvider` sends the refresh cookie to
`POST /auth/refresh` with `credentials: "include"`. The server validates the
JWT, checks that it is a refresh token, finds the exact token in
`user_sessions`, checks the database expiry and user ID, then signs a new
15-minute access JWT. The refresh token itself is not rotated by this flow.

```mermaid
sequenceDiagram
    autonumber
    participant App as AuthProvider
    participant API as POST /auth/refresh
    participant DB as user_sessions + users

    App->>API: POST with HttpOnly refreshToken cookie
    API->>API: Verify JWT signature and expiry
    API->>API: Require tokenType = refresh
    API->>DB: Find row by exact session_token
    DB-->>API: Session and linked user, or no row
    API->>API: Check session expiry and session.user_id = JWT id
    API->>API: Sign new access JWT (15m)
    API-->>App: Set accessToken cookie + JSON accessToken
    App->>App: Store access token in React state
    App->>API: GET /auth/users/me with Bearer access JWT
    API-->>App: Return current user profile
```

If any refresh check fails, the endpoint responds with an error; the frontend
initialization treats that as no valid session and returns to an unauthenticated
state.

Sources:
[refresh controller](./auth-src/controllers/auth.controller.js#L143),
[refresh service](./auth-src/services/auth.service.js#L251),
[AuthProvider](../../front-end/fornt-tranc/src/features/auth/hooks/useAuth.jsx#L12)

## Logout and token revocation

- `POST /auth/logout` is protected by access-token authentication. It deletes
  the refresh-token session from the database and clears the refresh and access
  cookies.
- `POST /auth/logout-all` deletes all refresh sessions for the authenticated
  user.
- Access JWTs are not checked against `user_sessions` on each API request.
  Deleting a refresh session therefore prevents future refreshes, but an already
  issued access JWT can still be accepted until its 15-minute JWT expiry (unless
  the user is made inactive, which the access strategy checks).
- `logout-all` removes the database sessions but does not clear the browser
  cookies in its controller.

```mermaid
flowchart LR
    Logout["Logout"] --> DeleteOne["Delete current refresh-token row"]
    LogoutAll["Logout all"] --> DeleteMany["Delete every refresh-token row for user"]
    DeleteOne --> NoRefresh["That refresh token can no longer renew access"]
    DeleteMany --> NoRefresh
    NoRefresh --> Existing["Existing access JWT may still work until exp"]
    Existing --> Expire["Access JWT expires within 15 minutes"]
    Clear["Regular logout controller"] --> ClearCookies["Clear browser cookies"]
    DeleteOne --> Clear

    classDef action fill:#eaf2ff,stroke:#2563eb,color:#111827
    classDef warning fill:#fff7d6,stroke:#d69e00,color:#111827
    classDef outcome fill:#e8f7ed,stroke:#238636,color:#111827
    class Logout,LogoutAll,DeleteOne,DeleteMany action
    class Existing warning
    class NoRefresh,Expire,ClearCookies outcome
```

Source: [logout routes and controllers](./auth-src/routes/auth.routes.js#L20)

## Cookie details and an implementation note

The controller marks token cookies `HttpOnly` and `SameSite=Strict`, and sets
`Secure` in production. The refresh cookie is scoped to `/auth` and has a
seven-day browser lifetime. The normal register/login access cookie is scoped
to `/` and is configured with a one-day browser lifetime; the OAuth callback
access cookie is configured for 15 minutes.

The **JWT itself** expires after 15 minutes in all these cases, regardless of
the access cookie's configured browser lifetime. After the JWT expires, the
API rejects it and the refresh flow must provide a new access token.

The database stores the complete refresh JWT as `session_token`, not just its
ID or a hash. Treat database access and backups as sensitive because that value
is a refresh credential.

Sources:
[cookie and token setup](./auth-src/controllers/auth.controller.js#L33),
[session model](./auth-src/prisma/schema.prisma#L10)

## Main code paths

| Responsibility | Implementation |
|---|---|
| Sign-in and token/session creation | [auth.service.js](./auth-src/services/auth.service.js) |
| JWT generation, cookies, refresh/logout controllers | [auth.controller.js](./auth-src/controllers/auth.controller.js) |
| Bearer JWT verification | [passport.js](./auth-src/lib/passport.js) |
| Route protection | [authenticate.js](./auth-src/middleware/authenticate.js) |
| Refresh-session storage | [schema.prisma](./auth-src/prisma/schema.prisma) |
| Frontend refresh and in-memory access token | [useAuth.jsx](../../front-end/fornt-tranc/src/features/auth/hooks/useAuth.jsx) |
