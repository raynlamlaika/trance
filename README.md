*This project has been created as part of the 42 curriculum by mbenchah, rel-kass, rlamlaik, oben-jha.*

# MicroLend

MicroLend is a community micro-finance web application. Members put money
into a shared pool, borrow from it without interest, and save together in
**Trust Circles** (a rotating savings group, known as *Daret* in Morocco).
Every movement of money is recorded, and members are kept informed through
real-time notifications and circle chat.

## Table of Contents

1. [Description](#description)
2. [Instructions](#instructions)
3. [Team Information](#team-information)
4. [Project Management](#project-management)
5. [Technical Stack](#technical-stack)
6. [Database Schema](#database-schema)
7. [Features List](#features-list)
8. [Modules](#modules)
9. [Individual Contributions](#individual-contributions)
10. [Resources](#resources)
11. [Known Limitations](#known-limitations)
12. [License and Credits](#license-and-credits)

---

## Description

**MicroLend** gives a community the basic tools of a savings and lending
group, without a bank. Its goal is to make borrowing and saving together
transparent and fair: every rule (who may borrow, how much, when a payment is
due) is applied by the application, and every member can follow what happens
to the money.

How it works, in short:

1. A member **tops up a wallet** (demo money, in the in-app currency *MLC*).
2. By **contributing** to the shared pool, the member becomes a
   *contributor*. The pool's cash is what loans are paid from.
3. A contributor can **borrow** from the pool, interest-free, and repays in
   3, 6, or 12 monthly installments.
4. Contributors can also form **Trust Circles**: each member pays a fixed
   amount every cycle, and each cycle one member receives the whole pot.

### Key features

- Secure accounts: email and password, email verification, GitHub sign-in.
- Profiles with avatars, public profile pages, friends, and online status.
- Wallets, pool contributions, and withdrawals that wait in a queue when the
  pool is short of cash.
- Interest-free loans with eligibility rules, repayment schedules, and
  automatic overdue and default checks.
- Trust Circles with join codes, join requests, a real-time group chat, and an
  automatic payout schedule.
- Real-time notifications for money, loan, friend, and circle events.
- Role-based access (user, contributor, admin) and admin tools for users and
  the pool.
- Personal and admin dashboards with charts.

The backend is split into six services, each with its own PostgreSQL
database, behind an HTTPS gateway.

---

## Instructions

### Prerequisites

| Tool | Version | Notes |
| --- | --- | --- |
| Docker Engine or Docker Desktop | with Docker Compose v2 (`docker compose`) | Runs every part of the project. |
| Git | any recent version | To clone the repository. |
| GNU Make | optional | Shortcuts for the Compose commands. |
| Google Chrome | latest stable | Primary browser for evaluation. |
| Firefox or Safari | latest stable | Additional supported browsers. |

Ports **443** (HTTPS) and **8080** (redirects to HTTPS) must be free on the
host. Node.js and Python are not needed unless you run a service outside
Docker.

### 1. Clone the repository

```bash
git clone https://github.com/raynlamlaika/trance.git microlend
cd microlend
```

### 2. Create the `.env` files

Configuration lives in one `.env` file per service, plus a root `.env` read by
the frontend container. These files are ignored by Git. Each one has a
committed `.env.example` next to it. Create every `.env` from its example
(existing files are not overwritten):

```bash
for f in $(find . -name .env.example -not -path "*/node_modules/*"); do
  cp -n "$f" "${f%.example}"
done
```

| File | Used by |
| --- | --- |
| `.env` | `frontend` (`LAN_IP` for the HTTPS certificate) |
| `backend/auth/.env` | `auth-svc`, `auth-db` |
| `backend/pool_svc/.env` | `pool-svc`, `pool-db` |
| `backend/loan-svc/.env` | `loan-svc`, `loan-db` |
| `backend/TrustCircl/.env` | `trustcircle-svc`, `trustcircle-db` |
| `backend/TC_Scheduler/.env` | `tc-scheduler-svc`, `tc-scheduler-db` |
| `backend/notification-svc/.env` | `notif-svc`, `notif-db` |

The copied files work as they are on `https://localhost`. Before using the
app for real, edit them:

- **Shared secrets.** Replace each placeholder with a long random value (for
  example `openssl rand -hex 32`). A shared value must be identical in every
  file that uses it:
  - `JWT_SECRET`: auth, notification-svc, TrustCircl, loan-svc, TC_Scheduler,
    and `JWT_KEY` in pool_svc
  - `NOTIFICATION_PRESENCE_KEY`: auth, notification-svc
  - `INTERNAL_SERVICE_TOKEN`: auth, loan-svc
- **Database passwords.** If you change `POSTGRES_PASSWORD`, change it in the
  database URL of the same file too.
- **Other devices.** To open the app from another device, set `LAN_IP` in the
  root `.env` to this computer's LAN address, and replace `localhost` with it
  in `FRONTEND_URL`, `GITHUB_CALLBACK_URL`, and the CORS lists.
- **Provider credentials (optional)**, in `backend/auth/.env`:

| Feature | Variables |
| --- | --- |
| Email verification codes | `GMAIL_USER`, `GMAIL_APP_PASSWORD` (a Gmail app password) |
| Sign in with GitHub | `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_CALLBACK_URL` |

Without Gmail credentials, sign-up still works but no verification code is
sent (the user can skip verification).

### 3. Build and start

From the repository root, run one command:

```bash
make up-detached      # or `make up` to stay attached to the logs
# or, without Make:
docker compose up --build -d
```

`make` stops with a clear message if a `.env` file is missing. Check that
every container is running with `make ps` (or `docker compose ps`).

### 4. Open the application

Open **`https://localhost`** (or `https://<LAN_IP>` from another device). Type
the address with `https://`: without it the browser tries port 80, which the
project does not use. `http://localhost:8080` redirects to the HTTPS address.

The frontend container creates its own certificate authority (CA) and HTTPS
certificate when it starts. No volume or host folder is mounted into it, so
the CA exists only inside the container. To remove the browser's security
warning, copy the CA out of the container and add it to the trusted
certificates of each device that will use the application:

```bash
docker cp frontend:/mkcert-ca/rootCA.pem ./rootCA.pem
```

When the frontend container is removed and recreated (for example after
`docker compose down` or a rebuild), it generates a new CA. Copy and trust the
new `rootCA.pem` again.

### 5. Create an administrator (optional)

New accounts have the `user` role, and a user becomes a `contributor` after
their first contribution to the pool. To make an existing account an
administrator, change its role in the auth database, then log in again:

```bash
docker exec auth-db psql -U postgres -d auth \
  -c "UPDATE users SET role = 'admin' WHERE username = '<username>';"
```

### Useful commands

| Command | What it does |
| --- | --- |
| `make help` | List the Make targets. |
| `make config` | Check the Docker Compose configuration. |
| `make logs` / `make logs SERVICE=loan-svc` | Follow the logs of all services / one service. |
| `make down` | Stop and remove the containers. Database volumes are kept. |
| `docker compose down -v` | Stop everything **and delete the databases**. |

---

## Team Information

| 42 login | Role(s) | Responsibilities |
| --- | --- | --- |
| `rel-kass` | Product Owner, Developer | Defines the product vision with `oben-jha`, prioritizes features, keeps the backlog, and validates finished work. Builds the loan service and loan pages, the admin edit-user form and role management, and the Privacy Policy and Terms of Service pages. |
| `rlamlaik` | Project Manager, Developer | Organizes meetings and planning sessions, tracks progress and deadlines, keeps the team communicating, and handles risks and blockers. Builds authentication, profiles, friends, and admin tools. |
| `mbenchah` | Technical Lead, Developer | Defines the service architecture and technology choices, and reviews critical changes. Builds the pool, wallet, and Trust Circle scheduling. |
| `oben-jha` | Product Owner, Developer | Defines the product vision with `rel-kass`, prioritizes features, keeps the backlog, and validates finished work. Builds the notification service and notification pages, and takes part in code reviews and testing. |

All four members are developers: each one writes, tests, documents, and
reviews code for their own areas.

---

## Project Management

### How the work was organized

- **Split by service.** Each member owns one or more backend services and the
  matching frontend pages (see [Features List](#features-list)), so work could
  move in parallel with few conflicts.
- **Shared contracts first.** Services talk over HTTP. When a feature crossed
  two services (for example a loan disbursement through the pool), the owners
  agreed on the endpoint and payload before building it.
- **Branches and pull requests.** Each feature was built on its own branch and
  merged into `main` through a GitHub pull request (more than 85 merged pull
  requests).

### Team communication

- At first we met **once a week**, on Discord or in person at school,
  depending on our schedules.
- In the **last month** we met almost **every day** and worked together as a
  group on the final product.
- In those meetings we discussed changes, new ideas, and how to split and
  integrate the work between services.
- We held code review and recoding sessions on each other's parts, so every
  module was reviewed by someone other than its author.

### Tools

| Purpose | Tool |
| --- | --- |
| Source control and code review | Git, GitHub (branches, pull requests) |
| Communication | Discord, in-person meetings |
| Task tracking | Tasks were split and followed up in our meetings and on Discord; each owner tracked the work of their own service. |

---

## Technical Stack

### Overview

| Area | Technologies | Why |
| --- | --- | --- |
| Frontend | React 19, Vite 8, React Router 7, Tailwind CSS 3, shadcn/ui components (Base UI), Recharts, Zod, Sonner | React is a widely used framework with a large ecosystem; Vite gives fast builds; Tailwind and shadcn/ui give a consistent, responsive design; Zod validates forms. |
| Gateway | Nginx with HTTPS (certificates generated by mkcert) | One HTTPS entry point that serves the frontend, routes each path to its service, checks the session of every API call (`auth_request`), and blocks internal routes. |
| Auth service | Node.js 22, Express 5, Prisma 7, bcrypt, jsonwebtoken, Passport (GitHub), Multer and Sharp (avatars), Nodemailer, express-rate-limit, express-validator | Express is simple and well known; Passport handles OAuth; bcrypt hashes passwords. |
| Loan service | Node.js 22, Express 5, Prisma 7, Zod 4, Pino | Zod validates every request; Prisma transactions keep loan updates consistent. |
| Trust Circle service | Node.js 22, Express 5, Prisma 7, `ws` (WebSockets) | Real-time circle chat on the same service that owns circle membership. |
| Notification service | Node.js 22, Fastify 5, `@fastify/websocket`, Prisma 7 | Fastify handles many open WebSocket connections efficiently. |
| Pool service | Python 3.11, FastAPI, SQLAlchemy 2, Pydantic, Uvicorn | FastAPI validates input from type hints; SQLAlchemy gives explicit row locks for money operations. |
| Scheduler service | Python 3.11, FastAPI, SQLAlchemy 2, APScheduler | APScheduler runs the Trust Circle payout turns on a timer. |
| Database | PostgreSQL 16 (15 for notifications), one database per service | See below. |
| Deployment | Docker, Docker Compose, Make | The whole project starts with one command. |

### Why PostgreSQL

The application handles money, so the database must keep data correct even
when many users act at the same time. PostgreSQL provides:

- **Transactions and row locks** (`SELECT … FOR UPDATE`) so two requests can
  never spend the same balance twice.
- **Constraints** that enforce business rules in the database itself, such as
  a unique idempotency key per request, one payment per installment, and at
  most one open loan per user (a partial unique index).
- **Clear relations** between tables (users and sessions, loans and
  repayments, circles and members).

### Why microservices

Each business area (accounts, pool, loans, circles, scheduling,
notifications) is a separate service with its own database. A service never
reads another service's database; it calls the other service's HTTP API. This
let each member own and deploy their part independently.

```mermaid
flowchart LR
    Browser -- "HTTPS :443" --> Nginx["frontend<br/>(Nginx + React)"]
    Nginx -- "/auth" --> Auth[auth-svc]
    Nginx -- "/m2" --> Pool[pool-svc]
    Nginx -- "/api/v1/loans" --> Loan[loan-svc]
    Nginx -- "/trustcircle" --> TC[trustcircle-svc]
    Nginx -- "/m6" --> Sched[tc-scheduler-svc]
    Nginx -- "/m5" --> Notif[notif-svc]
    Loan --> Pool
    TC --> Sched
    Sched --> Pool
    Pool --> Auth
    Auth --> Pool & Loan & TC & Sched & Notif
    Pool & Loan & TC & Sched --> Notif
    Auth --- AuthDB[(auth-db)]
    Pool --- PoolDB[(pool-db)]
    Loan --- LoanDB[(loan-db)]
    TC --- TCDB[(trustcircle-db)]
    Sched --- SchedDB[(tc-scheduler-db)]
    Notif --- NotifDB[(notif-db)]
```

| Service | Public path | Internal port | Responsibility |
| --- | --- | --- | --- |
| `frontend` | `/` | 443, 80 | React app, HTTPS, reverse proxy |
| `auth-svc` | `/auth` | 3000 | Accounts, sessions, profiles, friends, admin actions, account deletion |
| `pool-svc` | `/m2/api/v1` | 8000 | Wallets, pool, contributions, withdrawals, pool ledger |
| `loan-svc` | `/api/v1/loans` | 8003 | Loan eligibility, applications, repayments, overdue checks |
| `trustcircle-svc` | `/trustcircle` | 8080 | Circles, membership, join requests, circle chat |
| `tc-scheduler-svc` | `/m6/api/v1` | 8001 | Circle payout schedule and turns |
| `notif-svc` | `/m5` | 3001 | Stored notifications, WebSocket delivery, online presence |

The auth API is also described in [`openapi.yaml`](openapi.yaml).

---

## Database Schema

Each service has its own PostgreSQL database. User IDs stored outside the
auth database refer to `users.id` at the application level; they are not
cross-database foreign keys. Amounts are stored as integers in **minor units**
(1 MLC = 100), except in the scheduler, which uses `NUMERIC(12,2)`.

### Auth (`auth-db`)

```mermaid
erDiagram
    users ||--o{ user_sessions : "has"
    users ||--o{ email_verification_codes : "has"
    users ||--o{ friendships : "sends (requester_id)"
    users ||--o{ friendships : "receives (addressee_id)"
    users ||--o| Prodcast : "deletion tracking"
    users {
        int id PK
        string username UK
        string email UK
        string password_hash "bcrypt"
        string role "user, contributor, admin"
        string status "active, frozen, deleted"
        string avatar_url
        string github_id UK
        boolean email_verified
        datetime created_at
        datetime deleted_at
    }
    user_sessions {
        int id PK
        int user_id FK
        string session_token UK "refresh token"
        datetime expires_at
    }
    email_verification_codes {
        int id PK
        int user_id FK
        string code_hash
        datetime expires_at
        boolean used
        int attempts "max 5"
    }
    friendships {
        int id PK
        int requester_id FK
        int addressee_id FK
        enum status "PENDING, ACCEPTED, REJECTED"
    }
    Prodcast {
        int user_id PK
        boolean pool
        boolean loan
        boolean tc_scheduler
        boolean notif
        boolean trustcircle
    }
```

`friendships` is unique per `(requester_id, addressee_id)`. A `Prodcast` row
records which services have confirmed a user's deletion.

### Pool (`pool-db`)

```mermaid
erDiagram
    wallets ||..o{ wallet_transactions : "user_id"
    wallets ||..o{ contributions : "user_id"
    wallets ||..o{ withdrawals : "user_id"
    pool ||..o{ pool_transactions : "ledger"
    pool {
        int id PK "always 1"
        bigint available_cash_minor
        bigint active_principal_minor "money lent out"
    }
    wallets {
        int user_id PK
        string username
        bigint balance_minor
        int contribution_active
        int total_withdrawal_queued
        datetime member_since
        string status "ACTIVE, FROZEN"
    }
    wallet_transactions {
        uuid id PK
        int user_id
        string type
        int amount_minor
        uuid reference_id
        string idem_key
        datetime created_at
    }
    contributions {
        uuid id PK
        int user_id
        int amount_minor
        string status
        string idem_key
        datetime created_at
        datetime withdrawn_at
    }
    withdrawals {
        uuid id PK
        int user_id
        int amount_minor
        string status "QUEUED, SETTLED, REJECTED"
        string idem_key
        datetime settled_at
    }
    pool_transactions {
        uuid id PK
        int user_id
        string username
        string type
        int amount_minor
        uuid reference_id
    }
```

Dotted lines are logical links by `user_id`, without database foreign keys.
A `notification` table stores notifications waiting to be sent.

### Loan (`loan-db`)

```mermaid
erDiagram
    loans ||--o{ loan_repayments : "has"
    loans {
        uuid id PK
        int user_id
        string username
        int amount_minor
        int installments_count "3, 6 or 12"
        int installments_paid
        int total_paid_minor
        enum status "APPROVED, REPAYING, OVERDUE, COMPLETED, REJECTED, DEFAULTED"
        string idem_key
        datetime next_due_at
        datetime overdue_since
        datetime disbursed_at
        datetime completed_at
    }
    loan_repayments {
        uuid id PK
        uuid loan_id FK
        int installment_no
        int amount_minor
        string idem_key
        datetime created_at
    }
    notification_outbox {
        int id PK
        string targeted_user_id
        string type
        string title
        text body
        string link
    }
```

A partial unique index allows at most **one open loan per user**.
`loan_repayments` is unique per `(loan_id, installment_no)` and per
`(loan_id, idem_key)`. `notification_outbox` holds notifications until the
notification service accepts them.

### Trust Circle (`trustcircle-db`)

```mermaid
erDiagram
    TrustCircle ||--o{ CircleMember : "has"
    TrustCircle ||--o{ requestJoinCircle : "receives"
    TrustCircle ||--o{ CircleMessage : "contains"
    CircleMember ||--o{ Contribution : "pays"
    TrustCircle {
        int id PK
        string name "unique per creator"
        string joinCode UK
        int creatorId
        int monthlyAmount
        int NumberOfRounds
        int maxMembers
        enum status "OPEN, STARTING, ACTIVE, CLOSED"
        int cycleTimeDays
        datetime startDate
        datetime startedAt
        datetime deletedAt
    }
    CircleMember {
        int id PK
        int circleId FK
        int userId
        string username
        int payoutPosition
        datetime joinedAt
    }
    requestJoinCircle {
        int id PK
        int circleId FK
        int userId
        enum status "PENDING, ACCEPTED, REJECTED"
        datetime requestedAt
    }
    CircleMessage {
        int id PK
        int circleId FK
        int senderId
        string senderName
        string text
        datetime createdAt
    }
    Contribution {
        int id PK
        int memberId FK
        int cycleNumber
        enum status "PAID, MISSED"
        datetime paidAt
    }
```

A user can join a circle only once (`circleId`, `userId` unique), and each
payout position belongs to one member.

### Scheduler (`tc-scheduler-db`)

```mermaid
erDiagram
    circles ||--o{ circle_members : "indexes"
    users ||--o{ circle_members : "belongs to"
    circles {
        int id PK "same id as the Trust Circle"
        string circle_name
        json member_ids "ordered payout roster"
        json member_usernames
        numeric amount_minor
        int cycle_time_days
        int rounds
        int current_round
        int current_turn
        string status "active, paused, suspended, completed"
        datetime last_turn_at
        string pause_reason
    }
    users {
        int user_id PK
        string user_name
        string status "active, deleted"
    }
    circle_members {
        int id PK
        int circle_id FK
        int user_id
    }
```

### Notification (`notif-db`)

```mermaid
erDiagram
    notifications {
        int id PK
        string user_id
        string type
        string title
        string body
        string link
        int sender_id
        string event_key
        datetime read_at "null = unread"
        datetime created_at
    }
```

The combination of `user_id` and `event_key` is unique when an event key is
present, so a retried event creates only one notification per recipient.
The notification service tracks active WebSocket connections in memory for
live delivery and online presence.

---

## Features List

| Feature | What it does | Team member(s) |
| --- | --- | --- |
| Accounts and authentication | Sign up and log in with email and password (bcrypt hashes), email verification codes (5 attempts), password change, logout, short-lived access tokens with rotating refresh sessions, login rate limiting. | `rlamlaik` |
| Sign in with GitHub | OAuth 2.0 login and sign-up with a GitHub account. | `rlamlaik` |
| Profiles | Edit profile information, upload or remove an avatar (default avatar otherwise), public profile pages, user search. | `rlamlaik` |
| Friends | Send, accept, reject, and remove friend requests, see the friends list and each friend's online status. | `rlamlaik` |
| Account deletion | Only an administrator can delete a user account; the user's data is anonymized and every service is told to clean up. | `rlamlaik`, `rel-kass`, `mbenchah` |
| Admin: users | Admins search users, edit a user's information, change a user's role, freeze or unfreeze accounts, delete accounts, and see a user's open loan. | `rlamlaik`, `rel-kass` |
| Wallet | Top up the wallet and browse its history with type filter, sorting, and pagination. | `mbenchah` |
| Pool | Contribute to the pool (the first contribution grants the contributor role) and withdraw; a withdrawal larger than the pool's cash waits in a queue. | `mbenchah` |
| Admin: pool | Admins browse the pool ledger with search and filters, and settle or reject queued withdrawals. | `mbenchah` |
| Loans | Check eligibility and the maximum amount, apply for an interest-free loan (paid out at once from the pool), choose 3, 6, or 12 installments, repay installment by installment, follow the loan status. Hourly checks mark late loans as overdue and then defaulted, and alert admins. | `rel-kass` |
| Trust Circles | Contributors create circles (2 to 20 members) with a join code, other members request to join, the creator accepts, rejects, or removes members, then starts or closes the circle. | `mbenchah` |
| Circle chat | Real-time group chat for the members of a circle, with message history. | `oben-jha` |
| Circle payout schedule | Each cycle, every member pays the circle amount and one member receives the pot, over several rounds; a failed payment pauses the circle until it is resumed. | `mbenchah` |
| Notifications | Stored notifications with real-time delivery, unread counter, mark as read or unread, mark all as read, older notifications on demand. | `oben-jha` |
| Dashboards and CSV exports | Members and admins can inspect weekly activity, follow live pool balances and export filtered transactions from wallet or pool history. | `oben-jha`, `mbenchah` |
| Browser support | The same responsive interface and workflows are available in Chrome, Firefox and Safari. | All members |
| Privacy Policy and Terms of Service | Two pages (`/privacy`, `/terms`) that explain what data is collected, how it is used and deleted, and the rules for using the wallet, pool, loans, and circles; linked from the footer of every page. | `rel-kass` |
| HTTPS gateway | Nginx serves the app over HTTPS, routes requests to the services, and checks every API call's session against the auth service. | `mbenchah` |

---

## Modules

The subject requires at least 14 points (Major = 2 points, Minor = 1 point).
We claim **22 points** across 14 modules. Eight Major modules contribute
16 points and six Minor modules contribute 6 points, including one custom module.
Only validated modules count. Bonus credit is capped at 5 points.

| # | Module | Type | Points | Why we chose it | How it is implemented | Team member(s) |
| --- | --- | --- | ---: | --- | --- | --- |
| 1 | Use a framework for both the frontend and backend | Major | 2 | Frameworks give structure and ready-made routing and validation, so we could focus on the money logic. | React 19 (`front-end/`); Express 5 (auth, loan, Trust Circle), Fastify 5 (notifications), FastAPI (pool, scheduler). | All members |
| 2 | Real-time features using WebSockets | Major | 2 | Members need to see circle messages and money events as they happen. | Notification socket at `/m5/ws` with one set of connections per user (several tabs) and a heartbeat that closes dead connections (`backend/notification-svc/src/sockets/socket.manager.js`); circle chat socket at `/trustcircle/chat/ws` that checks membership and disconnects removed members. | `mbenchah`, `oben-jha` |
| 3 | Allow users to interact with other users | Major | 2 | A savings group is social: members must find, know, and talk to each other. | Circle chat (send and receive messages, history), public profile pages (`/users/:username`), friends system (add, accept, remove, list) in `auth-svc`. | `rlamlaik`, `mbenchah` |
| 4 | Standard user management and authentication | Major | 2 | Every feature depends on trusted user accounts. | Profile editing (`PATCH /auth/users/me`), avatar upload with a default avatar (Multer and Sharp), friends with online status (presence check through the notification service), profile page. | `rlamlaik` |
| 5 | Advanced permissions system | Major | 2 | Money operations need clear rights: only contributors create or join circles, only admins moderate. | Roles `user`, `contributor`, `admin` in the access token; admin checks in every service (`requireAdmin`, `get_current_admin_user`); admin pages to view, edit, freeze, and delete users and to change a user's role; role-based menus and dashboards in the frontend. | `rlamlaik`, `rel-kass` |
| 6 | Backend as microservices | Major | 2 | Six business areas with different needs and owners. | Six services with one database each, talking only through REST APIs, behind an Nginx gateway (see [Technical Stack](#technical-stack)). | All members |
| 7 | An organization system | Major | 2 | Trust Circles are the organizations of MicroLend: groups with members and a shared goal. | Create and close circles, add users (join code and requests accepted by the creator), remove users, list circles, and act inside a circle (chat, start the payout schedule) in `trustcircle-svc`. | `mbenchah` |
| 8 | Use an ORM for the database | Minor | 1 | Safer, typed database access and schema management. | Prisma 7 (auth, loan, Trust Circle, notification), SQLAlchemy 2 (pool, scheduler). | All members |
| 9 | A complete notification system | Minor | 1 | Members must know when money moves or when something happens to them. | Notifications for wallet top-ups, contributions, settled or rejected withdrawals, loan approval, repayment, completion, overdue, and default, friend requests, circle join requests, acceptance, rejection, removal, deletion, messages, payments, payouts, and pauses. Stored first, then pushed live. | `oben-jha` |
| 10 | Custom module: Trust Circle payout scheduler | Minor | 1 | See the justification below. | A separate service (`tc-scheduler-svc`) with its own database that runs the circle turns on a timer. | `mbenchah` |
| 11 | Remote authentication with OAuth 2.0 | Minor | 1 | Members can join with an account they already have, without a new password. | GitHub sign-in and sign-up with Passport (`passport-github2`) in `auth-svc`; a GitHub account is linked to the user through `github_id`. | `rlamlaik` |
| 12 | Advanced search with filters, sorting, and pagination | Minor | 1 | Money history grows fast: members and admins must find one movement quickly. | Wallet history with type filter, sorting, and pagination; admin pool ledger with search and filters (`pool-svc` endpoints and the matching frontend pages). | `mbenchah` |
| 13 | Advanced analytics dashboard with data visualization | Major | 2 | Members can spot changes in transaction activity, and admins can see how much of the pool is available or on loan. | Weekly bar charts show transaction counts on hover. A donut chart compares available cash with active loan principal. Server-sent events update the pool summary in real time. Wallet and admin pool history support CSV exports filtered by transaction type and the last 7, 30 or 90 days. | `oben-jha`, `mbenchah` |
| 14 | Support for additional browsers | Minor | 1 | Members can use MicroLend without switching to Chrome. | Firefox and Safari use the same responsive layouts, navigation and feature set as Chrome. See [Browser compatibility](#browser-compatibility) for the checks and setup requirements. | All members |
| | **Total** | | **22** | | | |

### Browser compatibility

Use the latest stable Chrome as the reference and repeat each workflow in
Firefox and Safari with the same accounts, data and screen sizes.

- Register, sign in with a password or GitHub, edit a profile, upload an avatar and sign out.
- Add a friend, exchange messages, check presence and notifications, then reconnect.
- Top up a wallet, contribute, withdraw, apply for a loan and make a repayment.
- Create, rename, join and start a Trust Circle. Check chat and payout status.
- Check admin permissions, user management, chart tooltips, live pool totals,
  transaction filters, pagination and CSV downloads.
- Compare desktop and mobile layouts, keyboard navigation, form errors and
  the public profile, Privacy Policy and Terms pages. Check the browser console.

### Custom module: Trust Circle payout scheduler (Minor)

- **Why we chose it.** Rotating savings groups (*Daret*) are common in our
  community, but they rely on one person collecting money by hand and
  remembering whose turn it is. Automating the rotation is the core value of
  Trust Circles.
- **Technical challenges.** A turn moves money from every member to one member
  at the same time, and must never run twice: each turn is sent to the pool as
  one transfer with an idempotency key made of the circle, round, and turn, so
  a retry is never charged twice. If a member cannot pay, the circle is paused
  with the reason and every member is notified; resuming runs the missed turn.
  The schedule supports several rounds and runs on a timer (APScheduler),
  separately from user requests.
- **Value for the project.** Trust Circles become a working savings product
  instead of a group with a chat.
- **Why Minor.** It is one focused service that builds on the pool's existing
  transfer API, so its scope is smaller than a Major module.

---

## Individual Contributions

Each member owned the services below. In the last month, everyone also
worked on the whole project together, testing and improving each other's parts
for the final product.

Commit counts (`git log --all --no-merges`, all author names of each member
combined): `rlamlaik` 118, `rel-kass` 74, `mbenchah` 73, `oben-jha` 35.

### `rlamlaik`: Authentication, friends and profiles, admin tools

**What was built:** registration and login, email verification limited to five
attempts, GitHub OAuth, profile editing with avatar upload and a default
avatar, public profiles, friend requests (send, accept, reject, remove) with
online status, and admin actions to search, delete, and freeze users.

**Challenge 1: keeping users logged in without weakening security.** Access
tokens are short-lived, so users need a long-lived session that can still be
cancelled.

**How it was handled:** refresh tokens are stored in `user_sessions` with a
unique JWT ID and sent as httpOnly cookies; each refresh rotates the session,
and a password change deletes all of the user's sessions
(`backend/auth/auth-src/services/auth.service.js`).

**Challenge 2: deleting a user whose data lives in six services.** Auth cannot
delete rows in other services' databases.

**How it was handled:** auth anonymizes the user, records a deletion row with
one flag per service, and calls each service's internal delete endpoint,
marking each flag when that service confirms
(`backend/auth/auth-src/services/prodcast.service.js`,
`user-deletion.service.js`).

### `mbenchah`: Pool and wallet, Trust Circles

**What was built:** wallets, top-ups, pool contributions (the first one grants
the contributor role), withdrawals that are queued when pool cash is short and
settled by an admin, transaction history with filters, sorting, and
pagination, internal endpoints for loan disbursement and repayment, the Trust
Circle scheduler with rounds, turns, and pause and resume, and the HTTPS
gateway.

**Challenge 1: concurrent money operations on shared balances.** Two requests
at the same time could spend the same pool cash or wallet balance twice.

**How it was handled:** the pool and wallet rows are locked with
`SELECT … FOR UPDATE` before any change, duplicate idempotency keys are
refused with 409, and a withdrawal larger than the available cash is queued
instead of overdrawing the pool
(`backend/pool_svc/app/services/money.py`, `pool/operations.py`).

**Challenge 2: running a circle turn safely.** A turn moves money from every
payer to the collector and may fail or be retried.

**How it was handled:** each turn is one pool transfer with an idempotency key
built from circle, round, and turn, so a retry is never charged twice; a
failed transfer pauses the circle with the reason and notifies its members,
and resuming runs the due turn again
(`backend/TC_Scheduler/app/services/circle/operations.py`).

### `rel-kass`: Loans, admin user management, legal pages

**What was built:** loan eligibility (membership age and a maximum based on the
member's own contributions and a share of pool cash), loan applications with
automatic disbursement through the pool, repayment schedules of 3, 6, or 12
monthly installments with correct month-end due dates, hourly overdue and
default checks with admin alerts, and cleanup when a user is deleted. On the
admin side: the form to edit a user's information and the role management
(an admin changes a user's role from the admin page). Also the Privacy
Policy (`/privacy`) and Terms of Service (`/terms`) pages, linked from the
footer of every page, including for visitors who are not logged in.

**Challenge 1: the same installment paid twice.** A double click, two open
tabs, or a network retry could repay one installment twice.

**How it was handled:** every request carries an idempotency key; the pool
debit uses the fixed key `loan:<id>:installment:<n>`, so the pool refuses a
second charge, and the loan update runs in a Prisma transaction that only
accepts the installment if it is still the next unpaid one
(`backend/loan-svc/src/services/loan.service.js`, `pool.client.js`).

**Challenge 2: notifications lost or sent twice.** Loan events must reach
users even if the notification service is down.

**How it was handled:** notifications are written to an outbox table in the
same transaction as the loan change, and the sender picks rows with
`FOR UPDATE SKIP LOCKED`, so two senders never send the same row
(`backend/loan-svc/src/services/notify.client.js`).

### `oben-jha`: Notifications

**What was built:** the notification service with stored notifications,
WebSocket delivery, an unread counter, marking one or all notifications as
read or unread, loading older notifications, the internal endpoint every
service uses to notify users, the presence endpoint used for friends' online
status, and cleanup when a user is deleted.

**Challenge 1: one user with several tabs or devices.** A single connection
per user meant only one tab received live updates.

**How it was handled:** the service keeps a map from user ID to a set of open
connections and sends each notification to every open one; a heartbeat closes
connections that stop answering
(`backend/notification-svc/src/sockets/socket.manager.js`).

**Challenge 2: correct unread state when the user is offline.** Notifications
sent while a user is away must still appear with the right count.

**How it was handled:** each notification is saved in the database before it
is pushed; it is pushed only to open connections, and the bell loads the list
and unread count from the database, so nothing depends on being online
(`backend/notification-svc/src/services/notification.service.js`).

---

## Resources

### Documentation

- [React](https://react.dev/) and [React Router](https://reactrouter.com/)
- [Vite](https://vite.dev/guide/)
- [Tailwind CSS](https://tailwindcss.com/docs) and [shadcn/ui](https://ui.shadcn.com/docs)
- [Express](https://expressjs.com/) and [Fastify](https://fastify.dev/docs/latest/)
- [FastAPI](https://fastapi.tiangolo.com/) and [APScheduler](https://apscheduler.readthedocs.io/)
- [Prisma](https://www.prisma.io/docs) and [SQLAlchemy](https://docs.sqlalchemy.org/)
- [PostgreSQL](https://www.postgresql.org/docs/), especially
  [explicit locking](https://www.postgresql.org/docs/current/explicit-locking.html)
- [Docker Compose](https://docs.docker.com/compose/) and [Nginx](https://nginx.org/en/docs/)
- [mkcert](https://github.com/FiloSottile/mkcert)
- [MDN: WebSockets API](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API)
- [OAuth 2.0 (RFC 6749)](https://datatracker.ietf.org/doc/html/rfc6749) and
  [GitHub OAuth apps](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps)
- [JSON Web Tokens](https://jwt.io/introduction)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/) (password
  storage, session management)
- [Rotating savings and credit association](https://en.wikipedia.org/wiki/Rotating_savings_and_credit_association)
  (the model behind Trust Circles)

### How AI was used

AI assistants were used as a support tool. Every suggestion was reviewed,
tested, and understood by a team member before it was kept, and each member
can explain the code they submitted.

| Task | Parts of the project |
| --- | --- |
| Searching for information and documentation | All services |
| Confirming information we found elsewhere (library behaviour, security rules) | All services |
| Learning each new concept (Prisma, FastAPI, WebSockets, OAuth, microservices) and the standard, best-practice way to build it | All services |
| Helping write documentation | `README.md`, service READMEs |

---

## Known Limitations

- **Browser setup.** If Firefox shows a certificate warning after the system
  trusts the local CA, check its certificate authorities. On macOS, Safari
  uses the trust settings in Keychain Access. See [Browser compatibility](#browser-compatibility).
- **Demo money.** Wallet top-ups are free: MLC is an in-app currency for
  demonstration, not real money.
- **Certificates.** The HTTPS certificate comes from a local development CA
  that each device must trust (see [step 4](#4-open-the-application)).

---

## License and Credits

MicroLend was created by `mbenchah`, `rel-kass`, `rlamlaik`, and `oben-jha` as
the final project (ft_transcendence) of the 42 Common Core. No open-source
license has been chosen for this repository.



``Team need time to rest, to be continue``
<img width="1280" height="962" alt="image" src="https://github.com/user-attachments/assets/0973bf53-6f2d-4c29-8671-451414b2f67c" />
