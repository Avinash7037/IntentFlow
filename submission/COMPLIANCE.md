# Rules and evidence matrix

Reviewed the organizer's public rules, Web Development challenge, submission form and presentation format on December 5, 2026. The technical evidence concerns this repository and isolated demonstrations. Eligibility, registration, original-work declarations and final submission require the participant’s confirmation. [Rules](https://snh.hiringspectov.com/rules/) · [Challenge](https://snh.hiringspectov.com/tracks/web-dev/) · [Submission](https://snh.hiringspectov.com/submission/) · [Deck format](https://snh.hiringspectov.com/submission/format/)

| Requirement | Implementation and files | Demonstration, test or document | Status |
| --- | --- | --- | --- |
| Problem, stakeholders, solution and features | Commerce workspace, customer storefront, merchant tools and global objective field in frontend/src/main.jsx, Workspace.jsx and Operations.jsx | Product comparison and payment investigation. SUBMISSION.md and README.md explain the users and value. | Implemented and verified |
| Interpret objectives | Deterministic parser and strict interpreter schema in backend/engine/interpret.js | Exact screenshot objectives, browser/workflows.spec.js and tests/scenarios.test.js. DEMO_GUIDE.md | Implemented and verified |
| Live AI option | OpenAI adapter with validated response and bounded retries | tests/provider.spec.js uses mocked HTTP. Model and live credentials are operator supplied. THIRD_PARTY.md | Implemented but not fully verified |
| Discover actions and construct shortest permitted workflow | registry.js, planner.js and search.js in backend/engine | Run sales as administrator and employee. Service tests compare cost, authorization and outputs. ARCHITECTURE.md | Implemented and verified |
| Validate permissions and ownership | backend/auth.js, commerce.js, engine/runner.js | Customer price denial and inaccessible order. scenarios.test.js. VIVA_GUIDE.md | Implemented and verified |
| Confirm sensitive changes | Preview handlers in backend/actions.js and digest, expiry and ownership checks in runner.js | Restocking, cancellation, rejection and changed approval tests. DEMO_GUIDE.md | Implemented and verified |
| Execute application actions and verify durable effects | actions.js, storage.js, mongo.js, payments.js and reports.js | Cart insert and sandbox checkout, PDF/CSV download, Mongo restart and read-back. TEST_REPORT.md | Implemented and verified |
| Disambiguate and resume | backend/bind.js and runner.respond | Order selection and single-payment choices. scenarios.test.js and browser workflows | Implemented and verified |
| Detect failures, recover and preserve partial progress | runner.advance, transactional repository | Controlled recovery rehearsal, failed verifier rollback and alternative library path. reliability.test.js | Implemented and verified |
| Inspect workflow and action history | Run.jsx, Operations.jsx, backend/app.js | Inspect graph and audit trail, reopen history. browser/studio.spec.js and workflows.spec.js | Implemented and verified |
| Explain technical approach and technologies | ARCHITECTURE.md, TECH stack in README.md and THIRD_PARTY.md | Seven diagrams, installed-package licensing record and VIVA_GUIDE.md | Implemented and verified |
| Demonstrate real-world use and practical impact | Impact analytics, frontend/src/report-benchmark.json, tests/browser/impact.spec.js | Two equivalent PDF runs, UI interactions and backend steps. EVALUATION_REVIEW.md | Implemented and verified |
| User research and scale validation | Local measurements and single-process storage | No observed human usability study or production load experiment. TEST_REPORT.md | Not implemented |
| Working demonstration and publication | Local startup, fresh workspace, production configurations | Local browser rehearsal. Public repository, recorded video and Drive permissions need participant action. SUBMISSION_CHECKLIST.md | Partially implemented |
| AI and third-party disclosure | THIRD_PARTY.md, dependency notices and image manifest | Versions checked against lockfile and manifests. Participant adds any independent sources or prior work. | Implemented and verified |
| Individual participation, registration, eligibility and original-work attestation | Personal fields intentionally left for the participant | Participant supplies assigned IDs, confirms disclosures and reviews the organizer's terms. SUBMISSION.md | Blocked |
| IP and fair play | Synthetic records, sandbox payments, preserved upstream notices | Repo review and allowed / denied application tests. Participant verifies rights and selects any license for original code. | Implemented but not fully verified |
| Submission and accessibility | Six-page web-track presentation, four-minute script and checklist | Participant must personalize cover, record, upload, test the links and submit. The form publishes a date without a cutoff hour. | Blocked |

The organizer’s six weights appear in EVALUATION_REVIEW.md. No judging outcome, official certification, legal determination or participant declaration has been inferred.

Production access checks also run in `tests/mongo.integration.js` against an isolated replica set. The December 6 run verified private administrator setup, rejection of demo sign-in and cross-origin login, and secure session cookies.
