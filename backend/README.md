# Personal OS Backend

Spring Boot 4 modular monolith API for Personal OS (Java 25 LTS).

## Local development

1. Start PostgreSQL 17 and Mailpit (local SMTP inbox at `http://localhost:8025`):
   ```bash
   docker compose up -d
   ```
2. Export a 32-byte Base64 encryption key for financial data (local development example from `.env.example`; never reuse it in production):
   ```bash
   export DATA_ENCRYPTION_KEY=cGVyc29uYWwtb3MtZGV2LWVuY3J5cHRpb24ta2V5LTA=
   ```
   Generate a production key with `openssl rand -base64 32` and store it in your secret manager. The backend refuses to start if `DATA_ENCRYPTION_KEY` is missing or does not decode to 32 bytes.
3. Run the API (default JSON logs; add `-Dspring-boot.run.profiles=human-logs` for plain console logs):
   ```bash
   mvn spring-boot:run
   ```
4. API runs at `http://localhost:8080/api/v1`.
   - Swagger UI: `http://localhost:8080/swagger-ui.html`
   - OpenAPI JSON: `http://localhost:8080/v3/api-docs`
   - Committed contract: `backend/openapi.json`

## Registration switch

Set `REGISTRATION_ENABLED=false` (maps to `app.security.registration-enabled`, defaults to `true`) to close public sign-ups without code changes. When disabled, `POST /api/v1/auth/register` returns `403 Forbidden` with `code: "REGISTRATION_CLOSED"` before checking the database (same response for existing and unused emails), while sign-in and password reset continue to work normally.

## Audio library (Cloudflare R2)

The focus timer audio library (`GET /api/v1/audio-tracks`) serves tracks declared in `src/main/resources/audio/tracks.json` with short-lived (6-hour) presigned GET URLs for a private Cloudflare R2 bucket.

Configure R2 exclusively via environment variables (never commit credentials):

| Variable | Description |
|---|---|
| `R2_ACCOUNT_ID` | Cloudflare account ID (`https://<R2_ACCOUNT_ID>.r2.cloudflarestorage.com`) |
| `R2_BUCKET` | Private R2 bucket name (served as subdomain `<R2_BUCKET>.<R2_ACCOUNT_ID>.r2.cloudflarestorage.com`) |
| `R2_ACCESS_KEY_ID` | R2 S3 API access key ID |
| `R2_SECRET_ACCESS_KEY` | R2 S3 API secret access key |

- Leave all four unset in local development: the backend starts normally and `GET /api/v1/audio-tracks` returns an empty list.
- Setting only a subset of the four variables fails startup with a descriptive error (without printing secret values).
- **Least privilege**: create an R2 API token with **Object Read only** permission scoped exclusively to the single audio bucket (no write, delete, or list-all-buckets permissions).

## Tests & OpenAPI export

```bash
mvn test
```

Running tests also validates Flyway migrations, security isolation, and regenerates/verifies `backend/openapi.json`.
