# Personal OS

One web app to plan the day and track deep work, meditation, training and personal finances.

Live at [personal-os.patryknartowski.workers.dev](https://personal-os.patryknartowski.workers.dev), with a demo that needs no account.

## Stack

| Part       | Built with                                               |
| ---------- | -------------------------------------------------------- |
| `frontend` | Next.js, React, TypeScript, SCSS Modules, TanStack Query |
| `backend`  | Java 25, Spring Boot, Flyway                             |
| Database   | PostgreSQL                                               |
| Tests      | Vitest, Playwright, JUnit                                |

## Hosting

| Part     | Runs on            |
| -------- | ------------------ |
| Web app  | Cloudflare Workers |
| API      | Google Cloud Run   |
| Database | Neon               |

Every merge to `main` deploys the web app and the API.

## Run locally

With Docker, the whole app at `http://localhost:3100`:

```bash
docker compose up --build
```

Only the web app, with Node 26 and pnpm:

```bash
cd frontend
pnpm install
pnpm dev
```
