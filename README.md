# PersonalOS-Monorepo

One web app to plan the day and track deep work, meditation, training and personal finances.

| Folder     | What                                             |
| ---------- | ------------------------------------------------ |
| `frontend` | Web app: Next.js static export, TypeScript, SCSS |
| `backend`  | API: Spring Boot, PostgreSQL                     |

## Run the web app

Needs Node 26.15.1 (`nvm use`) and pnpm.

```bash
cd frontend
pnpm install
pnpm dev
```

`pnpm check:all` runs every check and `pnpm test:e2e` runs the browser tests.

The app calls the API at `http://localhost:8080`; set `NEXT_PUBLIC_API_URL` to change it. After
`backend/openapi.json` changes, run `pnpm api:types` to update `schema.d.ts`.

## Deploy for free

| Part     | Service            | Files                                         |
| -------- | ------------------ | --------------------------------------------- |
| Web app  | Cloudflare Workers | `frontend/wrangler.jsonc`, `frontend/worker`  |
| API      | Google Cloud Run   | `backend/Dockerfile`                          |
| Database | Neon (PostgreSQL)  | Flyway creates the tables when the API starts |

The browser only talks to the web app address. The worker passes `/api/*` on to the API, because the
session cookies need one address.

1. **Neon:** create a project in Frankfurt and copy the direct (not pooled) connection details.
2. **Cloud Run:** create a service from this repository with `backend/Dockerfile`, in `europe-west1`,
   with 1 CPU, 1 GiB of memory, public access, 0 minimum and 1 maximum instances. Set the variables
   below. Keep `DB_PASSWORD` in Secret Manager. Add a budget alert.
3. **Cloudflare:** create a Worker named `personal-os` from this repository. Root directory
   `frontend`, build command `pnpm build:cloudflare`, deploy command `npx wrangler deploy`. Then add
   the runtime variable `BACKEND_URL` with the Cloud Run address.
4. Put the Worker address in `FRONTEND_ORIGIN` on Cloud Run, then register and sign in to check it.

| Cloud Run variable                                           | Value                                       |
| ------------------------------------------------------------ | ------------------------------------------- |
| `DB_URL`                                                     | `jdbc:postgresql://HOST/DB?sslmode=require` |
| `DB_USER`, `DB_PASSWORD`                                     | from Neon                                   |
| `FRONTEND_ORIGIN`                                            | `https://personal-os.ACCOUNT.workers.dev`   |
| `COOKIE_SECURE`                                              | `true`                                      |
| `APP_NOTIFICATIONS_SCHEDULER_ENABLED`                        | `false` until there is a mail server        |
| `SPRINGDOC_API_DOCS_ENABLED`, `SPRINGDOC_SWAGGER_UI_ENABLED` | `false`                                     |

The API sleeps when nobody uses it: the first request then takes over 10 seconds.

### Turn on email later

`pnpm build:cloudflare` hides the password reset link and the email reminders, because they need a
mail server. To turn them on with Brevo:

1. Verify the sender in Brevo and create an SMTP key.
2. On Cloud Run set `MAIL_HOST` to `smtp-relay.brevo.com`, `MAIL_PORT` to `587`, `MAIL_SMTP_AUTH` and
   `MAIL_SMTP_STARTTLS` to `true`, and `MAIL_USERNAME`, `MAIL_PASSWORD` and `MAIL_FROM` from Brevo.
   Remove `APP_NOTIFICATIONS_SCHEDULER_ENABLED`.
3. Remove `NEXT_PUBLIC_HAS_EMAIL=false` from `build:cloudflare` in `frontend/package.json`.

Reminders are only sent while the API is awake, so they also need 1 minimum instance, which is not free.
