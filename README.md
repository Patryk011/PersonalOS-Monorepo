# PersonalOS-Monorepo

One web app to plan the day and track deep work, meditation, training and personal finances.

| Folder         | What                                               |
| -------------- | -------------------------------------------------- |
| `NEXT`         | Web app: Next.js static export, TypeScript, SCSS    |
| `JAVA_BACKEND` | API: Spring Boot, PostgreSQL                        |

## Run the web app

Needs Node 26.15.1 (`nvm use`) and pnpm.

```bash
cd NEXT
pnpm install
pnpm dev
```

`pnpm check:all` runs every check and `pnpm test:e2e` runs the browser tests.

The app calls the API at `http://localhost:8080`; set `NEXT_PUBLIC_API_URL` to change it. After
`JAVA_BACKEND/openapi.json` changes, run `pnpm api:types` to update `schema.d.ts`.
