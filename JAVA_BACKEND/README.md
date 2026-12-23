# Personal OS Backend

Spring Boot 4 modular monolith API for Personal OS.

## Local development

1. Start PostgreSQL 17 and Mailpit (local SMTP inbox at `http://localhost:8025`):
   ```bash
   docker compose up -d
   ```
2. Run the API (default JSON logs; add `-Dspring-boot.run.profiles=human-logs` for plain console logs):
   ```bash
   mvn spring-boot:run
   ```
3. API runs at `http://localhost:8080/api/v1`.
   - Swagger UI: `http://localhost:8080/swagger-ui.html`
   - OpenAPI JSON: `http://localhost:8080/v3/api-docs`
   - Committed contract: `JAVA_BACKEND/openapi.json`

## Tests & OpenAPI export

```bash
mvn test
```

Running tests also validates Flyway migrations, security isolation, and regenerates/verifies `JAVA_BACKEND/openapi.json`.
