# IntentFlow — From Intent to Action

| Portal field | Entry |
| --- | --- |
| Full name | [Participant’s registered name] |
| Registration ID | [From registration confirmation] |
| Project ID | [Organizer-assigned project ID] |
| Email and mobile | [Enter privately in the portal] |
| Track | Web Development, individual entry |
| Challenge | SNH-WD-05 · WebIntentOS: Intent-Based Web Navigation |
| GitHub / source repository | [Evaluator-accessible repository URL] |
| Presentation on Drive | [Viewable Drive link to the personalized PDF] |
| Demo video | [Viewable recording up to five minutes] |
| Hosted app, if available | [Optional verified URL] |

### Problem and proposed solution

A customer knows which laptops they want to compare. An operations manager knows which payment report they need. Both usually have to learn how the site organizes records, filters and exports. IntentFlow lets each describe an outcome. The server resolves selected records and prior session context, discovers permitted actions, searches for a low-cost plan, and verifies the resulting state. The same storefront and merchant screens display the changed records.

### What the evaluator can do

- Select three actual products, compare their specifications, then add the cheapest available item to the customer’s cart.
- Select a transaction to inspect its recorded failure reason, or analyze a day’s failures and download a report.
- Combine sales rankings with low-stock checks. Review the supplier requests and approve them before records are written.
- Try a price reduction as a customer. Inspect the denial and compare the two authorized sales-analysis routes as an employee and administrator.

### Technical implementation and originality

The project-specific work includes the action contracts, facts-based planner, approval snapshots, executor, state verifiers, commerce adapter and interactive workspace. A positive-cost graph search composes actions from their declared inputs and effects. A library reservation test demonstrates a second domain using the same engine. The search is bounded. The cost represents configured service work.

React, Vite, React Flow and Recharts render the workspace. Express validates requests with Zod, enforces permissions and emits Socket.IO notifications. SQLite stores the local rehearsal. The production adapter uses MongoDB transactions. PDFKit generates downloadable reports. Authentication uses password hashes, a short-lived JWT and rotating refresh cookies.

### AI, data and scope

The recorded offline demo uses the deterministic interpreter with the real planner and database. A server-side OpenAI Chat Completions adapter accepts a configurable model and validates its JSON output. A live model has not been exercised for this package. The seed generates synthetic commerce data. Captures and refunds use the internal sandbox. Codex assisted development and documentation. See [third-party disclosures](../docs/THIRD_PARTY.md).

### Impact, feasibility and next steps

Impact analytics separates workflow requests from verified service actions. The report-route comparison measures the same task through the real browser UI. It does not measure human task time. A single Node process keeps the demo inexpensive to run locally. Larger deployments would need selective database reads, shared notifications and workload testing. Other industries would require new authorized action and presentation adapters. See [evaluation evidence](EVALUATION_REVIEW.md) and [the architecture](../docs/ARCHITECTURE.md).

Use the registration confirmation for the project ID. SNH-WD-05 identifies the challenge. Fill personal details and links before submitting. [Official form](https://snh.hiringspectov.com/submission/)
