# The Soul Vastra

The Soul Vastra is a React storefront backed by an Express API and SQLite.

## Requirements

- Node.js 22
- npm

## Local development

1. Install dependencies with `npm ci`.
2. Set the required server environment variables (`SESSION_SECRET`, `ADMIN_JWT_SECRET`, `CUSTOMER_JWT_SECRET`, and `OTP_PEPPER`), plus any payment or email settings you need. Use `.env.example` as a reference and replace every example value before using real services.
3. Run `npm run dev` to start the Vite client and Express server.

The client runs on port 3000 and proxies `/api` and `/uploads` requests to the server on port 3001. The server creates its SQLite database and mutable JSON data under `server/data/` as needed.

## Common commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the client and API for development |
| `npm run build` | Type-check and create the production client in `dist/` |
| `npm run preview` | Preview the production client |
| `npm start` | Start the API server |
| `npm test` | Run the API integration test suite |
| `npm run migrate` | Run the data migration utility |
| `npm run db:backup` | Create a local database backup |

The API tests use the local SQLite database and may add test records. Back up or use a disposable database before running them against important local data. The admin-login test also requires `ADMIN_TEST_PASSWORD` to match the password for the local `admin` test account.

## Repository layout

| Path | Contents |
| --- | --- |
| `src/` | Vite entry point, storefront components, page views, admin UI, data, services, types, and utilities |
| `server/` | Express API, authentication, payment/email integrations, database schema, and seed/configuration data |
| `scripts/` | Operational utilities such as database backup |
| `test/` | API integration tests |
| `public/` | Static web assets and the baseline catalog images referenced by the app |

Runtime databases, backups, and customer uploads are local/persistent data and are not intended for source control. The video and frame files at the repository root are design references, not runtime assets.

## Docker

Set `SESSION_SECRET`, `ADMIN_JWT_SECRET`, `CUSTOMER_JWT_SECRET`, and `OTP_PEPPER` in the environment (or in a local Compose `.env` file) before running `docker compose up --build`. Configure payment and email variables if those integrations are required. Compose uses named volumes for the SQLite database, uploaded images, and backups.

On a Docker host with a single persistent volume, set `STORAGE_DIR` to its mount path. SQLite, runtime uploads, and backups are written there. The bundled catalog seeds remain in the image, so the server can seed a fresh database at startup. Point the service health check at `/api/health`.

Railway plans with SMTP blocked can use `RESEND_API_KEY` and a verified sender address in `FROM_EMAIL`. The app uses Resend over HTTPS when configured.

## Vercel

Vercel builds the Vite storefront and forwards `/api` and `/uploads` to the Express service. Set `BACKEND_ORIGIN` in the Vercel environment to the service's HTTPS origin after starting the service with persistent storage. Check that the origin serves `/api/health` and `/api/products` before deploying the storefront.

Without `BACKEND_ORIGIN`, Vercel can build the storefront for review and API requests return HTTP 503. Keep production builds staged until a new build points to the verified backend.
