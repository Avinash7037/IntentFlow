# Delivery status

Gemini can now be selected as the server-side interpreter using a project-enabled model ID and a private Gemini key. The provider suite passed all nine mocked tests, including Gemini endpoint selection, schema validation and key isolation. Lint and the client build passed. Live Gemini and hosted Atlas connectivity remain unverified.

## December 5 submission rehearsal

The local build, lint, 17 Node tests, 7 mocked provider tests, 19 browser tests and the isolated MongoDB replica-set integration passed. Tested both literal screenshot objectives and multi-module commerce flows. The full commands and negative cases are in [TEST_REPORT.md](TEST_REPORT.md).

The employee sales route now stores filtered input records and calculates their aggregate. Its numbers match the faster permitted administrator path. A new safe rehearsal command uses a fresh file and never opens the configured business database. Two synthetic best sellers start with low inventory so the combined approval actually creates requests on a fresh seed. Report previews expose saved metrics, and product comparisons include RAM and battery specifications.

The browser comparison now supplies measured counts to the impact dashboard. One report download used seven interactions via Reports and four via the intent workspace. Backend work was three verified actions in each case. These are measurements for one automated task.

Prepared the required technical and submission documents, 46 viva questions, a four-minute recording script and a six-page PDF in the organizer’s sequence. Reviewed the rendered slides. The participant still needs to fill the personal and assigned ID fields, record the video, share the evaluator links and submit. The public form gives December 6 without an hour. Live AI and external deployment remain unverified. Use [SUBMISSION_CHECKLIST.md](../submission/SUBMISSION_CHECKLIST.md) for the final handoff.

## Implemented and exercised

- [x] Start a shared server and responsive client, create deterministic demo data, sign in and switch between four demo roles.
- [x] Interpret a natural-language objective into validated goals and constraints. Resolve contextual product references within the authenticated session.
- [x] Search registered state transitions for a minimum-cost permitted path. Inspect alternate paths, costs, dependencies and excluded permissions.
- [x] Persist cart, checkout, inventory, price, order, refund and supplier-request effects. Recheck effects before declaring the goal complete.
- [x] Bind approvals to fresh resource values, prevent duplicate execution, pause and resume at checkpoints, and preserve confirmed partial progress on failures.
- [x] Ask for clarification, retain user choices, retry transient reads, replan to an alternative action and record recovery.
- [x] Use the storefront and merchant interfaces with the same users, business records and execution engine.
- [x] Generate authorized PDF and CSV downloads from transactional data.
- [x] Inspect workflows using the dependency graph, action timeline, filtered history and evaluation dashboard.
- [x] Exercise the twelve mandatory demonstration scenarios through the browser.
- [x] Supply a source specification, architecture guide, API contract, sample environment, deployment configuration and judge walkthrough.

## Earlier verification record

Validated on Windows with Node 24, Chrome, SQLite and an isolated MongoDB 8.0.12 replica set. The local seed produced 112 products, 55 users, 244 orders and 326 payment records. Tests use private temporary databases.

| Check | Result |
| --- | --- |
| ESLint | Passed |
| Vite production build | Passed |
| Node service, planner and integration tests | 14 passed |
| Vitest provider contract tests with mocked HTTP | 5 passed |
| Playwright tests against the built frontend | 16 passed |
| MongoDB replica-set integration | Seed, concurrent duplicate execution, reconnection and read-back passed |
| Desktop and mobile | Desktop workspace visually inspected. Mobile navigation, command entry and viewport bounds passed in Chrome. |

The browser suite covers all twelve specification scenarios plus cross-role product creation, sandbox checkout, merchant order visibility, CSV download and business page navigation. The provider tests cover valid structured output, malformed JSON, disallowed fields, retry limits and a transient service response.

## Environment boundaries and design choices

The December 5 UI update adds a role-aware example, a searchable template library with category filters, latest-execution inspection and activity totals from accessible history. Workflow details expose verification progress, modeled cost, planning time and a keyboard-accessible action inspector. Dedicated price and discount approvals display rupees. The financial example uses all recorded failures and works with older seed data. The local hero illustration is a 104 KB JPEG.

Verification for this UI pass used an isolated in-memory database. The release build, lint and all 16 Playwright tests passed. The two added tests cover template filtering and reset, example-to-report execution, graph inspection, reopening a recorded run, and layout bounds at 1440 and 390 pixels in both themes. Browser screenshots were inspected on desktop and phone. Manual screen-reader and physical-device testing remain outside this verification.

- The local demo uses SQLite and deterministic interpretation. The optional OpenAI provider has been contract-tested with mocked responses. A live provider call requires credentials and a selected model.
- MongoDB was exercised using a temporary local replica set. Docker is unavailable on this machine. Docker Compose, Render configuration and CI files are supplied for use in their respective environments. No external deployment was performed.
- Stored financial amounts use integer paise. All payment captures and refunds use the internal sandbox.
- SQLite and MongoDB currently load a workspace snapshot for each service operation. Larger installations need volume-specific performance testing and more selective repository queries. Socket.IO notifications target one application process.
- Evaluation timings are measured locally. The initial illustrative comparison was replaced by the measured December 5 browser rehearsal. Human task-completion benchmarks have not been collected.
- Product imagery is representative category photography. Product variants are represented on individual catalog SKUs. Workflow and audit retention follow the life of the database.

## Continue development

The December 5 challenge walkthrough exercised the three literal example objectives through the built frontend. The payment investigation now verifies an individual recorded transaction, accepts a selected or explicitly named ID, and asks authorized staff to choose when several failed payments match. The customer denial test checks that payment choices are withheld. A captured transaction returns its recorded status.

Verification for this pass used isolated SQLite storage. ESLint and the production build passed. All 15 Node tests, 5 mocked provider tests and 17 Playwright tests passed. The browser runner exited successfully after its local test server was stopped during teardown. No live AI call, external deployment or hosted database connection was exercised in this pass. The deterministic interpreter covers the supported commerce vocabulary, and individual investigations can explain only the reason stored by the payment processor.

Start with README.md and DEMO_GUIDE.md. Read ARCHITECTURE.md before extending the registry or changing storage. Use docs/deployment.md for private administrator setup and deployment validation.

## December 6 repository and deployment checks

The React source is in `frontend/`, the Express service is in `backend/`, and evaluator materials are in `submission/`. Verified lint, the Vite production build, 17 Node tests, 9 mocked provider tests, 19 browser tests, and the MongoDB replica-set integration from the new layout. The integration also verified production admin bootstrap, secure login cookies, disabled demo login, and rejection of cross-origin login. Docker, external hosting, and live AI remain unverified. Deployment targets one application instance.
