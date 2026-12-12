*This project has been created as part of the 42 curriculum by mbenchah, rel-kass, rlamlaik, oben-jha.*

# MicroLend

## Description

MicroLend is a community micro-finance web application. Members contribute to a
shared pool, request interest-free loans, and organize savings through Trust
Circles (Daret). The application records pool and wallet transactions, tracks
loan repayments, and sends notifications to members.

Main features:

- Account registration, login, profile pages, avatars, and account verification.
- Friends, public profiles, and online status.
- Member wallets, pool contributions, withdrawals, and transaction history.
- Interest-free loans with eligibility checks, monthly repayment schedules, and
  repayment tracking.
- Trust Circles with membership requests, scheduled turns, and group chat.
- Stored and real-time notifications.
- Admin tools for user and pool management.

The project uses separate backend services and databases. Services exchange
data through HTTP APIs; one service does not read another service's database.

## Instructions

### Requirements

- Docker Engine or Docker Desktop with Docker Compose v2.
- Git.
- A modern browser. The project is developed for current Google Chrome.
- A LAN IPv4 address when opening the application from another device.

Node.js and Python are only needed when developing a service outside Docker.

### Configure the environment

Docker Compose requires a local `.env` file for each service listed below. Do
not commit these files or put real credentials in Git.

```text
.env
backend/auth/.env
backend/notification-svc/.env
backend/TrustCircl/.env
backend/pool_svc/.env
backend/loan-svc/.env
backend/TC_Scheduler/.env
```

The repository includes `.env.example` files for the root, Auth, and Loan
services. Copy those examples to their `.env` paths, then fill in the local
values. Create the remaining service `.env` files using that service's required
settings. Before running the project, check that:

- The root `.env` sets `LAN_IP` to the computer's LAN IPv4 address and
  `PUBLIC_ORIGIN` to `https://<LAN_IP>`.
- Each database URL uses the matching database service and credentials.
- Services that verify Auth tokens use the same `JWT_SECRET` and algorithm.
- Auth and Notification use the same `NOTIFICATION_PRESENCE_KEY`.
- OAuth and email credentials are set only when those features are being used.

Some services do not yet have a checked-in `.env.example`. Add safe example
files for them before expecting a fresh clone to start without obtaining local
configuration from the team.

### Start the application

From the repository root, build and start the containers:

```bash
docker compose up --build -d
```

Open `https://<LAN_IP>` in a browser. Port 8080 redirects to HTTPS.

The frontend container creates its own certificate authority (CA) and HTTPS
certificate when it starts. No volume or host folder is mounted into it, so
the CA exists only inside the container. On first use, copy the CA out of the
container and add it to the trusted certificates on each device that will use
the application:

```bash
docker cp frontend:/mkcert-ca/rootCA.pem ./rootCA.pem
```

When the frontend container is removed and recreated (for example after
`docker compose down` or a rebuild), it generates a new CA. Copy and trust the
new `rootCA.pem` again.

Useful commands:

```bash
docker compose ps
docker compose logs -f --tail=100
docker compose logs -f loan-svc
docker compose down
```

`docker compose down` keeps database volumes. To remove the local databases as
well, use `docker compose down -v`.

### Services

| Service | Main responsibility | Database |
| --- | --- | --- |
| `auth-svc` | Accounts, authentication, profiles, friends, and admin actions | `auth-db` |
| `pool-svc` | Wallets, contributions, withdrawals, and pool ledger | `pool-db` |
| `loan-svc` | Eligibility, loan applications, disbursement, and repayment records | `loan-db` |
| `trustcircle-svc` | Trust Circle membership, lifecycle, and chat | `trustcircle-db` |
| `tc-scheduler-svc` | Trust Circle schedules and turns | `tc-scheduler-db` |
| `notif-svc` | Stored notifications and WebSocket delivery | `notif-db` |
| `frontend` | React application, HTTPS, and reverse proxy | — |

## Team Information

All four members contribute as developers. The team still needs to record who
also takes the Product Owner, Project Manager / Scrum Master, and Technical
Lead roles.

| 42 login | Assigned role(s) | Responsibilities and features |
| --- | --- | --- |
| `mbenchah` | Developer | Pool, wallet, and Trust Circle features. |
| `rel-kass` | Developer | Loan service and loan frontend. |
| `rlamlaik` | Developer | Authentication, profiles, friends, and admin tools. |
| `oben-jha` | Developer | Notification service and notifications. |

## Project Management

The team uses Git and GitHub for source control, branches, and pull requests.
Each feature is developed on its own branch and merged through a pull request.

## Team Communication

- We held regular meetings, both in person and on Discord.
- In those meetings we discussed changes, new ideas, and how to split and
  integrate the work between services.
- We held code review and recoding sessions on each other's parts, so every
  module was reviewed by someone other than its author.

## Technical Stack

| Area | Technologies | Why they are used |
| --- | --- | --- |
| Frontend | React, Vite, React Router, Tailwind CSS | Build the browser interface and organize its pages and components. |
| API gateway | Nginx | Serve the frontend over HTTPS and route browser requests to backend services. |
| Auth, Loan, Trust Circle APIs | Node.js, Express, Prisma | Implement service APIs and access their own PostgreSQL databases. |
| Notification API | Node.js, Fastify, Prisma | Store notifications and deliver them over WebSockets. |
| Pool and scheduler APIs | Python, FastAPI, SQLAlchemy, APScheduler | Handle pool operations and scheduled Trust Circle turns. |
| Databases | PostgreSQL, one database per service | Store relational service data and keep each service's data separate. |
| Runtime | Docker Compose | Build and run the frontend, backend services, and databases together. |

The services use separate databases so each service owns its data. They share
information through their APIs rather than querying another service's tables.

## Database Schema

The databases are separate. User IDs in Pool, Loan, Trust Circle, Scheduler,
and Notification records refer to Auth users at the application level; they
are not cross-database foreign keys.

| Database | Main records and key fields | Relationships |
| --- | --- | --- |
| Auth | `users` (integer ID, username, email, role, status); `user_sessions` (user ID, token, expiry); `email_verification_codes` (user ID, code hash, expiry, attempts); `friendships` (requester, addressee, status) | A user has sessions and verification codes. A friendship links two users. |
| Pool | `Pool` (available cash and active principal in minor units); `Wallet` (user ID, balance, membership date, status); `Contribution`, `Withdrawal`, `PoolTransaction`, and `WalletTransaction` (amount, status/type, idempotency key, timestamps) | Pool and wallet ledgers keep their own transaction records. User IDs refer to Auth but have no cross-database foreign key. |
| Loan | `Loan` (UUID, user ID, amount in minor units, installment count, status, idempotency key); `LoanRepayment` (loan ID, installment number, amount, idempotency key); `NotificationOutbox` | One loan can have multiple repayment rows. Outbox rows store notification work for delivery. |
| Trust Circle | `TrustCircle` (creator, schedule, status); `CircleMember` (circle, user, payout position); `requestJoinCircle`; `Contribution`; `CircleMessage` | A circle has members, join requests, and messages. A member can have contribution records. |
| Scheduler | `Circle` schedule data (member IDs, turn, round, status, dates); `CircleMember`; `User`; notification queue records | Scheduler tables hold the schedule data needed to run turns. User IDs refer to Auth. |
| Notification | `Notification` (user, type, title, body, link, read time); `WebsocketSession` (user, connection times) | Notifications and socket sessions are associated with a user ID from Auth. |

## Features and Contributors

The feature list below describes the current application and the member
responsible for each area.

| Feature | What it does | Contributor(s) |
| --- | --- | --- |
| Authentication and user management | Registers and authenticates users, verifies email, manages profiles and avatars. | `rlamlaik` |
| Friends and profiles | Shows public profile information, friend requests, and online status. | `rlamlaik` |
| Pool and wallet | Tracks wallet balances, contributions, withdrawals, and transaction history. | `mbenchah` |
| Loans | Checks eligibility, requests a loan, records disbursement and repayments, and tracks loan status. | `rel-kass` |
| Trust Circles | Creates circles, handles join requests and member turns, and stores circle messages. | `mbenchah` |
| Notifications | Stores user notifications and delivers updates through WebSockets. | `oben-jha` |
| Admin tools | Lets administrators manage users and review pool activity. | `rlamlaik` |

## Modules

The subject requires at least 14 module points. The team claims the modules
below, for a total of 17 points.

| Subject module | Type | Points | Implementation and reason | Contributor(s) |
| --- | --- | ---: | --- | --- |
| Frontend and backend frameworks | Major | 2 | React is used for the frontend; Express and FastAPI are used for backend APIs. | All members in their service areas |
| Real-time features | Major | 2 | WebSockets deliver chat and notification updates to connected users. | `mbenchah`, `oben-jha` |
| User interaction | Major | 2 | The application includes profiles, friends, and a basic chat system. | `rlamlaik`, `mbenchah` |
| Standard user management | Major | 2 | Users can register, log in, edit profiles, upload avatars, and use friend features. | `rlamlaik` |
| Advanced permissions | Major | 2 | User roles control administrative actions and views. | `rlamlaik` |
| Backend as microservices | Major | 2 | Auth, Pool, Loan, Trust Circle, Scheduler, and Notification are separate services with their own databases. | All members |
| Organization system | Major | 2 | Trust Circles act as organizations: members create and close circles, request to join, are accepted or removed by the creator, chat inside the circle, and start its payout schedule. | `mbenchah` |
| ORM | Minor | 1 | Prisma and SQLAlchemy map service data to relational database records. | All members in their service areas |
| Notification system | Minor | 1 | The app stores and delivers notifications for service events. Confirm coverage of all required create, update, and delete actions. | `oben-jha` |
| Custom module: Trust Circle payout scheduler | Minor | 1 | A rotating savings (Daret) scheduler: each turn collects a fixed amount from every member and pays it to one member, over several rounds, with pause and resume when a payment fails. It is a separate service (`tc-scheduler-svc`) with its own database and moves money through the pool. | `mbenchah` |
| **Total** | — | **17** | Seven Major modules (14 points) and three Minor modules, one of them custom (3 points). | All members |

Each module will be demonstrated during evaluation.

## Individual Contributions

Each member owns the areas below. Every section follows the same format: what
was built, the main challenges, and how they were handled in the code.

| 42 login | Features and modules contributed | Challenge and how it was handled |
| --- | --- | --- |
| `rlamlaik` | Authentication and user management, friends and profiles, admin tools (`auth-svc` and related pages). | Secure sessions with token rotation and revocation; account deletion propagated to every service. |
| `mbenchah` | Pool and wallet (`pool-svc`), Trust Circle scheduling (`tc-scheduler-svc`) and their pages. | Concurrent updates of shared balances; safe, repeatable Trust Circle turns. |
| `rel-kass` | Loans (`loan-svc` and the loan pages). | Double repayments under concurrent requests; reliable loan notifications. |
| `oben-jha` | Notifications (`notif-svc`, notification bell and page). | Delivery to several tabs per user; accurate unread state for offline users. |

### `rlamlaik` — Authentication, friends and profiles, admin tools

**What was built:** registration and login, email verification limited to five
attempts, GitHub OAuth, profile editing with avatar upload and a default
avatar, public profiles, friend requests (send, accept, reject, remove) with
online status, and admin actions to search, delete, and freeze users.

**Challenge 1 — keeping users logged in without weakening security.** Access
tokens are short-lived, so users need a long-lived session that can still be
cancelled.

**How it was handled:** refresh tokens are stored in `user_sessions` with a
unique JWT ID and sent as httpOnly cookies; each refresh rotates the session,
and a password change deletes all of the user's sessions
(`backend/auth/auth-src/services/auth.service.js`).

**Challenge 2 — deleting a user whose data lives in six services.** Auth cannot
delete rows in other services' databases.

**How it was handled:** auth anonymizes the user, records a deletion row with
one flag per service, and calls each service's internal delete endpoint,
marking each flag when that service confirms
(`backend/auth/auth-src/services/prodcast.service.js`,
`user-deletion.service.js`).

### `mbenchah` — Pool and wallet, Trust Circles

**What was built:** wallets, top-ups, pool contributions (the first one grants
the contributor role), withdrawals that are queued when pool cash is short and
settled by an admin, transaction history with filters, sorting, and
pagination, internal endpoints for loan disbursement and repayment, and the
Trust Circle scheduler with rounds, turns, and pause/resume.

**Challenge 1 — concurrent money operations on shared balances.** Two requests
at the same time could spend the same pool cash or wallet balance twice.

**How it was handled:** the pool and wallet rows are locked with
`SELECT … FOR UPDATE` before any change, duplicate idempotency keys are
refused with 409, and a withdrawal larger than the available cash is queued
instead of overdrawing the pool
(`backend/pool_svc/app/services/money.py`, `pool/operations.py`).

**Challenge 2 — running a circle turn safely.** A turn moves money from every
payer to the collector and may fail or be retried.

**How it was handled:** each turn is one pool transfer with an idempotency key
built from circle, round, and turn, so a retry is never charged twice; a
failed transfer pauses the circle with the reason and notifies its members,
and resuming runs the due turn again
(`backend/TC_Scheduler/app/services/circle/operations.py`).

### `rel-kass` — Loans

**What was built:** loan eligibility (membership age and a maximum based on the
member's own contributions and a share of pool cash), loan applications with
automatic disbursement through the pool, repayment schedules of 3, 6, or 12
monthly installments with correct month-end due dates, hourly overdue and
default checks with admin alerts, and cleanup when a user is deleted.

**Challenge 1 — the same installment paid twice.** A double click, two open
tabs, or a network retry could repay one installment twice.

**How it was handled:** every request carries an idempotency key; the pool
debit uses the fixed key `loan:<id>:installment:<n>`, so the pool refuses a
second charge, and the loan update runs in a Prisma transaction that only
accepts the installment if it is still the next unpaid one
(`backend/loan-svc/src/services/loan.service.js`, `pool.client.js`).

**Challenge 2 — notifications lost or sent twice.** Loan events must reach
users even if the notification service is down.

**How it was handled:** notifications are written to an outbox table in the
same transaction as the loan change, and the sender picks rows with
`FOR UPDATE SKIP LOCKED`, so two senders never send the same row
(`backend/loan-svc/src/services/notify.client.js`).

### `oben-jha` — Notifications

**What was built:** the notification service with stored notifications,
WebSocket delivery, an unread counter, marking one or all notifications as
read or unread, loading older notifications, the internal endpoint every
service uses to notify users, the presence endpoint used for friends' online
status, and cleanup when a user is deleted.

**Challenge 1 — one user with several tabs or devices.** A single connection
per user meant only one tab received live updates.

**How it was handled:** the service keeps a map from user ID to a set of open
connections and sends each notification to every open one; a heartbeat closes
connections that stop answering
(`backend/notification-svc/src/sockets/socket.manager.js`).

**Challenge 2 — correct unread state when the user is offline.** Notifications
sent while a user is away must still appear with the right count.

**How it was handled:** each notification is saved in the database before it
is pushed; it is pushed only to open connections, and the bell loads the list
and unread count from the database, so nothing depends on being online
(`backend/notification-svc/src/services/notification.service.js`).

## Resources and AI Use

### Technical references

- [React documentation](https://react.dev/)
- [Vite documentation](https://vite.dev/guide/)
- [Express documentation](https://expressjs.com/)
- [Fastify documentation](https://fastify.dev/docs/latest/)
- [FastAPI documentation](https://fastapi.tiangolo.com/)
- [Prisma documentation](https://www.prisma.io/docs)
- [SQLAlchemy documentation](https://docs.sqlalchemy.org/)
- [PostgreSQL documentation](https://www.postgresql.org/docs/)
- [Docker Compose documentation](https://docs.docker.com/compose/)
- [Nginx documentation](https://nginx.org/en/docs/)

### AI use

AI assistants were used to explain unfamiliar code and technologies, help
investigate errors, suggest code changes, plan checks, and draft documentation.
Team members reviewed suggestions before choosing what to use. Each member is
responsible for understanding and being able to explain the code they submit.

## Known setup notes

- The subject requires accessible Privacy Policy and Terms of Service pages.
  The current app has account, loan, and Trust Circle terms, but no standalone
  Privacy Policy page was found. Add and verify these pages before submission.
- A fresh clone needs all Compose `.env` files. The repository does not yet
  include safe example files for every service.
- OAuth and email delivery require valid provider credentials.
- The project uses HTTPS locally with a development certificate authority that
  must be trusted by the browser.
- Trust Circle schedules and loan status changes depend on the related backend
  services being available.
