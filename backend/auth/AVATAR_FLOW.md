# Avatar handling

This guide describes the complete avatar flow in MayCode: browser upload,
auth backend processing, PostgreSQL metadata, static file serving, Docker
storage, and frontend rendering.

## Components

| Component | Responsibility |
|---|---|
| [ProfileHelper.jsx](../../front-end/fornt-tranc/src/features/auth/components/ProfileHelper.jsx) | Selects the file, validates it, uploads it, refreshes an expired token, and updates frontend auth state |
| [avatarUpload.js](./auth-src/middleware/avatarUpload.js) | Reads the multipart `avatar` field into memory and validates type and size |
| [avatar.controller.js](./auth-src/controllers/avatar.controller.js) | Processes the image, stores it, updates Prisma, and deletes old local files |
| [auth.routes.js](./auth-src/routes/auth.routes.js) | Defines the authenticated upload and removal endpoints |
| [index.js](./auth-src/index.js) | Serves files below `/uploads` as static content |
| [docker-compose.yml](../../docker-compose.yml) | Mounts persistent avatar storage into `auth-svc` |
| [nginx.conf](../../front-end/fornt-tranc/nginx.conf) | Proxies `/uploads/*` from the browser to `auth-svc` |

## Data split

An avatar is stored in two places:

1. **PostgreSQL:** the `users.avatar_url` column stores the public relative
   URL, such as `/uploads/avatars/42-a7d...9f.webp`.
2. **Docker named volume:** the WebP file is stored on disk inside the auth
   container.

The database does not contain image bytes. The browser receives a URL and loads
the image separately.

OAuth can also set `avatar_url` to an external profile-photo URL. It is returned
through the same user/profile responses, but this local avatar controller only
creates and deletes files matching `/uploads/avatars/<userId>-<random>.webp`.

## Upload flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant React as React profile page
    participant Nginx as Frontend Nginx
    participant Express as auth-svc
    participant Sharp as Sharp image processor
    participant Volume as auth_avatar_uploads volume
    participant DB as Auth PostgreSQL

    User->>React: Select JPG, PNG or WEBP
    React->>React: Check MIME type and 2 MB limit
    React->>Nginx: POST /auth/users/me/avatar<br/>multipart/form-data
    Nginx->>Express: Proxy /auth request
    Express->>Express: Verify JWT with authenticate
    Express->>Express: Multer stores bytes in req.file.buffer
    Express->>DB: Find authenticated user and current avatar_url
    Express->>Sharp: Rotate, resize to 256x256 cover, convert to WebP
    Sharp->>Volume: Write /usr/src/app/uploads/avatars/<id>-<random>.webp
    Express->>DB: Set users.avatar_url to /uploads/avatars/<filename>
    Express->>Volume: Delete old local avatar file
    Express-->>React: 200 with the updated public user fields
    React->>React: Merge returned user into auth state
```

### 1. Frontend validation

The profile page [ProfileHelper.jsx](../../front-end/fornt-tranc/src/features/auth/components/ProfileHelper.jsx)
creates `FormData` with one field named `avatar`. It rejects types other than
JPEG, PNG, or WebP and files larger than 2 MiB before submitting.

The request:

- uses `POST /auth/users/me/avatar`;
- sends the access JWT as `Bearer`;
- includes browser credentials;
- sends no manual `Content-Type`, allowing `fetch` to generate the multipart
  boundary; and
- refreshes the access token through `/auth/refresh` if the first request gets
  `401`.

### 2. Backend middleware

[avatarUpload.js](./auth-src/middleware/avatarUpload.js) uses Multer with
`memoryStorage()`. The image is held as `req.file.buffer`, not written directly
by Multer.

It accepts only:

- `image/jpeg`
- `image/png`
- `image/webp`

It enforces a 2 MiB limit. File-size overflow returns `413`; invalid MIME or
Multer errors return `400`.

### 3. Backend processing

The [setAvatar controller](./auth-src/controllers/avatar.controller.js):

1. rejects a request with no file buffer;
2. loads the authenticated user;
3. creates `uploads/avatars` recursively if missing;
4. generates a filename containing the numeric user ID and 16 random bytes:
   `<userId>-<32 hex characters>.webp`;
5. uses Sharp to auto-rotate, crop/resize to `256x256`, and encode WebP at
   quality 85;
6. writes the processed file;
7. updates `users.avatar_url`;
8. deletes the previous local avatar only after the database update succeeds;
9. deletes the newly written file if the database update fails.

Invalid image bytes are reported as `400`; unexpected processing or database
errors are reported as `500`.

## Removal flow

`DELETE /auth/users/me/avatar` requires authentication. The controller:

1. loads the authenticated user;
2. sets `users.avatar_url` to `null`;
3. deletes the previous local file if its URL is a valid local avatar filename.

The database update happens before file deletion. This prevents an avatar URL
from pointing to a file that no longer exists if the database update succeeds.

## Database storage

The Prisma field is:

```prisma
avatar_url String?
```

Profile, public-profile, search, friend, and moderation responses include this
field where appropriate, so the frontend can render the URL in several views.
It is not a binary column.

## Docker and volume storage

In [docker-compose.yml](../../docker-compose.yml), `auth-svc` has:

```yaml
volumes:
  - ./backend/auth/auth-src:/usr/src/app
  - /usr/src/app/node_modules
  - auth_avatar_uploads:/usr/src/app/uploads
```

The named volume is declared as:

```yaml
volumes:
  auth_avatar_uploads:
```

Inside the container:

- application working directory: `/usr/src/app`;
- source avatar directory: `/usr/src/app/uploads/avatars`;
- Express static root: `/usr/src/app/uploads`;
- public URL prefix: `/uploads/avatars/`.

The bind mount keeps source code synchronized for development. The nested named
mount on `/usr/src/app/uploads` provides persistent avatar storage and overrides
the corresponding bind-mounted directory for container writes.

The named volume survives `docker compose down` and `auth-svc` container
replacement. Remove it explicitly with:

```bash
docker compose down -v
```

This also removes unrelated Compose volumes, so do not use it merely to restart
the application.

To inspect only this avatar volume:

```bash
docker volume inspect trance_auth_avatar_uploads
docker volume ls
```

The exact volume name can differ when the Compose project directory or project
name is changed.

## HTTP and proxy path

The public request path is independent of the container filesystem:

```text
Browser
  http://localhost:8080/uploads/avatars/<filename>
       |
       v
Frontend Nginx
  location /uploads/
       |
       v
http://auth-svc:3000/uploads/avatars/<filename>
       |
       v
Express app.use('/uploads', express.static('/usr/src/app/uploads'))
       |
       v
/usr/src/app/uploads/avatars/<filename>
       |
       v
Named volume auth_avatar_uploads
```

In local Vite development,
[vite.config.js](../../front-end/fornt-tranc/vite.config.js) proxies `/uploads`
to `http://127.0.0.1:3000`. In Docker, Nginx performs the proxy because the
frontend is served on port `8080`.

React components render `avatar_url` directly in an `img` or Avatar component.
Relative URLs therefore resolve against the frontend origin:
`http://localhost:8080/uploads/avatars/...`. Nginx then forwards the request to
the auth service.

## Lifecycle summary

- **First upload:** create WebP file, update database URL, return updated user.
- **Replace upload:** create the new file, update the database, then remove the
  old local file.
- **Remove avatar:** set the database column to `null`, then remove the local
  file.
- **OAuth/external avatar:** store the external URL and render it normally.
- **Container recreation:** files remain in the named volume.
- **Named-volume deletion:** previously stored avatar URLs may remain in the
  database, but the image URLs return a not-found response until re-uploaded.
