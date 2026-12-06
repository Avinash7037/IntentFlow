# IntentFlow · SNH-WD-05

A customer and merchant share one commerce database, one authorization layer and one intent engine. A user states an objective. The interpreter produces constrained goals. A planner selects the lowest-cost authorized sequence of registered actions. The executor checks ownership, binds approvals to proposed changes, commits mutations, reads back state and records the result.

The acceptance suite covers laptop comparison and cart insertion, payment failures yesterday, calendar-month comparison, restocking, discounts, prepaid refunds, top sellers through restocking and report generation, denial of price changes for customers, order clarification, transient failure recovery, contextual follow-ups and path optimization. Both manual and intent-driven work should update the same data. Ship a responsive storefront, merchant workspace, authenticated reports, history, evaluation, setup instructions and deployment configuration. Use only sandbox payments. The full supplied requirements are in docs/brief.md.

## SNH’26 acceptance and delivery

Individual entry in Web Development. The challenge requires interpretation, executable actions, permission validation, workflow construction, execution, failure detection, recovery or clarification, and auditable history. An evaluator must be able to inspect a plan, execute it, check a persisted result, and find the same run in history. The three supplied examples use selected products, a selected payment, and the previous calendar month. See [the organizer’s challenge](https://snh.hiringspectov.com/tracks/web-dev/).

Before the December 6 submission, prioritize the engine and nine judge scenarios, then measured impact, accessibility, reproducible startup and the submission materials. Judging weights are technical implementation 25%, innovation 20%, impact 20%, UX 15%, scalability 10% and presentation 10%. Disclose AI assistance, external assets and limitations. The participant confirms individual authorship, eligibility and submission. [Official rules](https://snh.hiringspectov.com/rules/)

Release gates and participant-owned items are tracked in [the checklist](../submission/SUBMISSION_CHECKLIST.md). The local acceptance target is a single Node process, seeded SQLite, deterministic interpretation and sandbox payments. Hosted MongoDB and a live model are separate configurations.
