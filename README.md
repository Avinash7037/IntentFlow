# IntentFlow

Turn a commerce objective into a permission-checked workflow. Compare products, investigate a failed payment, or prepare last month’s report. Inspect the plan, approve sensitive changes, and follow the audit trail through to the saved result.

![IntentFlow workspace](submission/workspace.png)

## Run locally

Install Node.js 24 and run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open [the local workspace](http://localhost:5173). The demo uses SQLite, synthetic data, and an offline interpreter. No API keys are required. Try **Compare three laptops under ₹60,000 and add the cheapest one to my cart** as a customer. Open the cart to verify the change.

## Explore the repository

| Directory | Contents |
| --- | --- |
| [frontend](frontend/) | React storefront, merchant workspace, workflow graph, and public assets |
| [backend](backend/) | Express API, authentication, commerce actions, and storage adapters |
| [backend/engine](backend/engine/) | Intent interpretation, least-cost planning, and checkpointed execution |
| [tests](tests/) | Service, provider, MongoDB, and browser tests |
| [docs](docs/) | Architecture, API contract, deployment, and verification results |
| [submission](submission/) | Judge walkthrough, presentation, and hackathon materials |

## Deploy

Run one Node.js service behind HTTPS with WebSocket support. Use a fresh MongoDB replica-set database. Set `NODE_ENV=production`, `MONGODB_URI`, `CLIENT_URL` (the public HTTPS origin), and a random `JWT_SECRET` of at least 32 characters in your host’s secret manager. Build with `npm ci && npm run build` and start with `npm start`. Create the first administrator with `npm run admin:bootstrap` using temporary bootstrap credentials.

The repository includes a Dockerfile and a Render blueprint. Payments use the internal sandbox. Gemini and OpenAI interpretation are optional. [Deployment guide](docs/deployment.md) · [Environment template](.env.example)

## Verify

Run `npm run lint`, `npm test`, `npm run test:provider`, and `npm run build`. Then run `npm run test:e2e` and `npm run test:mongo`. Browser tests require Chrome or Playwright Chromium. The MongoDB suite downloads a test binary on first use.

[Judge walkthrough](submission/DEMO_GUIDE.md) · [Requirements coverage](submission/COMPLIANCE.md) · [Test report](docs/TEST_REPORT.md)
