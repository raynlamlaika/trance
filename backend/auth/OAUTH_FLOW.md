# OAuth sign-in flow

This project uses Passport strategies for Google and GitHub. The provider
authenticates the person; the auth service then finds or creates a local user
and issues the app's own tokens.

## End-to-end flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant UI as React app
    participant API as Auth service (Express + Passport)
    participant Provider as Google or GitHub
    participant DB as Prisma database

    User->>UI: Click Google or GitHub sign-in
    UI->>API: Navigate to GET /auth/{provider}
    API->>Provider: Redirect to authorize (requested scopes)
    Provider->>User: Sign in and approve access
    User->>Provider: Approve
    Provider-->>API: Redirect to /auth/{provider}/callback?code=...
    Note over API,Provider: Passport exchanges the code and obtains the provider profile.
    API->>DB: Find or create the local user
    DB-->>API: Local user
    API->>DB: Store refresh-token session
    DB-->>API: Session stored
    API-->>UI: Set HttpOnly token cookies; redirect to /dashboard
    UI->>API: POST /auth/refresh (send cookies)
    API-->>UI: Return a fresh access token
    UI->>API: GET /auth/users/me (Bearer access token)
    API->>DB: Validate token and load current user
    DB-->>API: User profile
    API-->>UI: Return profile
    UI-->>User: Show authenticated dashboard
```

## Component map

This view shows which project component owns each step, from the button click
through the authenticated dashboard.

```mermaid
flowchart LR
    subgraph Browser["Browser"]
        User([Person])
        Login["Login / register screen<br/>LoginForm.jsx"]
        Dashboard["Dashboard"]
        AuthState["AuthProvider<br/>useAuth.jsx"]
    end

    subgraph Auth["Auth backend"]
        StartRoute["GET /auth/google<br/>GET /auth/github<br/>auth.routes.js"]
        Strategy["Passport strategy<br/>lib/passport.js"]
        Callback["Provider callback route<br/>auth.routes.js"]
        LocalUser["Find or create local user<br/>Google email / GitHub ID"]
        IssueTokens["Create app JWTs<br/>auth.controller.js"]
        Refresh["POST /auth/refresh"]
        CurrentUser["GET /auth/users/me"]
    end

    Provider[("Google or GitHub")]
    Database[("Prisma database")]

    User -->|click sign-in| Login
    Login -->|full-page redirect| StartRoute
    StartRoute --> Strategy
    Strategy -->|redirect for consent| Provider
    Provider -->|redirect with authorization code| Callback
    Callback --> Strategy
    Strategy --> LocalUser
    LocalUser <-->|lookup or create| Database
    LocalUser --> IssueTokens
    IssueTokens -->|HttpOnly cookies + redirect| Dashboard
    Dashboard --> AuthState
    AuthState -->|refresh cookie| Refresh
    Refresh <-->|verify token and stored session| Database
    Refresh -->|new access token| AuthState
    AuthState -->|Bearer access token| CurrentUser
    CurrentUser <-->|verify token and load user| Database
    CurrentUser -->|profile| AuthState

    classDef browser fill:#eaf2ff,stroke:#2563eb,color:#111827
    classDef backend fill:#e8f7ed,stroke:#238636,color:#111827
    classDef provider fill:#f2eaff,stroke:#7c3aed,color:#111827
    classDef storage fill:#fff7d6,stroke:#d69e00,color:#111827
    class User,Login,Dashboard,AuthState browser
    class StartRoute,Strategy,Callback,LocalUser,IssueTokens,Refresh,CurrentUser backend
    class Provider provider
    class Database storage
```

For GitHub, the Express session middleware provides the temporary OAuth `state`
check (`state: true` on the GitHub strategy). Its `oauth.state` HttpOnly cookie
lasts 10 minutes. This is separate from the long-lived app login session stored
in the `user_sessions` table.

Source: [index.js](./auth-src/index.js#L26)

## What happens to the OAuth code and the app tokens

The provider authorization code is exchanged by Passport on the backend. The
React app does not receive that code as its login token. After the provider
profile is resolved, the backend issues separate app JWTs.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Browser
    participant App as React app
    participant Auth as Auth API + Passport
    participant IdP as Google or GitHub
    participant DB as Prisma database

    User->>Browser: Click provider button
    Browser->>App: Run window.location.href
    App-->>Browser: Navigate to /auth/{provider}
    Browser->>Auth: GET /auth/{provider}
    Auth-->>Browser: 302 redirect to provider authorization page
    Browser->>IdP: Request authorization
    IdP->>User: Authenticate and request consent
    User->>IdP: Approve
    IdP-->>Browser: Redirect to callback with short-lived code
    Browser->>Auth: GET /auth/{provider}/callback?code=...
    Auth->>IdP: Server-side code-to-provider-token exchange
    IdP-->>Auth: Provider access token and profile
    Note over Auth,IdP: GitHub uses its provider access token to request the verified primary email when needed.
    Auth->>DB: Resolve local account by provider-specific rule
    DB-->>Auth: Local user
    Auth->>Auth: Sign app access JWT (15m) and refresh JWT (7d)
    Auth->>DB: Save refresh JWT as a user session
    DB-->>Auth: Session saved
    Auth-->>Browser: Set HttpOnly cookies and redirect to /dashboard
    Browser->>App: Load dashboard
    App->>Auth: POST /auth/refresh with cookies
    Auth->>Auth: Verify refresh JWT, type, and expiry
    Auth->>DB: Confirm matching stored session and user
    DB-->>Auth: Session and user
    Auth-->>App: JSON access token + renewed access-token cookie
    App->>Auth: GET /auth/users/me with Bearer access token
    Auth->>DB: Validate access JWT and load active user
    DB-->>Auth: User profile
    Auth-->>App: User profile
```

**Keep the token types separate:**

| Token | Issued by | Used for | Where this project keeps it |
|---|---|---|---|
| Provider authorization code | Google or GitHub | One-time backend exchange for provider credentials/profile | Callback query, handled by Passport |
| Provider access token | Google or GitHub | Provider API access; GitHub uses it to fetch email details | Backend strategy callback only |
| App access JWT | This auth backend | Authenticate API calls such as `/auth/users/me` | HttpOnly cookie and React auth state |
| App refresh JWT | This auth backend | Renew the app access token | HttpOnly cookie and `user_sessions` row |

## Provider-specific user handling

```mermaid
flowchart LR
    Start([Provider returns profile]) --> Which{Provider?}

    Which -->|Google| GEmail[Read profile email]
    GEmail --> GFind{Local account has same email?}
    GFind -->|Yes| GVerify[Mark email verified]
    GFind -->|No| GCreate[Create local account<br/>with generated random password]
    GVerify --> Common
    GCreate --> Common

    Which -->|GitHub| GHId[Look up immutable GitHub ID]
    GHId --> GHFound{Linked account exists?}
    GHFound -->|Yes, active| Common
    GHFound -->|Yes, inactive| GHFail[Reject sign-in]
    GHFound -->|No| GHEmail[Fetch verified primary email]
    GHEmail --> GHTaken{Email belongs to another account?}
    GHTaken -->|Yes| GHNoEmail[Create account without that email]
    GHTaken -->|No| GHCreate[Create account with verified email]
    GHNoEmail --> Common
    GHCreate --> Common

    Common[Issue app access and refresh tokens] --> Cookies[Set HttpOnly cookies]
    Cookies --> Redirect[Redirect browser to /dashboard]

    classDef provider fill:#eaf2ff,stroke:#2563eb,color:#111827
    classDef decision fill:#fff7d6,stroke:#d69e00,color:#111827
    classDef local fill:#e8f7ed,stroke:#238636,color:#111827
    classDef failure fill:#ffe8e8,stroke:#dc2626,color:#111827
    class Which,GFind,GHFound,GHTaken decision
    class GEmail,GVerify,GCreate,GHId,GHEmail,GHNoEmail,GHCreate provider
    class Common,Cookies,Redirect local
    class GHFail failure
```

**Important distinction:** Google reuses a local account when its email matches.
GitHub accounts are associated by GitHub ID; a matching email alone does not
link a GitHub identity to an existing account.

## Code landmarks

### 1. The browser starts OAuth

Both login and registration screens navigate to the auth service; the browser
does not send the provider credentials to the React app.

```jsx
window.location.href = `${AUTH_API_BASE_URL}/auth/google`;
window.location.href = `${AUTH_API_BASE_URL}/auth/github`;
```

Source: [LoginForm.jsx](../../front-end/fornt-tranc/src/features/auth/components/LoginForm.jsx)

### 2. Routes hand off to Passport

The start routes choose scopes and redirect through Passport. The callback
routes invoke the provider strategy, then the shared callback issues app
tokens.

```js
authRoutes.get(
  '/google',
  passport.authenticate('google', {
    scope: ['openid', 'profile', 'email'],
    session: false
  })
);

authRoutes.get(
  '/google/callback',
  passport.authenticate('google', {
    session: false,
    failureRedirect: new URL(
      '/login',
      process.env.FRONTEND_URL || 'http://localhost:8080'
    ).toString()
  }),
  googleCallback
);
```

GitHub uses `scope: ['user:email']` and `state: true` in its strategy. Its
callback also handles provider errors and redirects to
`/login?oauth=github_failed`.

Source: [auth.routes.js](./auth-src/routes/auth.routes.js)

### 3. Passport maps the provider identity to a local user

Google checks the provider email and either verifies the matching local account
or creates one. GitHub first checks the immutable GitHub ID, then creates a
local account if that identity is new.

Sources:
[passport.js](./auth-src/lib/passport.js),
[Google strategy](./auth-src/lib/passport.js#L71),
[GitHub strategy](./auth-src/lib/passport.js#L132)

### 4. The callback creates the app session

The provider's token is used by Passport to get the provider profile. The app
then creates its own short-lived access token and refresh token; the refresh
token is saved as a session before both tokens are put in HttpOnly cookies.

```js
const accessToken = generateAccessToken(user);   // 15 minutes
const refreshToken = generateRefreshToken(user); // 7 days

await authService.createSession(user.id, refreshToken);
res.cookie('refreshToken', refreshToken, cookieOptionsRef);
res.cookie('accessToken', accessToken, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 15 * 60 * 1000,
  path: '/'
});
res.redirect(new URL('/dashboard', frontendUrl).toString());
```

Source: [auth.controller.js](./auth-src/controllers/auth.controller.js#L249)

### 5. The frontend restores authentication after redirect

On app startup, `AuthProvider` sends the refresh cookie to `/auth/refresh`,
keeps the returned access token in React state, then requests
`/auth/users/me` to load the user profile.

Source: [useAuth.jsx](../../front-end/fornt-tranc/src/features/auth/hooks/useAuth.jsx#L12)

## Local setup

For provider setup, callback URL examples, and environment-variable guidance,
see [GitHub OAuth setup](./GITHUB_OAUTH.md). Keep provider secrets in the
ignored environment file; do not put them in frontend code. For how the
application access and refresh JWTs work after OAuth succeeds, see
[JWT authentication flow](./JWT_FLOW.md).
