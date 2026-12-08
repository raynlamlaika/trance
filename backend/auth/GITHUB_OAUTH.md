# GitHub OAuth Setup

1. In GitHub, open **Settings > Developer settings > OAuth Apps** and create an OAuth App.
2. For the Docker-served app, set the homepage URL to `http://localhost:8080` and the callback URL to `http://localhost:8080/auth/github/callback`.
3. Copy the Client ID and generate a Client secret. Put them and a long random `OAUTH_SESSION_SECRET` in the ignored `backend/auth/.env`; never commit that file.
4. Start the Docker app with `docker compose up --build auth-backend frontend`. Its startup script deploys the `github_id` migration and generates Prisma Client. Open `http://localhost:8080` to test.

For Vite development, the auth container is published only on `127.0.0.1:3000`, matching the `/auth` and `/uploads` proxy in `vite.config.js`. Set the OAuth callback to `http://localhost:3000/auth/github/callback` and set `FRONTEND_URL=http://localhost:5173` in the root Compose `.env`; then run `docker compose up --build auth-backend` and `npm run dev` in the frontend directory. The callback URL must exactly match `GITHUB_CALLBACK_URL`.

For deployment, use public HTTPS origins. Keep `OAUTH_SESSION_SECRET` stable across auth instances. The default Express in-memory session store is suitable for local development; use a persistent shared session store when running multiple production instances.

GitHub accounts are associated by their immutable GitHub ID. The app does not link an existing account solely because the email matches. Only a verified primary GitHub email is added, and it is left empty if another account already owns it.