# Third-party disclosures

## Authorship and data

IntentFlow-specific components include the action registry contracts, planner, commerce services, authorization checks, workflow executor, record verifiers, impact experiment and interface. OpenAI Codex assisted implementation, debugging, testing, documentation and the preparation of submission materials. The participant must review the work and disclose any prior material or additional tools used independently.

The deterministic interpreter runs locally. The optional OpenAI Chat Completions service receives objective text and limited context for structured interpretation. The model is configured by the operator. This package used mocked responses in provider tests. No trained model, external training dataset, live payment provider or real transaction dataset is bundled. Business records come from backend/seed.js. Captures, refunds and settlement receipts are local simulations.

The eight catalog images and the layered workspace illustration were generated for IntentFlow with the built-in OpenAI image tool. The introduction uses a project-specific canvas drawing. The mark is a local SVG. The evidence in the submission uses local test data. [Catalog image manifest](../frontend/public/products/SOURCES.md)

## Installed packages

Versions and license identifiers are from installed manifests resolved by package-lock.json. Development tools cover build or verification. Vite also serves the development client. The production MongoDB adapter is optional for the local demo.

| Package and source | Version | License | Use | Role |
| --- | --- | --- | --- | --- |
| [@tanstack/react-query](https://tanstack.com/query) | 5.108.4 | MIT | Server-state caching and refresh | Application runtime |
| [@xyflow/react](https://reactflow.dev) | 12.12.1 | MIT | Workflow graph | Application runtime |
| [bcryptjs](https://github.com/dcodeIO/bcrypt.js.git) | 3.0.3 | BSD-3-Clause | Password hashing | Application runtime |
| [express](https://expressjs.com/) | 5.3.0 | MIT | HTTP application and routes | Application runtime |
| [express-rate-limit](https://github.com/express-rate-limit/express-rate-limit) | 7.5.1 | MIT | Request throttling | Application runtime |
| [helmet](https://helmet.js.org/) | 8.3.0 | MIT | HTTP response headers | Application runtime |
| [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) | 9.0.3 | MIT | Session access tokens | Application runtime |
| [lucide-react](https://lucide.dev) | 0.468.0 | ISC | Interface icons | Application runtime |
| [mongoose](https://mongoosejs.com) | 8.24.12 | MIT | MongoDB repository | Hosted runtime |
| [pdfkit](http://pdfkit.org/) | 0.17.2 | MIT | PDF reports | Application runtime |
| [pino](https://getpino.io) | 9.14.0 | MIT | Server diagnostics | Application runtime |
| [react](https://react.dev/) | 19.3.1 | MIT | Component UI | Application runtime |
| [react-dom](https://react.dev/) | 19.3.1 | MIT | Browser rendering | Application runtime |
| [react-router-dom](https://github.com/remix-run/react-router) | 7.18.7 | MIT | Client routing | Application runtime |
| [recharts](https://github.com/recharts/recharts) | 2.15.4 | MIT | Sales charts | Application runtime |
| [socket.io](https://github.com/socketio/socket.io/tree/main/packages/socket.io#readme) | 4.8.4 | MIT | Authenticated progress notifications | Application runtime |
| [socket.io-client](https://github.com/socketio/socket.io/tree/main/packages/socket.io-client#readme) | 4.8.4 | MIT | Browser subscriptions | Application runtime |
| [vite](https://vite.dev) | 6.4.6 | MIT | Local frontend server and release build | Development and build |
| [zod](https://zod.dev) | 3.25.76 | MIT | Input and output validation | Application runtime |
| [@playwright/test](https://playwright.dev) | 1.65.2 | Apache-2.0 | Browser acceptance and route measurements | Development |
| [eslint](https://eslint.org) | 9.39.5 | MIT | Code checks | Development |
| [mongodb-memory-server-core](https://github.com/typegoose/mongodb-memory-server) | 11.4.0 | MIT | Isolated MongoDB replica-set testing | Development |
| [prettier](https://prettier.io) | 3.10.1 | MIT | Source formatting | Development |
| [supertest](https://github.com/ladjs/supertest.git) | 7.3.2 | MIT | HTTP integration testing | Development |
| [vitest](https://github.com/vitest-dev/vitest#readme) | 3.2.7 | MIT | Mocked provider contracts | Development |

## Platforms, artwork and licenses

The optional Google Gemini interpreter uses Google's OpenAI-compatible Chat Completions endpoint through native fetch. It sends the objective and limited application context and validates the response against the same intent schema. The operator chooses the model. Gemini contract tests use synthetic credentials and mocked responses. [Google Gemini compatibility documentation](https://ai.google.dev/gemini-api/docs/openai)

Node.js 24 provides node:sqlite, crypto and native fetch. The local database is SQLite (public domain). Node distributes its own notices. The optional MongoDB server is separately installed. The integration suite targets MongoDB Community 8.0.12 under SSPL. OpenAI service use is subject to the operator’s API terms. Docker, Render and GitHub Actions configurations are supplied for use by the participant. They are outside the default local execution path. [Node.js licenses](https://github.com/nodejs/node/blob/main/LICENSE) · [SQLite](https://www.sqlite.org/copyright.html) · [MongoDB licensing](https://www.mongodb.com/legal/licensing/server-side-public-license) · [OpenAI API](https://platform.openai.com/docs/api-reference/chat)

Installed packages retain their upstream license files. The included notice collection preserves top-level license and notice texts found in installed runtime dependency directories, including the Feather attribution inside Lucide’s license. Consult the upstream packages for bundled assets and additional terms. The participant decides the license for original project code. [Dependency notices](../frontend/public/dependency-notices.txt)
