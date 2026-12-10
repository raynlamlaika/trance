# Authentication, user profiles, and TrustCircle flows

This guide visualizes how the React frontend and backend services work together
for account creation, public profiles, and TrustCircle creation. It describes
the current implementation and points to the main source files.

## Service boundaries

The auth service owns user accounts, authentication, sessions, and public user
profile data. TrustCircle is a separate Express service with its own Prisma
models and database. The frontend calls both services; creating a TrustCircle
does not create or modify a user account.

```mermaid
flowchart LR
    Browser["React frontend<br/>RegisterForm, PublicProfile, CreateCircle"]
    Auth["Auth service<br/>Express + Passport"]
    AuthDB[("Auth PostgreSQL<br/>Prisma users, sessions, verification")]
    Circle["TrustCircle service<br/>Express"]
    CircleDB[("TrustCircle PostgreSQL<br/>Prisma circles and members")]
    Mail["SMTP email provider"]

    Browser -->|"register, login, profiles, friends"| Auth
    Auth --> AuthDB
    Auth -->|"verification email"| Mail
    Browser -->|"create circle, read public circles"| Circle
    Circle --> CircleDB
    Circle -. "validates shared app JWT" .-> Auth

    classDef frontend fill:#eaf2ff,stroke:#2563eb,color:#111827
    classDef backend fill:#e8f7ed,stroke:#238636,color:#111827
    classDef storage fill:#fff7d6,stroke:#d69e00,color:#111827
    classDef external fill:#f2eaff,stroke:#7c3aed,color:#111827
    class Browser frontend
    class Auth,Circle backend
    class AuthDB,CircleDB storage
    class Mail external
```

## Technologies and why they are used

| Area | Technologies in this project | Purpose in these flows |
|---|---|---|
| Frontend | React 19, Vite 8, React Router 7 | Build the registration, profile, and circle-creation screens and route between them. |
| Form validation | Zod | Validate registration and TrustCircle form values in the browser before submitting. |
| UI | Tailwind CSS, shared UI components, Sonner, Lucide | Style forms/cards, show feedback, and provide icons. |
| Auth backend | Node.js, Express 5, Passport | Expose HTTP routes, validate requests, and handle password/OAuth authentication. |
| Credentials and tokens | bcrypt, `jsonwebtoken`, Passport JWT | Hash passwords and issue/verify application access and refresh tokens. |
| Data | Prisma 7 and PostgreSQL | Persist users, verification codes, sessions, TrustCircles, and members. |
| Email | Nodemailer | Send account email-verification codes through configured SMTP. |

The frontend package versions and backend dependencies are listed in
[frontend package.json](../../front-end/fornt-tranc/package.json),
[auth package.json](./auth-src/package.json), and
[TrustCircle package.json](../TrustCircl/trustcircl-src/package.json).

## 1. User registration and email verification

### Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant UI as React RegisterForm
    participant API as Auth Express API
    participant Service as Auth service
    participant DB as Auth PostgreSQL
    participant Email as SMTP email provider

    User->>UI: Enter username, email, password and confirmation
    UI->>UI: Zod checks fields, matching passwords and terms checkbox
    UI->>API: POST /auth/register
    API->>API: express-validator checks email, password, username and role
    API->>Service: register(validated body)
    Service->>DB: Check duplicate email
    Service->>Service: bcrypt hash password (cost 10)
    Service->>DB: Create user with role "user"
    Service->>Service: Generate access JWT (15m) and refresh JWT (7d)
    Service->>DB: Save hashed verification code with 10-minute expiry
    Service->>Email: Send verification code
    Service->>DB: Save refresh-token session
    API-->>UI: Set HttpOnly cookies; return user and access token
    UI->>UI: Store auth state; display verification form
    User->>UI: Submit email and code
    UI->>API: POST /auth/verify-email
    API->>Service: Hash submitted code and check stored record
    Service->>DB: Mark email verified and code used
    API-->>UI: Verification result
    UI-->>User: Navigate to /data
```

### Implementation

1. The `/register` page is implemented in
   [RegisterForm.jsx](../../front-end/fornt-tranc/src/features/auth/components/RegisterForm.jsx).
   Its Zod schema checks a username of at least 3 characters, a valid email,
   an 8-character minimum password, matching confirmation, and acceptance of
   the terms checkbox.
2. The browser sends `POST /auth/register`. The route applies
   [registerValidation](./auth-src/middleware/validate.js), which checks a
   username length of 3–20, email format, password length, and that the
   submitted role is `user`.
3. [auth.service.js](./auth-src/services/auth.service.js) checks for an
   existing email, hashes the password with bcrypt, creates the user, creates
   a six-digit verification code, stores its SHA-256 hash with a 10-minute
   expiry, and attempts to email the code.
4. The service creates application access and refresh JWTs and stores the
   refresh token in `user_sessions`. The controller sets HttpOnly cookies and
   returns the user and access token.
5. The frontend then displays the code-entry view. The verification service
   hashes the submitted code, compares it with the latest unused code, checks
   expiry, and marks the code used and the email verified.

**Current implementation notes**

- Terms acceptance is checked by the frontend form; the backend registration
  validator does not independently receive or enforce a terms-acceptance field.
- The verification screen includes a “Skip verification and go to Data”
  action, so email verification is not a required step to leave registration.
- If creating or sending the verification code fails during registration, the
  service logs the error and continues creating the account/session.
- The service sets the account role to `user`; a client-provided role does not
  grant administrative privileges.

For OAuth account creation and the detailed app-token lifecycle, see
[OAuth flow](./OAUTH_FLOW.md) and [JWT flow](./JWT_FLOW.md).

## 2. TrustCircle creation

TrustCircle creation is handled by the **TrustCircle service**, not by the
auth service. The auth JWT identifies the caller; the TrustCircle service
validates it and writes the circle and its initial creator membership.

### Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant UI as React CreateCircle
    participant Middleware as TrustCircle route middleware
    participant Controller as TrustCircle controller
    participant Service as TrustCircle service
    participant DB as TrustCircle PostgreSQL
    participant Notifications as Notification service

    User->>UI: Fill circle details and accept terms
    UI->>UI: Zod validates fields and limits
    UI->>Middleware: POST /trustcircle/create + Bearer JWT
    Middleware->>Middleware: Verify JWT; require contributor role
    Middleware->>Controller: Validate required name and description
    Controller->>Service: createTrustCircle(req.user, request body)
    Service->>Service: Validate contribution and payment period
    Service->>Service: Generate unique 8-character join code
    Service->>DB: Create circle and add creator as first member
    Service->>Notifications: Notify creator
    Controller-->>UI: 201 with circle id and join code
    UI-->>User: Show success state and copyable join code
```

### Implementation

1. `/circles/create` renders
   [CreateCircle.jsx](../../front-end/fornt-tranc/src/features/circles/components/CreateCircle.jsx)
   inside the authenticated routes in
   [App.jsx](../../front-end/fornt-tranc/src/App.jsx).
2. The form uses Zod to validate the name, contribution amount
   (100–10,000 MLC), payment period, number of rounds (2–24), maximum
   participants (2–20), custom period (1–365 days), and terms checkbox.
3. On submit, the frontend sends a Bearer access token and JSON to
   `POST /trustcircle/create` on the TrustCircle service. It sends a generated
   start date 1–30 days in the future, a fixed description, and the validated
   form values. The component currently calls the real endpoint; the local
   fake helper in the file is not used by the submit handler.
4. The route in
   [trustcircle.routes.js](../TrustCircl/trustcircl-src/routes/trustcircle.routes.js)
   applies token authentication, contributor-role authorization, and required
   name/description validation.
5. The service in
   [trustcircle.services.js](../TrustCircl/trustcircl-src/services/trustcircle.services.js)
   checks the contribution and cycle length, creates an 8-character join code,
   saves the circle and creator's membership, and retries if the join code
   collides. It then attempts to notify the creator and returns the circle ID
   and join code.
6. The form displays the returned join code and lets the creator copy it.

**Authorization requirement:** the TrustCircle route requires the JWT role
`contributor`. Newly registered accounts are created with role `user`, so a
user must have the contributor role to pass this route.

## 3. Public profile and created circles

The profile page combines public user data from the auth service with the
user's recent created circles from the TrustCircle service.

### Flow

```mermaid
sequenceDiagram
    autonumber
    actor Visitor
    participant UI as PublicProfile
    participant Auth as Auth service
    participant AuthDB as Auth PostgreSQL
    participant Circles as TrustCircle service
    participant CircleDB as TrustCircle PostgreSQL

    Visitor->>UI: Open /users/:username
    UI->>Auth: GET /auth/users/:username
    Auth->>AuthDB: Find user by username
    AuthDB-->>Auth: Public profile fields
    Auth-->>UI: username, bio, goal, avatar, member date
    UI->>Circles: GET /trustcircle/users/:userId/created-circles
    Circles->>CircleDB: Find latest five non-deleted circles by creator
    CircleDB-->>Circles: Circle summaries
    Circles-->>UI: Circle name, status, amount and rounds
    UI-->>Visitor: Render profile and recent circles
```

### Implementation

- The public route `/users/:username` is registered in
  [App.jsx](../../front-end/fornt-tranc/src/App.jsx) and rendered by
  [PublicProfilePage.jsx](../../front-end/fornt-tranc/src/pages/PublicProfilePage.jsx).
- [PublicProfile.jsx](../../front-end/fornt-tranc/src/features/auth/components/PublicProfile.jsx)
  fetches the profile from `GET /auth/users/:username`. This endpoint is public
  and returns a limited field set: ID, username, bio, next goal, avatar URL,
  and account creation date.
- Once the profile is loaded, the component requests
  `GET /trustcircle/users/:userId/created-circles`. The TrustCircle service
  returns up to five most recently created, non-deleted circles, ordered by
  descending ID.
- The profile also supports friend status and add/remove friend actions for
  signed-in users. Admins can load moderation details and freeze/unfreeze or
  delete eligible non-admin profiles. Those actions use authenticated auth
  service endpoints.
- The page uses loading/error states and aborts the circle request when the
  viewed profile changes or the component unmounts.

## Component and endpoint map

| Feature | Frontend | Backend route / owner |
|---|---|---|
| Password registration | `RegisterForm.jsx` | Auth `POST /auth/register` |
| Email verification | `RegisterForm.jsx` | Auth `POST /auth/verify-email` |
| Google/GitHub sign-in | `LoginForm.jsx` | Auth `/auth/google`, `/auth/github`, callbacks |
| Current user/session | `useAuth.jsx` | Auth `POST /auth/refresh`, `GET /auth/users/me` |
| Avatar upload/removal | `ProfileHelper.jsx` | Auth `POST/DELETE /auth/users/me/avatar` |
| Public profile | `PublicProfile.jsx` | Auth `GET /auth/users/:username` |
| Friend actions | `PublicProfile.jsx` | Auth `/auth/friends/*` |
| Friend online status | `Friends.jsx` | Auth `GET /auth/friends/list` + notification-service presence lookup |
| TrustCircle creation | `CreateCircle.jsx` | TrustCircle `POST /trustcircle/create` |
| Public created circles | `PublicProfile.jsx`, `CircleApi.jsx` | TrustCircle `GET /trustcircle/users/:userId/created-circles` |

For the complete endpoint definitions, see
[auth routes](./auth-src/routes/auth.routes.js) and
[TrustCircle routes](../TrustCircl/trustcircl-src/routes/trustcircle.routes.js).
