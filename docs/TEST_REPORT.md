# Verification report

December 5, 2026 · Windows, Node 24.16.0, SQLite 3.53.0 and local Chrome. Browser tests start Express with the release client, deterministic interpretation and a separate in-memory database on loopback. The MongoDB test starts a temporary, single-member 8.0.12 replica set.

| Check | Command | Observed result |
| --- | --- | --- |
| Static checks | `npm run lint` | Passed |
| Release build | `npm run build` | Passed. Vite reported ignored dependency-level “use client” directives. |
| Service, HTTP integration and isolated startup tests | `npm test` | 17 passed |
| Provider boundary | `npm run test:provider` | 9 passed with mocked HTTP, including Gemini routing, key isolation and intent validation |
| Browser acceptance | `npm run test:e2e` | 19 passed |
| MongoDB integration | `npm run test:mongo` | Seed, overlapping execution of one workflow, reconnect and persisted read-back passed |
| Rehearsal startup | `npm run demo:fresh` with the built client | Server started on a free loopback port. The health endpoint reported demo mode and SQLite. An automated startup test also preserved a sentinel database file. |

### Evidence by behavior

- **Planning and state.** tests/scenarios.test.js checks route costs, excluded permissions, equal sales results across routes, contextual references and persisted business changes. tests/vertical.test.js checks that the cheapest qualifying laptop reaches the customer's actual cart.
- **Negative cases.** Tests exercise invalid intents, unreachable resources, wrong ownership, revoked permissions, changed and expired approvals, rejected cancellation, failed verification and duplicate requests. A denied discount preserves every price. Provider tests reject an attempted extra authorization field and malformed response envelopes.
- **Recovery and extensibility.** tests/reliability.test.js checks rollback, retained checkpoints, alternate read paths, authentication and a non-commerce library reservation.
- **Fresh data.** A dedicated case verifies the five-best-seller objective yields a nonempty proposal, stores qualifying supplier requests and generates a report. Tests use isolated storage.
- **Browser.** Real clicks exercise interpretation, graph inspection, recorded payment reasons, selected product IDs, report preview and download, cancellation rejection, order clarification, approvals, stock and role changes, recovery, desktop and mobile layouts. Files are under tests/browser/.
- **Impact.** A control activation or changed form field counts once. Measured from the workspace to a downloaded PDF, Reports used 7 interactions over 2 distinct pages and the intent route used 4 over 1. Both executed 3 verified actions and returned identical report rows. The recorded fixture is checked against each run. No human timing estimate follows from this result.
- **Packaging and presentation.** Checked the six-page PDF by rasterizing and visually reviewing every slide. Confirmed editable cover placeholders, offline asset references and the web-track section order. Reviewed the source tree for common credential patterns without printing values. Demo account details are intentionally local and synthetic.

### Issues found and corrected

The first measurement used an exact accessible name that did not match the select control; its corrected locator completed both routes. The expanded suite then hit the aggregate request limit by running many browser sessions from one loopback address in a minute. The API now returns a JSON rate-limit message, with a larger allowance limited to isolated in-memory test mode. Production limits remain at their configured values. A separate rehearsal exposed an empty restock proposal in the original fresh seed. Two synthetic high-selling SKUs now start below the threshold. The final suites include regressions for these user journeys.

### Verification limits

Live OpenAI responses, public hosting, Docker execution, physical devices, assistive technology and load limits were outside this run. Automated browser scenarios cover supported vocabulary and synthetic commerce records. No real payments, participant submissions, external uploads, human usability study or public security certification were performed.

## December 6 release verification

Lint and the production frontend build passed. All 17 Node tests, 9 mocked provider tests and 19 Playwright tests passed after the directory migration. The isolated MongoDB replica-set integration passed concurrent execution and persistence checks and exercised first-admin bootstrap, secure cookie issuance, production demo lockout and cross-origin rejection. The Docker image and public hosting have not been exercised.
