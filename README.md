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
| Email    | Brevo (SMTP)       |                                               |

The browser only talks to the web app address. The worker passes `/api/*` on to the API, because the
session cookies need one address.

1. **Neon:** create a project in Frankfurt and copy the direct (not pooled) connection details.
2. **Brevo:** verify a sender address and create an SMTP key.
3. **Cloud Run:** create a service from this repository with `backend/Dockerfile`, in `europe-west1`,
   with 1 CPU, 1 GiB of memory, public access, 0 minimum and 1 maximum instances. Set the variables
   below. Keep `DB_PASSWORD` and `MAIL_PASSWORD` in Secret Manager. Add a budget alert.
4. **Cloudflare:** create a Worker named `personal-os` from this repository. Root directory
   `frontend`, build command `pnpm build:cloudflare`, deploy command `npx wrangler deploy`. Then add
   the runtime variable `BACKEND_URL` with the Cloud Run address.
5. Put the Worker address in `FRONTEND_ORIGIN` on Cloud Run, then register, sign in and reset a
   password to check it all.

| Cloud Run variable                                           | Value                                       |
| ------------------------------------------------------------ | ------------------------------------------- |
| `DB_URL`                                                     | `jdbc:postgresql://HOST/DB?sslmode=require` |
| `DB_USER`, `DB_PASSWORD`                                     | from Neon                                   |
| `FRONTEND_ORIGIN`                                            | `https://personal-os.ACCOUNT.workers.dev`   |
| `COOKIE_SECURE`                                              | `true`                                      |
| `MAIL_HOST`, `MAIL_PORT`                                     | `smtp-relay.brevo.com`, `587`               |
| `MAIL_SMTP_AUTH`, `MAIL_SMTP_STARTTLS`                       | `true`                                      |
| `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM`                | from Brevo, `MAIL_FROM` is the sender       |
| `SPRINGDOC_API_DOCS_ENABLED`, `SPRINGDOC_SWAGGER_UI_ENABLED` | `false`                                     |

The API sleeps when nobody uses it: the first request then takes over 10 seconds, and reminder emails
due during that time are not sent.
