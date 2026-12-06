# Deployment

## Local sandbox

Use Node 24 and npm from the repository root. Run `npm ci`, then `npm run dev`. SQLite creates its file inside .data. To use a local MongoDB replica set instead, set MONGODB_URI in .env. The seed command initializes an empty database and preserves existing records on later runs. Use a fresh development database to rehearse a clean demo.

Docker Compose is an alternative for local development. `docker compose up --build` starts the app and a one-member replica set with a persistent volume. Only the loopback web port is published. This configuration uses demo accounts and sandbox payments.

## Hosted service

| Purpose | Configuration and access |
| --- | --- |
| Local judge demo | Node 24, npm and the project files. SQLite, deterministic interpretation, sandbox payments and demo roles work locally. Development generates its signing secret at startup. |
| Public web service | A single Node or Docker web service with HTTPS and WebSocket support. Set `NODE_ENV=production`, `DEMO_MODE=false` and `CLIENT_URL` to its public origin. The provider's assigned domain is sufficient. |
| Production storage | Set `MONGODB_URI` for a transaction-capable replica set, with a dedicated database user scoped to the application database. Allow connections from the web service. |
| Session signing | Set a stable random `JWT_SECRET` of at least 32 characters in the hosting secret manager. The included Render blueprint generates it. |
| App administration | Supply `ADMIN_EMAIL` and `ADMIN_PASSWORD` for the one-time bootstrap described below. Use a dedicated app password of 14–72 characters. |
| Optional live AI | Set `AI_PROVIDER=gemini` with `GEMINI_API_KEY`, or `AI_PROVIDER=openai` with `OPENAI_API_KEY`. Set `AI_MODEL` to a model ID available to that project with JSON output. Run `npm run dev` for local testing. The fresh rehearsal command explicitly selects the offline provider. |
| Optional GitHub deployment | Authorize the host to read the selected repository. Write access is needed only for collaborators pushing code. The existing CI uses isolated test data and mocked provider responses. |

Keep secret values in a private local `.env` or the host's secret manager. Share repository URLs, public app URLs, model names and redacted configuration errors for troubleshooting.

The Dockerfile builds Vite assets and serves them on the same origin as Express and Socket.IO. This preserves same-site cookies, download authorization and WebSocket connections. Render can import render.yaml. Railway and equivalent Docker hosts can run the same image. Configure a transaction-capable MongoDB replica set, a restricted database user, TLS and backups. Use a fresh production database. Set CLIENT_URL to the full public HTTPS origin, NODE_ENV=production, DEMO_MODE=false and a random JWT_SECRET of at least 32 characters. The server honors PORT. Configure the reverse proxy for WebSocket upgrades. Serve frontend, API and socket traffic on the same public origin.

For the first administrator, supply ADMIN_EMAIL and ADMIN_PASSWORD to a one-time process through your host secret manager and run `node --env-file-if-exists=.env backend/bootstrap.js`. The command requires at least 14 password characters and refuses to run once an administrator exists. Remove those bootstrap secrets afterward. New web registrations receive the customer role. An administrator can change another account's role in Team access. Create suppliers and categories before creating products.

A private local demo can use deterministic interpretation. For live interpretation configure AI_PROVIDER=openai, OPENAI_API_KEY and AI_MODEL on the server. Objective text and limited context are sent to that provider. The provider cannot call application actions. Payment processing is sandbox-only in every environment.

## Operational limits

The current deployment target is a single application process. MongoDB uses snapshot transactions, a serialized write revision and individual domain records. The repository materializes a workspace snapshot for execution and analytics. Benchmark with your actual data volume before using it for a larger catalog. Reports are stored with the database and downloads enforce ownership. Socket events are in-process. Multiple application instances would need a shared Socket.IO adapter. The Docker and hosted configurations are supplied for deployment by the project owner.

