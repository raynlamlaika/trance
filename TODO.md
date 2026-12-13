# TODO: what is left before the evaluation

Checked against `en.subject.pdf` (v21.2), `correction_sheet.pdf` (the
evaluation scale), and the code on branch `loan-svc` (2026-12-12, commit
`36a5ba8`).

The sections follow the order of the evaluation scale, so the team can work
through it the way the evaluator will.

- 🔴 **Blocker**: a mandatory point of the scale. If it fails, the evaluation
  stops or the project is rejected.
- 🟠 **Module risk**: a claimed module may be refused (0 points).
- 🟡 **Smaller gap**: partly met, or something an evaluator may notice.

"Owner" is a suggestion based on who owns the area in the README.

---

## Where we stand on points

We claim **17 points** (7 Major + 3 Minor), and **14 are needed**. The margin
is 3 points. Items 9 and 10 below each put a **Major (2 pts)** at risk: if both
are refused we fall to **13 points and fail**. Fix them first, and consider
claiming the backup modules in item 14.

---

## ✅ Done since the last check

- Privacy Policy (`/privacy`) and Terms of Service (`/terms`) pages with real
  content, linked from `SiteFooter` on every page, also for visitors.
- No `.env` file is tracked; every service has a `.env.example` with
  placeholder values only.
- Credentials removed from `scripts/bootstrap-env.sh`, and the Git history
  (local and `origin` branches) no longer contains them.
- The bootstrap script writes the **same** `NOTIFICATION_PRESENCE_KEY` for
  auth and notifications, and the **same** `INTERNAL_SERVICE_TOKEN` for auth
  and loans.
- HTTPS: Nginx serves on 443 and redirects HTTP to HTTPS. Internal routes are
  blocked at the gateway.
- Concurrency: pool, loans, and circles use row locks and transactions
  (`with_for_update`, `FOR UPDATE`, idempotency keys).
- Circle creation form applies the backend limits (2–20 members).

---

## 🔴 Mandatory part (General and Technical requirements)

### 1. Deployment: a fresh clone must start with one command

> Scale: "Can the entire application be deployed … using a single command? …
> The deployment should be straightforward and work without manual
> intervention."

**Decision:** `scripts/bootstrap-env.sh` is a local helper and is not pushed.
On a fresh clone, the `.env` files are created by copying each `.env.example`
(README, Instructions step 2), then `make up-detached` starts everything.

- [x] Makefile no longer runs the bootstrap; it stops with a clear message
      when a `.env` file is missing.
- [x] Root `.env.example` contains `LAN_IP=127.0.0.1`, so the copied files
      work as they are on `https://localhost` (tested on a fresh clone).
- [x] README explains how to create the `.env` files by hand and which
      secrets must match between services.
- [ ] Untrack the script folder before pushing: `git rm -r --cached scripts`
      (`scripts/` is already in `.gitignore`).
- [ ] **Email verification needs Gmail credentials.** Sign-up itself works
      without them (the account is created and the user can skip
      verification), but no code is sent. Bring a filled `backend/auth/.env`
      to the evaluation so the verification step can be shown.
- [ ] Rehearse it: clone into an **empty folder** (the scale asks for this),
      run the one command, sign up, log in.

**Owner:** `mbenchah` (Tech Lead), `rlamlaik` for the Gmail fallback.

### 2. Browser console: no errors or warnings in Chrome

> Scale: "There should be no errors or warnings visible in the browser
> console."

- [ ] `POST /auth/refresh` answers **400** when a visitor has no session, which
      shows a red error on the first page load. Answer 204, or skip the call
      when there is no session.
      `backend/auth/auth-src/controllers/auth.controller.js:131-142`.
      **Owner:** `rlamlaik`.
- [ ] Loans, circles, and circle chat keep the access token from page load and
      never refresh it, so after 15 minutes their requests fail with 401
      errors. Retry once after `/auth/refresh` on a 401 (as
      `front-end/src/lib/api.js` already does for the pool).
      Files: `front-end/src/features/loan-svc/loan.js`,
      `front-end/src/features/circles/components/CircleApi.jsx`,
      `front-end/src/features/circles/hooks/useCircleChat.js`.
      **Owners:** `rel-kass` (loans), `mbenchah` (circles).
- [ ] Non-contributors who open **Circles → Requests** get a 403 in the
      console. Hide the tab or handle the 403 quietly
      (`front-end/src/features/circles/components/CircleRequests.jsx`).
      **Owner:** `mbenchah`.
- [ ] Remove the debug logging: `console.log` in
      `RegisterForm.jsx:88`, and the `console.error` calls in
      `RegisterForm.jsx:197`, `LoginForm.jsx:136`, `ProfileHelper.jsx:101`
      (a wrong password would print a red error). Show the error in the UI
      instead. **Owner:** `rlamlaik`.
- [ ] Open every page in Chrome with DevTools (logged out, as `user`, as
      `contributor`, as `admin`) and confirm the console stays empty,
      including after 15 minutes idle.

### 3. Privacy Policy and Terms of Service: make every claim true

The pages exist. The scale rejects "inadequate" pages, so what they promise
must be true in the app.

- [ ] **Team contact email.** Replace `<your-team-email>` in
      `front-end/src/features/legal/privacyContent.js:44` and
      `termsContent.js:27`. A visible placeholder can count as a "placeholder
      page". **Owner:** team.
- [ ] **"Delete my account" button.** The policy (section 8) and the README
      Features List say users can delete their account, but only admins can.
      `DELETE /auth/users/me` exists: add a button with a confirm dialog on
      the Profile page that calls it and then logs out. **Owner:** `rlamlaik`.
- [ ] **"Log out everywhere" button.** The policy (section 8) mentions it, but
      nothing in the frontend calls `POST /auth/logout-all`. Add the button to
      the Profile page, or remove the sentence. **Owner:** `rlamlaik`.
- [ ] **Erase `avatar_url` and `github_id` on deletion.** The policy
      (section 7) says personal data is erased, but `deleteUserById`
      (`backend/auth/auth-src/services/user-deletion.service.js:64`) keeps
      both. Clear them and delete the avatar file, or say in the policy that
      they are kept. **Owner:** `rlamlaik`.
- [ ] **Deletion with open obligations.** The Terms (section 7) say
      "Outstanding loan and circle obligations are recorded before deletion",
      but deletion is accepted while a loan is open or money is in the pool.
      Refuse deletion until the loan is repaid and the contribution withdrawn,
      or reword the sentence. **Owners:** `rlamlaik`, `rel-kass`.

### 4. Form validation: frontend **and** backend

> Scale: "Test with invalid inputs (empty fields, wrong formats, SQL injection
> attempts, XSS attempts, etc.) … Both client-side and server-side validation
> must be present."

- [ ] Go through every form (register, login, profile, password, avatar,
      wallet top-up, contribute, withdraw, loan apply, repay, circle create,
      join code, chat message) and check that the frontend and the backend
      both reject: empty values, wrong formats, negative or huge amounts,
      very long strings.
- [ ] Try `<script>alert(1)</script>` and `<img src=x onerror=alert(1)>` as a
      username, bio, circle name, and chat message, and confirm nothing runs
      (React escapes text, so check there is no `dangerouslySetInnerHTML`).
- [ ] Try `' OR 1=1 --` in login and search fields (Prisma and SQLAlchemy
      parameterize queries; check that no `$queryRawUnsafe` or raw string SQL
      uses user input).
- [ ] TrustCircl and notification-svc use no validation library: check their
      hand-written checks cover every route body and parameter.

**Owners:** each service owner.

### 5. Responsiveness

- [ ] Test every page at desktop width and at phone width (Chrome DevTools,
      for example 375 px): sidebar, tables (admin pool, wallet history),
      charts, circle chat, forms. Nothing may overflow or be unusable.

**Owner:** each page owner.

### 6. Credentials: last checks

> Scale: "Any credentials, API keys, or sensitive information found in the
> repository (outside of .env) will result in immediate project failure."

- [ ] Rotate the credentials that were once committed (Google client secret,
      Gmail app password, GitHub OAuth secret), if not done yet. They were
      public before the history was cleaned.
- [ ] Make sure the repository the evaluator clones (Vogsphere) receives the
      **cleaned** history, not an older one.
- [ ] Before the final push, search the tracked files once more:
      `git grep -nIE "(secret|password|token|api_key)\s*[:=]"`.

**Owner:** `mbenchah`, with `rlamlaik` for the auth credentials.

---

## 🔴 Preliminaries (README and Git)

### 7. README: complete **and accurate**

> Scale: "Is the README complete and accurate?" and "A missing or incomplete
> README will significantly impact the evaluation."

All required sections exist. What is left:

- [ ] Remove every visible **"TODO (team)"** marker (Tools, meeting frequency,
      Individual Contributions, How AI was used) by filling in the
      information (see the list at the end of this file).
- [ ] Replace `<repository-url>` in the clone command.
- [ ] Update text that is no longer true:
  - Features List says "A user can delete their account". True only after
    the button in item 3.
- [ ] Decide whether Zary Mohamed Aymane (5 commits, July to October 2026)
      should be mentioned, since the scale checks that "Repository shows
      commits from all team members".

**Owner:** team (`rel-kass` coordinates).

### 8. Git history

- [ ] All four members have commits (`git shortlog -sne --all`). Each member
      should be ready to show their own commits during the evaluation.
- [ ] Use clear commit messages from now on. A few old ones are weak
      ("wallet", "repush", "nm", "ignore", "try https"); the history stays as
      it is.

---

## 🟠 Modules: claimed modules that may be refused

### 9. Organization system (Major, 2 pts): no "edit"

> Subject (IV.3): "Create, edit, and delete organizations."

- [ ] Add editing of a circle (at least name and settings while it is
      `OPEN`): a `PATCH /trustcircle/:id` route for the creator, with
      validation, plus a form in the frontend.

**Now:** create, close, add, remove, and list exist; there is no `PATCH`/`PUT`
route in `backend/TrustCircl/trustcircl-src/routes/trustcircle.routes.js`.
**Owner:** `mbenchah`.

### 10. Advanced permissions (Major, 2 pts): incomplete CRUD and role management

> Subject (IV.3): "View, edit, and delete users (CRUD). Roles management …
> Different views and actions based on user role."

- [ ] Add an admin **edit user** action (route behind `requireAdmin` plus a
      frontend form). Admins can only view, freeze, and delete today.
- [ ] Add **role management** for admins (change a user's role from the admin
      page), behind `requireAdmin`. Today the README tells you to make an
      admin with SQL.
- [ ] Redirect non-admins away from `/admin/users` and `/adminpool/*`
      (`front-end/src/App.jsx:70-71` only checks that the user is logged in).
- [ ] Protect `POST /auth/internal/auth/role`
      (`backend/auth/auth-src/routes/auth.routes.js:92`). Nginx blocks it from
      the browser, but any container on the network can make anyone admin.
      Add `requireInternalToken` and accept only `contributor`.
- [ ] Freezing answers 503 until `POOL_SVC_URL` is set (item 1).

**Owner:** `rlamlaik`.

### 11. Standard user management (Major, 2 pts): online status

- [ ] The presence key is now shared by the script. Test online status with
      two browsers (two friends, one logs out, the other sees it change).

**Owners:** `rlamlaik`, `oben-jha`.

### 12. Notification system (Minor, 1 pt): "all" actions

> Subject (IV.1): "A complete notification system for all creation, update,
> and deletion actions."

- [ ] Auth only sends `FRIEND_REQUEST` and `FRIEND_REQUEST_ACCEPTED`. Add
      notifications for: profile update, avatar change, password change,
      friend request rejected, friend removed. Then list every create, update,
      and delete action of each service and check none is missing.

**Owners:** `oben-jha` with each service owner.

### 13. Custom Minor module (Trust Circle payout scheduler): demo

- [ ] Turns run once a day at midnight UTC
      (`backend/TC_Scheduler/app/main.py:47`), so a turn cannot be shown live.
      Add an admin "run turn now" button that calls the existing
      `POST /{circle_id}/run` route (`app/routers/circles.py:42`) through a
      protected path, or a short demo cycle. Prepare the explanation of the
      idempotency key and the pause/resume flow.

**Owner:** `mbenchah`.

### 14. Backup points (optional, recommended)

- [ ] Claim **OAuth 2.0** (Minor, GitHub login works) and **Advanced search**
      (Minor, wallet history and admin pool have filters, sorting, and
      pagination) in the README Modules table, with justification. This
      raises the claim to 19 and covers the loss of one Major. Extra points
      also count as bonus (max 5) if the mandatory part is perfect.

---

## 🟡 Smaller gaps (code quality)

- [ ] **Clear database schema.** The notification schema defines the
      `analytics_snapshots` and `exports` tables, which are never used. Remove
      them or use them. **Owner:** `oben-jha`.
- [ ] **Avatars lost on rebuild.** `auth_avatar_uploads` is declared in
      `docker-compose.yml` but not mounted on `auth-svc`. Mount it on the
      uploads folder. **Owner:** `rlamlaik`.
- [ ] **Build output in Git.** `front-end/dist/index.html` and 21 files of
      `backend/auth/auth-src/generated/prisma/` are tracked. Untrack them if
      they are generated at build time. **Owners:** `mbenchah`, `rlamlaik`.
- [ ] **Files that should not be submitted.** `en.subject.pdf` and this
      `TODO.md` are tracked although `.gitignore` lists them;
      `correction_sheet.pdf` is untracked. Before the final push, run
      `git rm --cached en.subject.pdf TODO.md` so the evaluator does not see
      them.

---

## 📋 Evaluation day checklist (from the scale)

- [ ] **All four members present.** If one is missing, the evaluation stops.
- [ ] Each member can explain their role, their contributions, and **one
      feature they built themselves**, and can explain parts written by
      others.
- [ ] At least two members can explain the project, the stack and why, and how
      the team coordinated, in the same way.
- [ ] Each member can explain: password hashing (bcrypt, salt per password),
      the database schema of their service, and why we chose microservices,
      PostgreSQL, Prisma/SQLAlchemy, Tailwind.
- [ ] Have a filled `backend/auth/.env` ready (Gmail and GitHub credentials)
      and the CA trust steps (`docker cp frontend:/mkcert-ca/rootCA.pem`).
- [ ] Prepare a demo script per module (who shows what, with which accounts),
      including a multi-user demo with two browsers (chat, notifications,
      online status, one user's action seen by the other).
- [ ] Be ready for a **live modification** (subject chapter VIII): each member
      should be able to change a small behaviour or display in their own
      service within a few minutes.

---

## 📝 README: information only the team can give

- [ ] Task-tracking tool (Project Management → Tools).
- [ ] How often the team met.
- [ ] Each member confirms or corrects their **Individual Contributions**
      section, including one challenge and how it was solved.
- [ ] Each member adds the tasks and files where they used AI (**Resources →
      How AI was used**).
