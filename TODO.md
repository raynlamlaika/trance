# TODO: subject requirements not met yet

Checked against `en.subject.pdf` and the code on branch `loan-svc`
(2026-12-12). Items are ordered by risk:

- 🔴 **Rejection risk**: a mandatory requirement (chapter III). If it is
  missing, the whole project can be rejected.
- 🟠 **Module risk**: a claimed module may be refused (0 points) during
  evaluation.
- 🟡 **Smaller gap**: a requirement that is partly met, or a point an
  evaluator may notice.

"Owner" is a suggestion based on who owns the area in the README.

---

## 🔴 Mandatory requirements (rejection risk)

### 1. Privacy Policy and Terms of Service pages

- [ ] Create a **Privacy Policy** page with real content for MicroLend: what
      data is stored (account, wallet, loans, circle messages), why, how long,
      how to delete the account.
- [ ] Create a **Terms of Service** page (the account, loan, and Trust Circle
      rules already shown in the forms are a good base).
- [ ] Link both pages from a place reachable on every page (for example a
      footer), including for visitors who are not logged in.

> Subject (III.2): "The project must include accessible Privacy Policy and
> Terms of Service pages with relevant content … Missing or inadequate Privacy
> Policy/Terms of Service pages will result in project rejection."

**Now:** no such pages or routes exist. Terms are only shown inside the
register, loan, and circle forms (`accountTerms.jsx`, `loanTerms.jsx`,
`circleTerms.jsx`). **Owner:** TBD (frontend).

#### Close the gaps the policy relies on

Every claim in `front-end/src/features/legal/privacyContent.js` and
`termsContent.js` must be true in the app, or an evaluator can call the pages
inadequate.

- [ ] **"Delete my account" button.** The privacy policy (section 8) says users
      can delete their account from the Profile page, but only admins can do it
      today (from PublicProfile). `DELETE /users/me` already exists
      (`backend/auth/auth-src/routes/auth.routes.js:41`): add a button with a
      confirm dialog on the Profile page that calls it and then logs out.
      **Owner:** `rlamlaik`.
- [ ] **Erase `avatar_url` and `github_id` on deletion.** The privacy policy
      (section 7) says personal data is erased, but `deleteUserById` in
      `backend/auth/auth-src/services/user-deletion.service.js` keeps both.
      Add `avatar_url: null, github_id: null` to the `users.update` data (and
      delete the uploaded avatar file), or say in the policy that they are
      kept. **Owner:** `rlamlaik`.
- [ ] **"Log out everywhere" button.** The privacy policy (section 8) mentions
      it, but nothing in the frontend calls `POST /auth/logout-all`. Add the
      button to the Profile page, or remove that line from the policy.
      **Owner:** `rlamlaik`.
- [ ] **Team contact email.** Replace `<your-team-email>` in
      `privacyContent.js` (section 10) and `termsContent.js` (section 9).
      **Owner:** team.
- [ ] **Deletion with open obligations.** The Terms (section 7) say
      "Outstanding loan and circle obligations are recorded before deletion".
      Make this true with the deletion check in "Smaller gaps" (refuse deletion
      while a loan is open or money is in the pool), or reword the sentence.
      **Owners:** `rlamlaik`, `rel-kass`.

### 2. `.env` files must be ignored by Git, with `.env.example` files

- [ ] Stop tracking the two committed `.env` files (keeps the local copies):
      `git rm --cached backend/pool_svc/.env backend/TC_Scheduler/.env`
- [ ] Add `.env.example` files with placeholder values for the services that
      have none: `backend/pool_svc`, `backend/TC_Scheduler`,
      `backend/TrustCircl`, `backend/notification-svc`.
- [ ] Remove the real credentials written in `scripts/bootstrap-env.sh`
      (Google client secret, Gmail address and app password, GitHub OAuth
      values, OAuth session secret). Read them from an ignored file instead.
- [ ] Rotate (replace) those credentials, because they are in the Git history.

> Subject (III.3): "Store credentials (API keys, environment variables, etc.)
> in a local .env file that is ignored by Git, and provide an .env.example
> file."

**Owner:** `mbenchah` (Tech Lead), with `rlamlaik` for the auth credentials.

### 3. No errors in the browser console

- [ ] `POST /auth/refresh` answers **400** when a visitor has no session, which
      shows a red error in the console on the first page load. Answer 204 (or
      skip the call when there is no session).
      `backend/auth/auth-src/controllers/auth.controller.js` (refresh handler).
- [ ] Loans, circles, and circle chat keep the access token from page load and
      never refresh it, so after 15 minutes their requests fail with 401 errors
      in the console. Retry once after `/auth/refresh` on a 401 (the pool's
      `front-end/src/lib/api.js` already does this).
      Files: `front-end/src/features/loan-svc/loan.js`,
      `front-end/src/features/circles/components/CircleApi.jsx`,
      `front-end/src/features/circles/hooks/useCircleChat.js`.
- [ ] Non-contributors who open **Circles → Requests** get a 403 error in the
      console. Hide the tab or handle the 403 quietly
      (`front-end/src/features/circles/components/CircleRequests.jsx`).
- [ ] Remove the `console.log` in
      `front-end/src/features/auth/components/RegisterForm.jsx`.
- [ ] Open every page in Chrome with DevTools and confirm the console is empty.

> Subject (III.2): "No warnings or errors about the Javascript code should
> appear in the browser console."

**Owners:** `rlamlaik` (refresh), `rel-kass` (loans), `mbenchah` (circles).

### 4. The project must start with a single command on a fresh clone

- [ ] `scripts/bootstrap-env.sh` cannot detect the LAN IP on macOS. Add a macOS
      fallback (`ipconfig getifaddr en0`) in `scripts/detect-lan-ip.sh`.
- [ ] Make the script write everything auth needs, so the README's manual
      step 3 can be removed:
  - `POOL_SVC_URL`, `LOAN_SVC_URL`, `TC_SCHEDULER_URL` in `backend/auth/.env`
  - the **same** `NOTIFICATION_PRESENCE_KEY` for auth and notifications (auth
    gets a fixed value today, notifications a generated one)
  - the **same** `INTERNAL_SERVICE_TOKEN` for auth and loans

> Subject (III.2): "Deployment must use a containerization solution … and run
> with a single command."

**Owner:** `mbenchah`.

---

## 🟠 Claimed modules that may be refused

### 5. Organization system (Major, 2 pts): no "edit"

- [ ] Add editing of a circle (at least name and settings while it is
      `OPEN`): a `PATCH /trustcircle/:id` route for the creator, plus a form in
      the frontend.

> Subject (IV.3): "Create, edit, and delete organizations."

**Now:** create, close, add, remove, and list exist; edit does not
(`backend/TrustCircl/trustcircl-src/routes/trustcircle.routes.js` has no
`PATCH`/`PUT` route). **Owner:** `mbenchah`.

### 6. Advanced permissions (Major, 2 pts): incomplete CRUD and role management

- [ ] Add an admin **edit user** action (backend route behind `requireAdmin`
      plus frontend form). Today admins can only view, freeze, and delete.
- [ ] Add **role management** for admins (change a user's role from the admin
      page), behind `requireAdmin`.
- [ ] Protect or remove `POST /auth/internal/auth/role`
      (`backend/auth/auth-src/routes/auth.routes.js:92`). It has no
      authentication, so anyone who can reach it can make themselves admin.
      Pool-svc uses it to grant the contributor role: protect it with
      `requireInternalToken` and accept only `contributor`.
- [ ] Redirect non-admins away from `/admin/users` and `/adminpool/*` in the
      frontend (`front-end/src/App.jsx`).
- [ ] Make freezing work: it answers 503 until `POOL_SVC_URL` is set (item 4).

> Subject (IV.3): "View, edit, and delete users (CRUD). Roles management …
> Different views and actions based on user role."

**Owner:** `rlamlaik`.

### 7. Standard user management (Major, 2 pts): online status

- [ ] Friends always appear offline until auth and notifications share the
      same `NOTIFICATION_PRESENCE_KEY` (item 4). Test it with two browsers.

> Subject (IV.3): "Users can add other users as friends and see their online
> status."

**Owners:** `rlamlaik`, `oben-jha`.

### 8. Notification system (Minor, 1 pt): "all" actions

- [ ] List every create, update, and delete action, and add a notification
      where one is missing. Gaps found: profile update, avatar change, password
      change, friend request rejected, friend removed.

> Subject (IV.1): "A complete notification system for all creation, update,
> and deletion actions."

**Owners:** `oben-jha` with each service owner.

### 9. Custom Minor module (Trust Circle payout scheduler)

- [ ] Prepare a demo. Turns run once a day at midnight UTC
      (`backend/TC_Scheduler/app/main.py:47`) and the shortest cycle is 1 day,
      so a turn cannot be shown live without a trigger. Decide how to
      demo it, for example an admin "run turn now" button calling the existing
      `/internal/v1/circles/{id}/run` route through a protected path, or a demo
      cycle setting.

**Owner:** `mbenchah`.

---

## 🟡 Smaller gaps

- [ ] **Clear commit messages** (III.2: "Clear commit messages describing the
      changes"). About 23 commits are named "Agent host session …" or have
      one-word messages ("wallet", "repush", "nm", "ignore"). History stays as
      it is; use clear messages from now on.
- [ ] **Clear database schema** (III.3). The notification schema defines the
      `analytics_snapshots` and `exports` tables, which are never used. Remove
      them or use them. Owner: `oben-jha`.
- [ ] **Validation on both frontend and backend** (III.3: "All forms and user
      inputs must be properly validated in both the frontend and backend").
      Check every form; for example, circle creation allows 2–20 members in the
      backend, so the form should apply the same limits.
- [ ] **Account deletion** while a user still has an open loan or money in the
      pool is accepted, which leaves a debt nobody can repay. Refuse it until
      the loan is repaid and the contribution withdrawn. Owners: `rlamlaik`,
      `rel-kass`.

---

## 📝 README.md: information only the team can give

- [ ] Task-tracking tool (Project Management → Tools).
- [ ] How often the team met.
- [ ] Each member confirms or corrects their **Individual Contributions**
      section.
- [ ] Each member adds the tasks and files where they used AI (**Resources → How
      AI was used**).
- [ ] Replace `<repository-url>` in the clone command.
- [ ] Decide whether Zary Mohamed Aymane (5 commits, July to October 2026)
      should be mentioned.
- [ ] Optional: claim **Advanced search** (Minor) and **OAuth 2.0** (Minor),
      which already work, as a safety margin (+2 points).
