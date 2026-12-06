# Explaining IntentFlow to a judge

Begin with a visible state change. Run Product comparison as Customer, open the cart, then reopen the workflow from history. Point to the product ID and quantity. Use the following questions to explain how that result reached the database.

## The application and its inputs

1. **What problem does this solve?** A shopper can describe a comparison and cart update in one objective. An employee can request a report without knowing where the filters and export controls live.
2. **Where does the application do something a chat answer alone cannot?** The registered `cart.add` service updates the authenticated user's cart. After the API commits, React refreshes the workspace and the customer can check out that item.
3. **Where does an objective enter?** The workspace form and global command dialog call `make` in `frontend/src/main.jsx`. It sends the objective, page, browser timezone, selection and request key to `POST /api/workflows/plan`.
4. **How is text represented internally?** `intentSchema` in `backend/engine/interpret.js` describes typed goals and constraints. A laptop request might yield goals `comparison` and `cartAdded`, category Laptops, maxPrice 60000, ram 16 and count 3.
5. **How does offline interpretation work?** `deterministic` recognizes supported commerce phrases, numbers, dates and references. It has a limited vocabulary. The same executor handles both offline and live interpretations.
6. **Where does AI fit?** `interpret` optionally requests JSON from OpenAI’s Chat Completions endpoint. The server holds the key and validates the response. The recording can run entirely offline after installation.
7. **Which model trained on the catalog?** The project does no model training. Operators select an available model for live parsing. The database supplies product specifications, payment reasons and totals at execution time.
8. **What happens to invalid model output?** Malformed envelopes, malformed JSON and unregistered goals cannot supply a valid intent. The workflow can request a revised objective. See the mocked contracts in `tests/provider.spec.js`.
9. **What happens when OpenAI is unavailable?** The adapter retries transient errors once and returns an issue. Start a deterministic rehearsal for an offline presentation. The UI identifies the provider used.
10. **How do you handle prompt injection?** Treat model output as a proposal. Zod rejects extra fields such as a permission grant. The backend chooses the available actions and checks the current user. Misinterpreting text into a permitted goal remains possible, so inspect the plan and approvals.

## Actions, search and costs

11. **What is registered?** `commerceRegistry` in `backend/actions.js` returns action descriptors with IDs, needs, effects, costs, permissions, execution and verification handlers. `register` checks descriptor requirements and duplicate IDs.
12. **Where is risk represented?** A preview marks an action requiring approval. The registry distinguishes those actions from read operations and other workspace writes. The graph inspector exposes the classification.
13. **What is a planning state?** In `leastCost` (`backend/engine/search.js`) it is a set of available fact names plus the ordered action IDs chosen so far. Concrete fact values are bound or calculated separately.
14. **How does dependency discovery work?** `plan` in `backend/engine/planner.js` starts from requested effects and repeatedly adds the inputs of actions that could produce them. It searches that relevant subset.
15. **What makes an action applicable?** All its required facts must be present and it must add an effect. A comparison needs ranked products. A cart insertion needs a selected product.
16. **When is the search breadth-first?** Equal costs cause the frontier to expand one cost layer at a time. In that case the cheapest path has the fewest modeled steps.
17. **Why use Dijkstra?** A direct operation can cost a different amount than a sequence of cheaper operations. The search expands states in increasing accumulated positive cost.
18. **What does “shortest” mean here?** Minimum configured cost within the registered actions, available facts, role and search bounds. Units encode modeled work. They are independent of wall-clock latency, clicks and model tokens.
19. **What are the limits?** The implementation caps depth at 20 actions, the default visit budget at 12,000 states and the queue at 100,000 entries. Exhaustion can leave a valid solution undiscovered.
20. **How do you demonstrate dynamic planning?** Run “Show sales performance” as Administrator, then as Employee. The first route uses a cost-2 summary action and a cost-1 final action. The employee reads records for 2, aggregates for 2, then calculates the result for 1. Tests compare totals from both routes.
21. **Are all possible alternatives displayed?** The planner tries omitting individual actions from the first candidate and retains up to three distinct permitted candidates within its budget. The Planner tab also lists actions excluded for permissions.
22. **Can one goal depend on another?** Yes. For the best-seller restock request, inventory checks consume the ranked sales result. Report generation requires the requested upstream goal facts. Templates provide objective text and the planner constructs the workflow.
23. **Which details belong to commerce?** Product rankings, order eligibility, supplier lookup, currency and report data live in `backend/actions.js`, `commerce.js`, `payments.js` and `reports.js`. The search works with facts, permissions and costs.

## Authorization, execution and reliability

24. **How do you bind identity?** Express reads the signed access cookie, resolves the active user and session, and looks up current permissions. `backend/auth.js` defines role grants and per-user denials.
25. **What protects another customer's order?** `ownOrders` and `pickOrder` restrict accessible records. An order ID in an objective grants no additional access. Staff scopes also apply.
26. **When are permissions checked?** At planning, immediately before executing registered steps, and at final verification. A changed permission can stop a workflow already in progress.
27. **Why ask for confirmation after someone requested a change?** A natural-language goal may cover several records. The preview presents the exact resources and proposed changes before committing a consequential operation.
28. **Can an approval be reused after a price changes?** `advance` recomputes a digest covering owner, workflow, action, intent, payload and proposed rows. A changed snapshot or expiry produces a new preview. `respond` checks the owner, status and confirmation token.
29. **How do ambiguous references work?** `bind` in `backend/bind.js` supplies choices, such as eligible orders. Choosing one updates the existing workflow. A cancellation still requires a separate approval.
30. **How does “compare them” work?** The binder first considers the active product selection. `onComplete` remembers product IDs in the authenticated session for follow-ups. Available ranked facts can reduce comparison to one action.
31. **Where does payment diagnosis get the reason?** `payments.explain` reads the selected transaction. The plural analysis groups stored failure reasons by method. A captured payment displays its captured status.
32. **What gets written atomically?** An action runs within `store.change`. The service effect, verified fact, event and workflow index commit together. SQLite uses a conditional revision update. MongoDB uses transactions.
33. **What if a service mutates state and verification fails?** The current transaction is abandoned. The runner records failure and the last confirmed index separately. Earlier successful checkpoints remain visible.
34. **What counts as verification?** Cart writes check the stored quantity, price updates compare approved values and refunds check a separate settlement receipt. The final pass reruns action verifiers against committed state. Read-only validations vary by action.
35. **How is a duplicate prevented?** A request key plus a request digest detects duplicate creation for a user. Step checkpoints, transactional revision checks and unique refund keys prevent repeated effects through supported retry paths.
36. **What if the process crashes?** Committed checkpoints survive a restart on durable storage. The owner can resume an eligible stored workflow. There is no independent background worker guaranteeing automatic completion.
37. **Which failures are retried?** A transient read can retry twice with backoff. The runner can then exclude the failed action and search for an alternative. An unverified consequential write needs appropriate recovery before proceeding.
38. **How can a judge see a real recovery?** Select Recovery rehearsal in demo mode. The runner actually throws one controlled transient read failure, retries from the checkpoint and records the outcome. A separate test exercises alternate-path recovery.
39. **What exactly does history show?** Persisted workflows include the objective, parsed intent, selected path, costs, step states, approval events and verification results. Visibility depends on ownership or audit permission.
40. **How does the browser update?** `backend/app.js` emits authorized Socket.IO progress notifications. `frontend/src/main.jsx` fetches current run details and refreshes workspace queries. `Run.jsx` renders typed result components and a graph from dependencies.

## Evaluation and extension

41. **Why SQLite?** A file-backed demo can run without a network or database account. `openStore` in `backend/storage.js` uses a versioned JSON snapshot in SQLite. Whole-workspace reads and writes limit throughput as records grow.
42. **How would you scale it?** The MongoDB adapter already stores separate domain records. More selective reads and aggregations, shared socket delivery and measured load testing come before adding application replicas.
43. **Can it operate an arbitrary website?** A domain must register operations and authorization rules. The library example in `tests/reliability.test.js` persists a reservation using the same executor. Other websites would need service adapters.
44. **How do you measure impact?** `tests/browser/impact.spec.js` drives two real routes, counts control activations and changed fields, verifies downloaded PDFs and compares their report rows. Seven versus four interactions describes this rehearsal. Human performance needs a separate study.
45. **What is original and what was AI-assisted?** IntentFlow's integration, domain actions, planning model, approval and verification flow and evidence views are project-specific. Codex assisted their development. The frontend, database drivers and visualization libraries are disclosed in THIRD_PARTY.md.
46. **What remains unproven?** Live model behavior, production hosting, load capacity, human usability outcomes and participant eligibility. Answer with the observed local evidence, then name the separate test or participant confirmation needed.

