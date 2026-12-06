# Architecture

## Components

A single Node process serves the React application, REST API and Socket.IO. Vite runs as development middleware. Production serves the compiled assets on the same origin. TanStack Query owns server data. React Router handles browser routes. Each authenticated request resolves its user and permissions against current database state.

The interpreter translates an objective into a Zod-validated set of goals and constraints. The default provider is deterministic and supports the demo vocabulary. The optional OpenAI adapter requests JSON, permits one transient retry and checks every response with the same schema. Neither provider receives database credentials or execution tools. Product selection, money calculations, eligibility, authorization and mutations run in ordinary application code.

## Planning

The planner walks backward through action effects to discover relevant dependencies, removes unauthorized actions, and searches forward from available facts. Equal-cost actions use breadth-first cost layers. Unequal costs use Dijkstra's algorithm with positive cost buckets. A state records available facts and the actions that produced them. Dominance pruning, depth 20, a 12,000-state search budget and a frontier bound limit search work. When a plan exists, the planner searches again with individual selected actions omitted to surface up to two genuinely different alternatives.

Costs measure configured units of work. Most service actions cost one unit, sales reads and aggregation cost two, and rendering a report costs three. An administrator's summary query reaches the sales-base fact for two units. An employee can read and aggregate records for four. Approval remains a mandatory execution precondition. Optimality applies within the bounded registered action model and its declared costs. The Planner tab shows permitted candidates and excluded permissions.

## Execution and verification

Actions declare their inputs, output schema, preconditions, effects, cost, permission, handler and verifier. Each committed action is a checkpoint. Independent read actions with satisfied dependencies may execute concurrently. Mutations execute sequentially. The executor rereads the authenticated user's permissions at each checkpoint, validates output, and verifies the effect. All executed effects are checked again against committed state before completion.

Confirmation tokens are bound to the user, workflow, action, parameters and current resource snapshot. The server recomputes the snapshot immediately before mutation. Changed values or a ten-minute expiry require fresh approval. Rejection stops that proposal. Failed transactions abandon their uncommitted writes. Completed earlier checkpoints remain visible in history. An approved cancellation restores stock and preserves the order timeline. Sandbox refunds use unique order keys and an independent settlement receipt checked against the local refund record.

Read timeouts and transient errors trigger bounded exponential retries. After repeated read failures, the planner searches for another permitted action path. The demo rehearsal throws a controlled transient error. Paused executions can resume at their checkpoint. An idempotency key prevents repeated submissions from applying the same workflow twice. Approval, mutation and checkpoint validation operate against the same transactional repository.

## Storage and access

The local SQLite adapter uses WAL, parameterized queries and an optimistic revision guard. The MongoDB adapter persists separate records for users, products, orders, payments, refunds, supplier requests, movements, reports, sessions and workflow executions. The record discriminator selects its domain schema. MongoDB snapshot transactions, unique indexes and a write revision make concurrent updates atomic. Views and analytics currently materialize the workspace snapshot in memory. Nested values keep order lines, cart quantities, workflow steps, approvals and audit events with their owning entity.

JWT access cookies expire after 30 minutes. Refresh tokens are random, hashed in storage and rotated on use. Cookie flags, origin checks, JSON-only writes, Helmet, rate limits and server-side ownership checks protect the API. Demo role switching is restricted to development. Customers can only access their orders, cart, history and wishlist. Staff visibility follows the authenticated role and assigned orders. Report files have authenticated download routes and content hashes. Socket clients receive workflow notifications only while their owner and session remain authorized.

## Frontend and evaluation

The command bar and Ctrl K accept objectives across pages. The active catalog selection and filters can resolve references. A session's completed search also supplies context for follow-up requests. The React Flow graph is generated from actual action dependencies. Inspectable steps include permissions, verification and timing. Tables, comparison results, report links and effects render through explicit React components. Manual product, order, inventory and access changes use registered workflows. Profile, cart quantity and wishlist controls use owner-scoped endpoints.

Evaluation counters come from committed workflow events and page visits. Backend action counts and user interactions are separate. Per-action durations measure handler time. They exclude time spent waiting for a person's decision. The interface reports measured workflow behavior. Human manual-task timing and comparative navigation benchmarks require an observed user study.

Native fetch, React form controls, React state, CSS and Node's test runner cover transport, forms, local state, motion and service tests. This implementation uses bcryptjs for portable password hashing. Vitest covers the provider boundary and Playwright exercises the release build. Recharts draws sales trends and PDFKit creates downloadable reports. SQLite is an additional local storage option.

## Adding a domain

Provide a goal interpreter, context binder and registered actions. Pass the registry, binder, repository and permission predicate to the executor. Define the facts each action consumes and produces, its cost and output schema. Bind sensitive operations to a proposal snapshot and give mutations a persisted-state verifier. Add a presentation component for new result types. The library reservation adapter in tests/reliability.test.js demonstrates an unrelated domain, including persisted reservation verification and alternate-path recovery.

## Seven views of one execution

### System architecture

```mermaid
flowchart LR
  UI[React workspace] -->|same-origin REST| API[Express]
  API --> Interpreter[Intent interpreter]
  Interpreter -. optional JSON request .-> AI[OpenAI]
  API --> Runner[Workflow engine]
  Runner --> Registry[Registered commerce actions]
  Runner --> Store[Transactional repository]
  Store --> SQLite[Local SQLite]
  Store --> Mongo[Optional MongoDB replica set]
  Runner --> Socket[Socket.IO notification]
  Socket --> UI
```

### Intent pipeline

```mermaid
flowchart LR
  Objective --> Interpret --> Schema{Valid goal?}
  Schema -->|yes| Bind[Bind session and selection]
  Schema -->|no| Clarify
  Bind --> Plan --> Execute --> Verify --> Result
  Verify --> History
```

### Planning and execution

```mermaid
flowchart TD
  Goals --> Slice[Find actions supplying goals and prerequisites]
  Slice --> Filter[Filter by permission]
  Filter --> Search[Search from available facts in cost order]
  Search -->|goal reached| Path[Store action sequence and alternatives]
  Search -->|no path| Explain[Check unrestricted path to distinguish denial]
  Path --> Step[Validate input and dependencies]
  Step --> Handler --> Check[Verify effect]
  Check --> Commit[Commit checkpoint]
  Commit -->|remaining steps| Step
  Commit -->|all goals present| Final[Verify against committed state]
```

### Permission and approval

```mermaid
flowchart LR
  Session --> Owner[Resolve owner and active role]
  Owner --> Grant{Action permitted?}
  Grant -->|no| Denied
  Grant -->|yes| Sensitive{Has approval preview?}
  Sensitive -->|no| Run[Execute handler]
  Sensitive -->|yes| Preview[Show exact proposed changes]
  Preview -->|reject| Rejected
  Preview -->|approve| Fresh{Permission, hash and expiry valid?}
  Fresh -->|changed proposal| Preview
  Fresh -->|revoked| Denied
  Fresh -->|yes| Run
```

### Failure recovery

```mermaid
flowchart TD
  Error[Handler or verification error] --> Rollback[Discard current transaction]
  Rollback --> Safe{Transient read?}
  Safe -->|yes| Budget{Retry available?}
  Budget -->|yes| Retry[Back off and retry checkpoint]
  Budget -->|no| Alternate[Search without failing action]
  Alternate -->|available| Resume[Continue with verified facts]
  Alternate -->|unavailable| Failed
  Safe -->|no| Failed[Record failed or denied status]
```

### Logical data relationships

SQLite serializes this logical model in a revisioned row. MongoDB stores domain records with embedded details and indexed identities.

```mermaid
erDiagram
  USER ||--o{ SESSION : authenticates
  USER ||--o{ WORKFLOW : owns
  USER ||--o{ ORDER : places
  ORDER ||--o{ PAYMENT : records
  ORDER ||--o{ REFUND : receives
  ORDER ||--|{ LINE_ITEM : contains
  PRODUCT ||--o{ LINE_ITEM : identifies
  SUPPLIER ||--o{ PRODUCT : supplies
  PRODUCT ||--o{ RESTOCK : requested
  USER ||--o{ REPORT : owns
  WORKFLOW ||--o{ EVENT : records
```

### Frontend and backend interaction

```mermaid
sequenceDiagram
  actor User
  participant UI as React
  participant API as Express and runner
  participant DB as Repository
  User->>UI: Enter objective
  UI->>API: POST workflows/plan
  API->>DB: Persist owner, intent and plan
  API-->>UI: Plan and permissions
  User->>UI: Execute
  UI->>API: POST workflow execute
  API->>DB: Read resource and persist approval proposal
  API-->>UI: Changes for review
  User->>UI: Approve proposal
  UI->>API: POST approval and token
  API->>DB: Recheck, mutate and verify
  API-->>UI: Owner-scoped socket notification
  UI->>API: Refresh workflow and workspace records
  API-->>UI: Updated state and audit events
```
