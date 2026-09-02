                         ┌──────────────────┐
                         │      users       │
                         ├──────────────────┤
                         │ id PK            │
                         │ email            │
                         │ password_hash    │
                         │ email_verified   │
                         │ status           │
                         │ created_at       │
                         │ updated_at       │
                         └────────┬─────────┘
                                  │
              ┌───────────────────┼───────────────────┐
              │                   │                   │
              │                   │                   │
              ▼                   ▼                   ▼
    ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
    │ oauth_accounts  │  │ refresh_tokens  │  │ user_sessions   │
    ├─────────────────┤  ├─────────────────┤  ├─────────────────┤
    │ id PK           │  │ id PK           │  │ id PK           │
    │ user_id FK      │  │ user_id FK      │  │ user_id FK      │
    │ provider        │  │ token_hash      │  │ refresh_token_id│
    │ provider_user_id│  │ expires_at      │  │ ip_address      │
    │ created_at      │  │ revoked_at      │  │ user_agent      │
    └─────────────────┘  └─────────────────┘  │ created_at      │
                                               └─────────────────┘


                         ┌──────────────────┐
                         │  email_tokens    │
                         ├──────────────────┤
                         │ id PK            │
                         │ user_id FK       │
                         │ token_hash       │
                         │ type             │
                         │ expires_at       │
                         │ used_at          │
                         └──────────────────┘





AUTH
├── POST   /auth/register
├── POST   /auth/login
├── POST   /auth/logout
├── POST   /auth/refresh
└── POST   /auth/logout-all

USER
├── GET    /users/me
├── PATCH  /users/me
└── DELETE /users/me

PASSWORD
├── POST   /auth/password/change
├── POST   /auth/password/forgot
└── POST   /auth/password/reset

EMAIL
├── POST   /auth/email/verify
└── POST   /auth/email/resend-verification

OAUTH
├── GET    /auth/google
├── GET    /auth/google/callback
├── GET    /auth/42
└── GET    /auth/42/callback

SESSIONS
├── GET    /auth/sessions
├── DELETE /auth/sessions/:sessionId
└── DELETE /auth/sessions