# IntentFlow — Complete End-to-End Project Development Prompt

## 1. Your Role

Act as an expert senior full-stack developer, software architect, AI engineer, UI/UX designer, database architect, security engineer and QA engineer.

Your task is to independently design, develop, test and deliver a complete, production-oriented, fully functional web application named **IntentFlow** from scratch.

You have access to the local project directory and terminal. Use them to create files, install dependencies, configure the environment, implement features, run the application, execute tests and resolve errors.

Do not merely provide an implementation plan, architectural suggestions, pseudocode or isolated code snippets. Actually build the complete project inside the selected project directory.

Take ownership of the entire development lifecycle, from initial project setup to final testing and deployment readiness.

Make reasonable technical decisions independently. Ask me questions only when essential credentials, permissions or information are required.

---

## 2. Project Information

- **Application Name:** IntentFlow
- **Tagline:** From Intent to Action.
- **Problem Statement ID:** SNH-WD-05
- **Problem Statement Title:** WebIntentOS: Intent-Based Web Navigation
- **Application Type:** AI-powered intent-native web application
- **Demonstration Platform:** E-commerce and business operations management ecosystem
- **Target Users:** Customers, business owners, employees, managers and administrators.

The attached screenshots contain the official hackathon problem statement. Carefully analyze all of them before starting development.

Treat the official problem statement as the primary source of requirements. The following specification describes how those requirements should be implemented.

---

## 3. Official Problem Statement

Current websites require users to understand the website's information architecture.

Users think in goals:

- "I need to compare these three products."
- "Find why this payment failed."
- "Prepare this report using last month's data."

But websites expect:

Click menu → Open page → Search → Filter → Navigate → Export.

### Challenge

Build an intent-native web application where users express an objective and the platform dynamically constructs the shortest valid interaction workflow.

The system must not simply be a chatbot overlay.

It should manipulate the actual application state.

### Required capabilities

The platform should:

1. Understand user intent.
2. Convert intent into executable application actions.
3. Validate permissions.
4. Construct a workflow.
5. Execute permitted actions.
6. Detect failures.
7. Recover or request clarification.
8. Provide an auditable action trail.

### Expected output

A functional web application demonstrating:

- Intent interpretation
- Workflow generation
- Permission validation
- Application/API execution
- State verification
- Failure handling
- Action history

Every mandatory capability must be implemented and demonstrable through the actual application.

---

## 4. Project Vision

IntentFlow is a reusable AI-powered intent execution engine that allows users to accomplish complex objectives using natural language rather than manually navigating multiple pages, menus, forms and application features.

Instead of requiring users to understand how a website works, IntentFlow enables the website to understand what users want and execute the necessary operations.

The fundamental execution pipeline is:

```text
Natural Language Objective
           ↓
Intent Interpretation
           ↓
Context Understanding
           ↓
Goal State Identification
           ↓
Action Discovery
           ↓
Dynamic Workflow Planning
           ↓
Permission Validation
           ↓
User Approval (when required)
           ↓
Action Execution
           ↓
State Verification
           ↓
Failure Recovery (when required)
           ↓
Application UI Update
           ↓
Auditable Execution History
```

The core product is the IntentFlow execution engine.

The commerce ecosystem is the functional environment in which the engine demonstrates its capabilities.

Do not treat this project as an ordinary e-commerce website with an AI chatbot added to it.

The application must be genuinely intent-native.

---

## 5. What Platform to Build

Build a complete Shopify-like commerce ecosystem consisting of two connected applications.

### A. Customer-facing e-commerce storefront

Customers should be able to:

- Browse products.
- Search products.
- Apply filters.
- View product details.
- Compare products.
- Manage shopping carts.
- Manage wishlists.
- Place orders.
- Track orders.
- Cancel eligible orders.
- Request returns.
- Request eligible refunds.
- Manage addresses and profiles.
- Perform supported operations using natural language objectives.

### B. Business operations and merchant dashboard

Business owners and authorized employees should be able to:

- Manage products.
- Manage product categories.
- Manage inventory.
- Manage suppliers.
- Create restocking requests.
- Manage customer orders.
- Investigate payment failures.
- Process eligible sandbox refunds.
- Manage product discounts.
- Analyze business performance.
- Generate downloadable reports.
- Manage employees and permissions.
- View audit logs.
- Execute complex business objectives using natural language.

Both applications must share:

- The same backend.
- The same database.
- The same authentication system.
- The same business services.
- The same IntentFlow execution engine.
- The same permission validation system.

Changes made through one interface must be reflected in the other wherever applicable.

For example, if a business administrator changes a product price using IntentFlow, the updated price must appear in the customer storefront.

If a customer places an order, the order must appear in the merchant dashboard and inventory must be updated consistently.

---

## 6. Technology Stack

Use the following technology stack. Select compatible, stable package versions and document any necessary deviations.

### Frontend

- React.js
- Vite
- JavaScript with ES modules
- Tailwind CSS
- Redux Toolkit
- React Router
- TanStack Query
- Axios
- Framer Motion
- Lucide React
- React Flow using @xyflow/react
- Recharts
- React Hook Form
- Zod
- Socket.IO Client

### Backend

- Node.js
- Express.js
- JavaScript with ES modules
- MongoDB
- Mongoose
- Socket.IO
- JWT-based authentication
- bcrypt
- Zod
- PDFKit
- Pino or Winston
- Helmet
- Express Rate Limit

### Artificial Intelligence

- Gemini API and/or OpenAI API
- Provider-independent AI adapter
- Structured JSON responses
- Schema-validated intent interpretation
- Context-aware intent processing
- Registered action discovery

Support configurable AI providers through environment variables.

Never hardcode API keys.

### Workflow Engine

- Custom action registry
- State-transition graph
- BFS for equal-cost planning
- Dijkstra or another appropriate algorithm for weighted planning
- Dependency-aware execution
- Permission-aware planning
- Human-in-the-loop approval
- Persistent workflow state
- Verification and recovery engine

### Testing and development

- Vitest
- Supertest
- Playwright
- ESLint
- Prettier
- Git
- GitHub Actions
- Docker and Docker Compose

### Deployment

Prepare the application for:

- Vercel or equivalent frontend hosting.
- Render, Railway or equivalent backend hosting.
- MongoDB Atlas or a compatible MongoDB deployment.

Use Redis and BullMQ only if necessary for durable background processing. Avoid unnecessary infrastructure complexity.

The development environment is Windows. Ensure that setup commands and scripts work on Windows, preferably through cross-platform npm scripts.

---

## 7. System Architecture

Use a modular architecture with clear separation of responsibilities.

```text
                     IntentFlow
                         |
          +--------------+--------------+
          |                             |
   Customer Storefront          Business Dashboard
          |                             |
          +--------------+--------------+
                         |
                  API Gateway
                         |
             Authentication Layer
                         |
             IntentFlow Core Engine
                         |
    +--------------------+--------------------+
    |                    |                    |
Intent Parser       Workflow Planner     Action Registry
    |                    |                    |
Context Manager     Permission Engine    Approval Engine
    |                    |                    |
Action Executor     State Verifier       Recovery Engine
                         |
                   Audit Logger
                         |
              Application Services
                         |
    +---------+----------+---------+----------+
    |         |          |         |          |
 Products   Orders    Inventory  Payments   Reports
    |         |          |         |          |
    +---------+----------+---------+----------+
                         |
                      MongoDB
```

The core engine must not directly depend on commerce-specific models or business rules.

Commerce functionality should be exposed to the engine through registered actions and domain adapters.

The architecture should allow additional domains, such as healthcare, education, government services or enterprise management, to be integrated in the future without rewriting the core engine.

Implement at least one small non-commerce test adapter to demonstrate that the core engine is genuinely domain-independent.

Do not build additional full-scale platforms for these domains.

---

## 8. Core IntentFlow Execution Engine

This is the most important component of the project.

Prioritize the quality, correctness, reliability and extensibility of the execution engine over conventional e-commerce features.

### 8.1 Intent Interpretation Engine

Accept natural language objectives.

Example:

"Find three laptops under ₹60,000 with at least 16GB RAM, compare them and add the cheapest one to my cart."

The engine must identify:

- Primary objective
- Secondary objectives
- Relevant domain
- Entities
- Constraints
- Filters
- Requested operations
- Desired application state
- Missing information
- Ambiguous references
- Contextual references

Convert the objective into structured, schema-validated data.

Example:

```json
{
  "domain": "commerce",
  "goal": "compare_and_add_product",
  "entities": {
    "category": "laptop"
  },
  "constraints": {
    "maximumPrice": 60000,
    "minimumRAM": 16,
    "comparisonCount": 3
  },
  "selectionCriteria": "lowest_price",
  "desiredOutcomes": [
    "matching_products_identified",
    "comparison_displayed",
    "selected_product_added_to_cart"
  ],
  "requiresClarification": false,
  "missingInformation": []
}
```

The LLM should interpret semantic objectives rather than directly execute operations.

Never allow the LLM to execute arbitrary JavaScript, shell commands, database queries or unrestricted HTTP requests.

Validate all AI-generated output against strict schemas.

Unsupported or invalid objectives must produce clear error or clarification responses.

### 8.2 Context Management Engine

Maintain relevant context for each authenticated user and execution session.

Context should include:

- User identity
- User role
- Current application page
- Selected resources
- Active filters
- Previous intent
- Previous workflow results
- Referenced products or orders
- Pending clarifications
- Pending approvals
- Current workflow state
- User timezone

Support contextual follow-up commands.

Example:

User: "Show me laptops under ₹60,000."

User: "Compare the top three."

User: "Add the cheapest one to my cart."

The system should understand that the final command refers to the previously compared products.

If the reference cannot be resolved reliably, request clarification.

Never allow conversational context to override authentication or authorization.

### 8.3 Action Registry

Implement a centralized registry of executable application actions.

Every registered action should define:

- Unique action ID
- Domain
- Human-readable description
- Input schema
- Output schema
- Required permissions
- Resource ownership requirements
- Preconditions
- Effects
- Dependencies
- Execution cost
- Risk level
- Confirmation requirements
- Execution handler
- Verification handler
- Retry policy
- Idempotency requirements
- Compensation handler, where applicable

Example:

```javascript
{
  id: "orders.cancel",
  domain: "commerce",
  description: "Cancel an eligible customer order",
  requiredInputs: ["orderId"],
  requiredPermissions: ["orders:cancel"],
  preconditions: [
    "order_exists",
    "resource_access_allowed",
    "order_is_cancellable"
  ],
  effects: ["order_cancelled"],
  cost: 1,
  riskLevel: "high",
  requiresConfirmation: true,
  idempotent: true
}
```

Use executable, schema-validated handlers rather than treating these definitions as descriptive metadata only.

Register actions such as:

```text
products.search
products.filter
products.rank
products.compare
products.getDetails
products.updatePrice
products.applyDiscount

cart.get
cart.add
cart.remove
cart.updateQuantity

orders.list
orders.getDetails
orders.create
orders.track
orders.cancel
orders.requestReturn

inventory.getStock
inventory.findLowStock
inventory.adjustStock
inventory.createRestockingRequest

suppliers.find
suppliers.getDetails

payments.list
payments.getDetails
payments.findFailed
payments.analyzeFailures

refunds.checkEligibility
refunds.prepare
refunds.execute
refunds.verify

analytics.getSales
analytics.comparePeriods
analytics.getTopProducts
analytics.getRevenue

reports.generatePDF
reports.generateCSV
reports.getDetails
```

Add additional actions as necessary.

The engine must execute only registered actions.

### 8.4 Dynamic Workflow Planner

Implement a genuine dynamic workflow planning mechanism.

Do not rely exclusively on hardcoded mappings such as:

```javascript
if (intent === "compare_products") {
  return predefinedWorkflow;
}
```

Instead, represent application actions using:

- Preconditions
- Effects
- Required inputs
- Produced outputs
- Dependencies
- Permissions
- Action costs
- Current application state
- Desired goal state

Construct workflows by searching valid state transitions.

The planner should:

1. Identify the desired goal state.
2. Retrieve the relevant current application state.
3. Discover candidate registered actions.
4. Evaluate action preconditions.
5. Resolve required inputs.
6. Determine action dependencies.
7. Exclude unauthorized paths.
8. Construct valid candidate workflows.
9. Select the shortest or lowest-cost valid workflow.
10. Produce an executable plan.

Use BFS when all modeled actions have equal cost.

Use Dijkstra or another suitable planning algorithm when action costs differ.

Represent planning states using the relevant available facts, produced outputs and satisfied goal conditions.

Prevent cycles and unbounded planning.

Implement maximum search depth, execution limits and clear unsupported-goal handling.

### Cost model

Define a transparent cost model that can consider:

- Number of actions.
- Number of required user interactions.
- Number of API calls.
- Estimated execution latency.

Mandatory permission checks and required approvals must never be bypassed to reduce workflow cost.

Provide at least one demonstration where two valid execution paths exist and the planner selects the lower-cost path.

Provide another demonstration where the cheapest path is unauthorized or invalid and the planner selects an alternative valid path.

Clearly state that optimality applies to the registered action space and defined cost model, not arbitrary websites.

### Example workflow

User objective:

"Find the five best-selling products, check their stock, create restocking requests for low-stock products and generate a report."

Possible generated workflow:

```text
Get sales data
      ↓
Identify top-selling products
      ↓
Fetch inventory information
      ↓
Identify low-stock products
      ↓
Find suppliers
      ↓
Prepare restocking requests
      ↓
Validate permissions
      ↓
Request user approval
      ↓
Create restocking records
      ↓
Verify persisted records
      ↓
Generate summary report
```

The workflow should be constructed from registered action capabilities and dependencies rather than being stored as a fixed sequence for this exact sentence.

Support alternative wording and previously unseen combinations of supported goals.

### 8.5 Permission Validation Engine

Implement secure role-based access control and resource-level authorization.

Support these roles:

#### Customer

- Browse public products.
- Manage their own cart.
- Manage their own wishlist.
- View their own orders.
- Cancel eligible personal orders.
- Request eligible returns.
- Access their own execution history.

#### Employee

- View permitted business resources.
- Manage assigned orders.
- Access limited inventory operations.
- Access permitted reports.

#### Manager

- Manage products.
- Manage inventory.
- Approve permitted restocking requests.
- Generate business reports.
- Perform authorized operational changes.

#### Administrator

- Manage business resources.
- Manage employee roles.
- Configure permissions.
- Approve authorized refunds.
- Access audit logs.
- Perform authorized administrative operations.

Implement granular permissions, such as:

```text
products:read
products:create
products:update
products:delete

cart:read
cart:update

orders:read
orders:create
orders:cancel
orders:update

inventory:read
inventory:update
inventory:restock

payments:read
payments:analyze

refunds:read
refunds:approve
refunds:execute

analytics:read
reports:generate

users:manage
roles:manage
audit:read
```

Validate permissions:

- During planning.
- Before workflow execution.
- Before each individual action.
- Before sensitive state changes.
- When a paused workflow resumes.
- When permissions change during execution.

Enforce resource ownership.

A customer must never be able to access another customer's private orders or cart.

The LLM must never be able to grant permissions.

Authorization must be enforced by backend business services, not only by frontend route guards.

### 8.6 Human-in-the-Loop Approval

Require explicit confirmation before sensitive operations.

Examples:

- Placing an order.
- Cancelling an order.
- Processing a refund.
- Changing product prices.
- Applying bulk discounts.
- Creating purchase orders.
- Deleting records.
- Modifying user permissions.

Create a professional approval interface that displays:

- Proposed operation.
- Affected resources.
- Number of affected records.
- Current values.
- Proposed new values.
- Financial impact.
- Relevant risks.
- Required permissions.
- Approve and reject buttons.

Bind approval to the authenticated user, workflow, action parameters and resource state.

If the action parameters or relevant resource state change after approval, invalidate the previous approval and request confirmation again.

An unrelated message must never be interpreted as approval.

Rejected operations must not modify application state.

### 8.7 Action Execution Engine

Execute validated workflows through registered application services and APIs.

Support:

- Sequential execution.
- Dependency-aware execution.
- Safe parallel execution.
- Input parameter binding.
- Output propagation between actions.
- Persistent execution state.
- Timeouts.
- Cancellation.
- Pause and resume.
- Idempotency keys.
- Safe retries.
- Execution checkpoints.
- Concurrency protection.

Define workflow states such as:

```text
CREATED
INTERPRETING
PLANNING
AWAITING_CLARIFICATION
AWAITING_APPROVAL
RUNNING
VERIFYING
COMPLETED
FAILED
PARTIALLY_COMPLETED
CANCELLED
COMPENSATING
```

Define individual action states:

```text
PENDING
RUNNING
COMPLETED
FAILED
RETRYING
SKIPPED
AWAITING_APPROVAL
VERIFIED
```

Use Socket.IO to provide real-time workflow updates to authorized users.

Persist workflow state so interrupted workflows can be inspected and safely resumed where supported.

Do not mark a workflow as completed until all required goal conditions have been verified.

### 8.8 State Verification Engine

Verify that executed actions produced their expected results.

Examples:

After adding a product to the cart:

- Fetch the persisted cart.
- Verify the expected product exists.
- Verify the expected quantity.

After cancelling an order:

- Fetch the order.
- Verify that its status is CANCELLED.

After updating product prices:

- Fetch affected products.
- Verify that the persisted prices match the approved values.

After creating restocking requests:

- Verify that all expected records exist.
- Verify their supplier, quantity and status.

After generating a report:

- Verify the file exists.
- Verify that it corresponds to the requested parameters.
- Provide an authorized download URL.

After initiating a sandbox refund:

- Verify the refund status through the payment adapter.
- Verify that the local database reflects the correct status.

Do not treat an HTTP 200 response alone as proof that the user's objective has been achieved.

Perform final goal-level verification in addition to individual action verification.

### 8.9 Failure Detection and Recovery

Handle:

- Invalid AI responses.
- Unsupported objectives.
- Ambiguous requests.
- Missing information.
- Unauthorized actions.
- Missing resources.
- Insufficient inventory.
- Invalid application state.
- API failures.
- Network failures.
- AI provider failures.
- Database failures.
- Timeouts.
- Concurrent updates.
- Partial workflow completion.

Implement recovery strategies:

- Ask targeted clarification questions.
- Retry safe transient failures using bounded exponential backoff.
- Replan using alternative registered actions.
- Resume from the last verified checkpoint.
- Execute compensation actions when supported.
- Report partial completion when recovery is impossible.

Never blindly retry non-idempotent financial operations.

Do not claim every operation can be rolled back.

Distinguish reversible and irreversible actions.

Include a controlled failure-injection mechanism for development and demonstration, disabled by default outside the demo environment.

### 8.10 Clarification Engine

When required information is missing, ask only the necessary question.

Example:

User: "Cancel my order."

If the user has multiple eligible orders, display those orders and ask the user to select the intended one.

After selection:

- Preserve previous execution context.
- Resolve the missing information.
- Revalidate permissions.
- Replan if necessary.
- Continue the workflow.
- Request confirmation when required.

Do not restart the entire workflow unnecessarily.

### 8.11 Auditable Action Trail

Maintain persistent, structured execution logs.

Record:

- Workflow ID.
- Authenticated user ID.
- Original objective.
- Structured intent.
- Generated workflow.
- Selected execution path.
- Planning cost.
- Action IDs.
- Sanitized inputs.
- Sanitized outputs.
- Permission validation results.
- Approval decisions.
- Execution timestamps.
- Action duration.
- Previous state summaries.
- Resulting state summaries.
- Verification results.
- Failure reasons.
- Recovery attempts.
- Final workflow status.

Provide a dedicated execution history page with:

- Search.
- Filters.
- Status badges.
- Date ranges.
- Workflow details.
- Action timelines.
- Permission decisions.
- Failure and recovery details.
- Verification results.

Audit records must not be editable through normal application operations.

Never log passwords, API keys, authentication tokens or complete payment credentials.

---

## 9. Customer Storefront

Build a modern, premium and responsive e-commerce storefront.

### Required pages

- Landing page
- Product catalog
- Product details
- Product comparison
- Shopping cart
- Wishlist
- Checkout
- Order history
- Order details
- Profile
- Address management
- Intent execution workspace
- Authentication pages

### Product features

Support realistic product attributes:

- Product name
- Brand
- Category
- Description
- Images
- Price
- Discount
- Rating
- Reviews
- Stock
- Specifications
- Product variants

Include categories such as:

- Smartphones
- Laptops
- Headphones
- Computer accessories
- Smartwatches
- Home appliances
- Fashion
- Other consumer products

### Customer intent examples

The application should support commands such as:

- "Find smartphones under ₹25,000 with at least 8GB RAM."
- "Compare three laptops under ₹60,000."
- "Add the cheapest one to my cart."
- "Find headphones with at least 30 hours of battery life."
- "Remove unavailable products from my cart."
- "Track my latest order."
- "Cancel my most recent eligible order."
- "Show me orders that are eligible for return."
- "Compare these two products."
- "Find products similar to my previous purchase."

Intent execution should update the actual storefront components.

For example:

- Product search updates the product catalog.
- Filtering updates visible filters and results.
- Comparison opens a real comparison interface.
- Adding a product updates the cart.
- Cancelling an order updates the persisted order status.

Users must also be able to perform supported operations through conventional UI controls.

---

## 10. Business Operations Dashboard

Build a professional SaaS-style merchant dashboard.

### 10.1 Overview dashboard

Display database-backed metrics:

- Total revenue
- Total orders
- Total customers
- Average order value
- Failed payments
- Low-stock products
- Pending refunds
- Sales trends
- Top-selling products
- Recent activities

Include meaningful charts, data tables and date filters.

### 10.2 Product management

Implement:

- Product creation.
- Product editing.
- Product archiving.
- Category management.
- Product specifications.
- Price management.
- Discount management.
- Search and filters.
- Bulk operations.

### 10.3 Inventory management

Implement:

- Stock tracking.
- Low-stock alerts.
- Out-of-stock detection.
- Stock adjustments.
- Supplier management.
- Restocking requests.
- Purchase request approval.
- Inventory movement history.

### 10.4 Order management

Implement:

- Order listing.
- Order search.
- Status filters.
- Order details.
- Eligible status transitions.
- Order cancellation.
- Return requests.
- Order history.

### 10.5 Payment management

Implement:

- Transaction history.
- Payment status.
- Payment methods.
- Payment failure codes.
- Failure reason analysis.
- Refund eligibility.
- Refund requests.
- Sandbox refund processing.
- Transaction reconciliation.

Use a clearly labeled simulated payment gateway or a real payment provider's sandbox.

Do not process actual financial transactions.

### 10.6 Analytics and reporting

Implement:

- Revenue analytics.
- Sales analytics.
- Product performance.
- Customer analytics.
- Inventory analytics.
- Payment failure analysis.
- Date-range comparisons.
- PDF reports.
- CSV exports.

All metrics must be derived from actual application data.

### 10.7 Employee and permission management

Implement:

- Employee listing.
- Role assignment.
- Permission assignment.
- Access restrictions.
- User status management.
- Administrative audit history.

---

## 11. Mandatory End-to-End Demonstration Scenarios

Implement and test all the following scenarios.

### Scenario 1: Product comparison and cart update

User objective:

"Find three laptops under ₹60,000 with at least 16GB RAM, compare them and add the cheapest one to my cart."

Expected behavior:

1. Interpret the objective.
2. Find matching products.
3. Rank products using a documented ranking policy.
4. Compare the top three.
5. Identify the cheapest.
6. Validate cart access.
7. Add the selected product.
8. Verify the persisted cart.
9. Display the comparison and updated cart.
10. Record execution history.

### Scenario 2: Failed payment investigation

User objective:

"Find out why payments failed yesterday and generate a report."

Expected behavior:

1. Resolve yesterday using the configured timezone.
2. Retrieve relevant transactions.
3. Identify failed payments.
4. Analyze recorded failure reasons.
5. Group failures by payment method.
6. Calculate affected transaction value.
7. Generate charts.
8. Generate a downloadable PDF report.
9. Verify report availability.
10. Record execution history.

Do not invent payment failure causes that are not supported by transaction records.

### Scenario 3: Monthly business report

User objective:

"Compare last month's sales with the previous month and prepare a performance report."

Expected behavior:

1. Resolve calendar date ranges.
2. Retrieve relevant sales data.
3. Calculate revenue and order metrics.
4. Calculate growth percentages.
5. Identify top-performing products.
6. Generate charts.
7. Generate a downloadable PDF.
8. Verify the report.

### Scenario 4: Inventory restocking

User objective:

"Find all products with fewer than 10 units in stock and create restocking requests for them."

Expected behavior:

1. Identify low-stock products.
2. Retrieve supplier information.
3. Determine restocking quantities using configured inventory policies.
4. Ask for clarification when necessary.
5. Prepare restocking requests.
6. Validate permissions.
7. Display the proposed changes.
8. Request approval.
9. Create persistent restocking records.
10. Verify their creation.

### Scenario 5: Bulk discount management

User objective:

"Apply a 15% discount to electronics products that haven't sold in the last 30 days."

Expected behavior:

1. Identify electronics products.
2. Analyze sales history.
3. Identify eligible products.
4. Calculate proposed prices.
5. Display affected products and proposed changes.
6. Validate permissions.
7. Request explicit confirmation.
8. Update persisted prices.
9. Verify updated prices.
10. Reflect changes in the customer storefront.

### Scenario 6: Refund management

User objective:

"Find cancelled prepaid orders that haven't been refunded and initiate their refunds."

Expected behavior:

1. Identify cancelled prepaid orders.
2. Check refund eligibility.
3. Exclude already refunded orders.
4. Calculate refundable amounts.
5. Validate permissions.
6. Request approval.
7. Execute sandbox refunds using idempotency keys.
8. Verify refund statuses.
9. Update the application state.
10. Record execution history.

### Scenario 7: Complex multi-module objective

User objective:

"Find my five best-selling products, check their inventory, create restocking requests for low-stock products and generate a summary report."

Expected behavior:

- Dynamically generate a workflow involving sales, products, inventory, suppliers, restocking and reporting.
- Resolve action dependencies.
- Execute independent read-only operations in parallel where safe.
- Request approval for state changes.
- Verify persisted changes.
- Generate a consolidated report.

### Scenario 8: Permission denial

Log in as a customer and enter:

"Reduce the prices of all products by 50%."

Expected behavior:

- Detect the requested administrative operation.
- Reject unauthorized execution.
- Explain the permission restriction.
- Make no product changes.
- Record the denied attempt.

### Scenario 9: Clarification and resumption

User objective:

"Cancel my order."

If multiple eligible orders exist:

- Display available choices.
- Ask which order the user means.
- Resume after selection.
- Validate permissions.
- Request confirmation.
- Execute cancellation.
- Verify the result.

### Scenario 10: Failure recovery

Simulate a temporary application API failure during an eligible workflow.

Expected behavior:

- Detect the failure.
- Display the failed action.
- Safely retry or replan.
- Resume from the last verified checkpoint.
- Avoid duplicating completed actions.
- Verify the final result.
- Display recovery details in the timeline.

### Scenario 11: Context-aware follow-up

User:

"Show me the three highest-rated smartphones under ₹25,000."

Then:

"Compare them."

Then:

"Add the cheapest one to my cart."

Expected behavior:

- Preserve relevant context.
- Resolve references correctly.
- Execute the requested operations.
- Verify the updated cart.

### Scenario 12: Workflow optimization

Create a controlled scenario with multiple valid execution paths.

Demonstrate:

- Candidate paths.
- Their modeled costs.
- Selected shortest valid path.
- Reasons invalid paths were excluded.
- Verified final outcome.

This scenario must demonstrate actual planner behavior, not a hardcoded visualization.

---

## 12. User Interface and Design Requirements

Build a visually exceptional, premium, modern and professional application.

The design should be comparable in quality to modern SaaS products, commerce dashboards and enterprise management tools.

Do not create a generic AI-generated dashboard or basic chatbot interface.

### Design direction

Use:

- Professional typography.
- A consistent spacing system.
- Clear visual hierarchy.
- Refined color palette.
- Clean data tables.
- Meaningful charts.
- High-quality product imagery.
- Responsive navigation.
- Consistent iconography.
- Subtle animations.
- Polished loading states.
- Professional empty states.
- Clear error messages.

Suggested color palette:

- Deep slate or navy.
- Indigo or electric blue accents.
- White and neutral surfaces.
- Emerald for successful operations.
- Amber for warnings.
- Red for failures.

Support light and dark modes.

Avoid excessive gradients, unnecessary glassmorphism, overcrowded layouts and distracting animations.

### Responsiveness

The application must work properly on:

- Desktop.
- Laptop.
- Tablet.
- Mobile devices.

Ensure that navigation, tables, forms, dialogs, charts and workflow graphs remain usable on smaller screens.

### Accessibility

Implement:

- Keyboard navigation.
- Accessible form labels.
- Visible focus states.
- Accessible color contrast.
- Semantic HTML.
- Appropriate ARIA attributes.
- Reduced-motion support.
- Accessible dialogs.

### Landing page

Create a professional landing page explaining:

- What IntentFlow is.
- The problem it solves.
- How intent-based navigation works.
- Key platform capabilities.
- Example objectives.
- Traditional navigation versus IntentFlow.
- Customer and merchant use cases.
- Clear calls to action.

### Global intent command interface

Make natural language input a primary interaction mechanism.

Provide:

- A prominent intent command bar.
- Context-aware suggested objectives.
- A global Ctrl+K shortcut.
- Natural language input.
- Structured interpretation preview.
- Generated workflow preview.
- Live execution progress.
- Clarification controls.
- Approval controls.
- Dynamic result components.

Do not restrict intent interaction to a separate chatbot page.

Users should be able to express objectives directly from relevant application pages.

### Dynamic application UI

Render appropriate UI components based on execution results.

Examples:

- Product search → Product cards.
- Product comparison → Comparison table.
- Cart update → Updated cart.
- Payment investigation → Transaction table and charts.
- Analytics → Metrics and visualizations.
- Reports → Report preview and download controls.
- Approval → Confirmation dialog.
- Clarification → Interactive selection or form.
- Permission failure → Access-denied interface.

Use validated result types and an allowlisted component registry.

Do not render arbitrary AI-generated HTML or executable frontend code.

### Workflow visualization

Use React Flow to visualize the actual generated workflow.

Display:

- Action nodes.
- Dependency edges.
- Execution order.
- Action status.
- Execution duration.
- Permission status.
- Approval requirements.
- Verification results.
- Failure reasons.
- Recovery attempts.

Allow users to inspect individual action nodes.

Use real-time Socket.IO updates.

### Execution history interface

Provide:

- Workflow list.
- Original user objective.
- Workflow status.
- Creation time.
- Execution duration.
- Number of actions.
- Detailed execution graph.
- Action timeline.
- Permission decisions.
- Approval history.
- Verification results.
- Recovery history.

---

## 13. Database Design

Design appropriate MongoDB schemas for:

```text
Users
Roles
Permissions
Products
Categories
ProductVariants
Inventory
InventoryMovements
Suppliers
Carts
Wishlists
Orders
Payments
Refunds
RestockingRequests
PurchaseRequests
Reports
WorkflowExecutions
ActionExecutions
ApprovalRequests
ClarificationRequests
AuditLogs
UserPreferences
```

Use appropriate:

- Schema validation.
- References.
- Unique constraints.
- Indexes.
- Timestamps.
- Resource ownership.
- Pagination.
- Aggregation pipelines.
- Transactional updates where required.
- Optimistic concurrency controls.

Store monetary values using integer minor units to avoid floating-point precision errors.

Use a MongoDB deployment that supports transactions where multi-document atomic operations are required.

Prevent negative inventory, duplicate refunds and invalid order transitions.

### Seed data

Create a realistic, internally consistent seed dataset.

Target:

- At least 100 products.
- Multiple product categories.
- At least 50 customer accounts.
- At least 200 orders.
- At least 300 payment records, including failures and retries.
- Multiple suppliers.
- Low-stock products.
- Out-of-stock products.
- Cancelled orders.
- Refund-eligible orders.
- Multiple months of sales history.
- Employees with different permission levels.

Ensure the seed data supports every mandatory demonstration scenario.

Generate date-sensitive demonstration records relative to the seed execution date.

Use deterministic seed generation where practical.

Provide demo accounts for:

- Customer.
- Employee.
- Manager.
- Administrator.

Document demo credentials clearly.

Never use demo credentials in a production deployment.

---

## 14. Backend API Architecture

Create modular REST APIs.

Suggested API groups:

```text
/api/auth
/api/users
/api/roles
/api/permissions
/api/products
/api/categories
/api/inventory
/api/suppliers
/api/cart
/api/wishlist
/api/orders
/api/payments
/api/refunds
/api/restocking
/api/analytics
/api/reports
/api/intents
/api/workflows
/api/approvals
/api/audit
/api/evaluation
```

Core IntentFlow endpoints should include:

```text
POST /api/intents/interpret

POST /api/workflows/plan
POST /api/workflows/execute

GET  /api/workflows/history
GET  /api/workflows/:id
GET  /api/workflows/:id/actions

POST /api/workflows/:id/clarify
POST /api/workflows/:id/approve
POST /api/workflows/:id/reject
POST /api/workflows/:id/cancel
POST /api/workflows/:id/retry

GET  /api/reports/:id
GET  /api/reports/:id/download

GET  /api/health
```

Use:

- Controllers.
- Services.
- Repositories.
- Middleware.
- Validators.
- Centralized error handling.
- Consistent response structures.
- Appropriate HTTP status codes.
- Request correlation IDs.
- API documentation using OpenAPI or Swagger.

Manual UI operations and AI-driven operations must use the same business services and authorization rules.

Do not duplicate business logic inside the intent engine.

---

## 15. Recommended Project Structure

Use a clean, scalable monorepo-style architecture.

```text
IntentFlow/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── ui/
│   │   │   ├── intent/
│   │   │   ├── workflow/
│   │   │   ├── charts/
│   │   │   └── forms/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── public/
│   │   │   ├── auth/
│   │   │   ├── customer/
│   │   │   └── business/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── products/
│   │   │   ├── cart/
│   │   │   ├── orders/
│   │   │   ├── inventory/
│   │   │   ├── payments/
│   │   │   ├── analytics/
│   │   │   ├── reports/
│   │   │   └── intent/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── store/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── middleware/
│   │   ├── validators/
│   │   ├── modules/
│   │   │   ├── commerce/
│   │   │   ├── inventory/
│   │   │   ├── orders/
│   │   │   ├── payments/
│   │   │   ├── analytics/
│   │   │   └── reports/
│   │   ├── engine/
│   │   │   ├── intent/
│   │   │   ├── context/
│   │   │   ├── registry/
│   │   │   ├── planner/
│   │   │   ├── permissions/
│   │   │   ├── approvals/
│   │   │   ├── executor/
│   │   │   ├── verifier/
│   │   │   ├── recovery/
│   │   │   ├── audit/
│   │   │   └── providers/
│   │   ├── sockets/
│   │   ├── seeds/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   └── package.json
│
├── shared/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── docs/
├── .github/
│   └── workflows/
├── .env.example
├── .gitignore
├── docker-compose.yml
├── package.json
├── AGENTS.md
├── PROJECT_SPEC.md
├── ARCHITECTURE.md
├── PROGRESS.md
├── DEMO_GUIDE.md
└── README.md
```

Adjust the structure if technically justified.

Maintain clear separation between:

- Frontend presentation.
- Business services.
- Database access.
- Authentication.
- Authorization.
- AI interpretation.
- Workflow planning.
- Action execution.
- State verification.

---

## 16. Security Requirements

Implement security throughout the application.

Required measures:

- Secure password hashing.
- Secure authentication.
- JWT expiration and refresh strategy.
- Secure cookie configuration where applicable.
- Backend authorization.
- Resource ownership validation.
- Input validation.
- Input sanitization.
- API rate limiting.
- Secure HTTP headers.
- Restricted CORS.
- CSRF protection where applicable.
- Protection against injection attacks.
- Protection against mass assignment.
- Secure environment variables.
- Sensitive data redaction.
- Approval validation.
- Idempotency.
- Concurrency protection.
- Prompt injection resistance.

Treat all LLM output as untrusted.

Treat product descriptions, customer messages, transaction metadata and external API responses as data, not instructions.

The LLM must not have unrestricted access to:

- Database queries.
- Shell commands.
- Filesystem operations.
- Environment variables.
- Arbitrary HTTP endpoints.
- Authentication credentials.

Only allow registered, schema-validated application actions.

Validate permissions at the actual execution boundary.

Never expose AI API keys in frontend code.

Ensure Socket.IO connections and workflow subscriptions are authenticated and authorized.

Ensure report downloads enforce resource access permissions.

---

## 17. AI Provider Configuration

Create a provider abstraction supporting Gemini and/or OpenAI.

Example environment configuration:

```env
NODE_ENV=development
PORT=5000

MONGODB_URI=
JWT_SECRET=
JWT_REFRESH_SECRET=

CLIENT_URL=http://localhost:5173

AI_PROVIDER=gemini
AI_MODEL=
GEMINI_API_KEY=
OPENAI_API_KEY=

PAYMENT_MODE=sandbox
DEMO_MODE=true
```

Use compatible AI models selected through configuration rather than hardcoding outdated model identifiers.

Provide:

- Request timeouts.
- Structured output validation.
- Bounded retries.
- Clear provider error handling.
- Token usage tracking where available.
- Secure logging.

If no AI API key is available, implement a clearly labeled deterministic demo intent provider that supports the required demonstration scenarios and common paraphrases.

The demo provider must feed the same workflow planner, permission system and execution engine as the real AI provider.

Do not present deterministic demo interpretation as a live LLM integration.

Do not make the entire project unusable when external AI credentials are unavailable.

---

## 18. Performance and Reliability

Implement:

- Database indexes.
- Efficient aggregation pipelines.
- Server-side pagination.
- Debounced search.
- Appropriate caching.
- Lazy loading.
- Route-based code splitting.
- Optimized API responses.
- Safe parallel execution.
- Bounded workflow complexity.
- Request timeouts.
- Duplicate execution prevention.
- Persistent execution checkpoints.
- Graceful error handling.

Avoid unnecessary LLM calls.

Use deterministic application logic for:

- Calculations.
- Permissions.
- State transitions.
- Workflow validation.
- Database updates.
- Verification.
- Financial amounts.

Use the LLM primarily for natural language interpretation and clarification.

Ensure application state remains consistent when concurrent requests occur.

---

## 19. Hackathon Evaluation Dashboard

Create a dedicated evaluation or impact dashboard that demonstrates the benefits of intent-native navigation.

Track:

- Manual interactions required.
- Intent-based user interactions.
- Pages visited.
- Number of backend actions.
- Workflow planning time.
- Workflow execution time.
- Task completion rate.
- Permission violations prevented.
- Failure recovery rate.
- Verification success rate.
- AI token usage, where available.

For selected demonstration scenarios, compare traditional manual navigation against IntentFlow.

Example:

```text
Traditional navigation:
Open dashboard
Open payments
Select date range
Apply failed-payment filter
Inspect failure reasons
Open reports
Configure report
Generate report
Download report

IntentFlow:
Enter objective
Receive generated report
```

Measure actual user interactions and execution timings where possible.

Keep backend action count separate from user interaction count.

Do not fabricate benchmark results.

Clearly label illustrative metrics or unmeasured values.

Provide a workflow optimization view showing candidate paths, costs and selected paths for supported demonstration scenarios.

---

## 20. Testing Requirements

Write comprehensive automated tests.

### Unit tests

Test:

- Intent schema validation.
- Action registration.
- Action input validation.
- Workflow planning.
- Dependency resolution.
- Shortest-path selection.
- Invalid-path rejection.
- Permission checks.
- Resource ownership.
- Approval validation.
- State verification.
- Retry policies.
- Compensation logic.
- Monetary calculations.
- Date-range calculations.

### Integration tests

Test:

- Authentication.
- Product APIs.
- Cart operations.
- Order creation.
- Order cancellation.
- Inventory changes.
- Payment investigation.
- Refund execution.
- Report generation.
- Workflow execution.
- Workflow persistence.
- Audit logging.
- Approval and clarification resumption.

### End-to-end tests

Use Playwright to test the application through its actual frontend.

Test all mandatory demonstration scenarios.

Include negative cases:

- Unauthorized operations.
- Accessing another user's resources.
- Invalid action parameters.
- Missing resources.
- Ambiguous intent.
- Invalid AI output.
- Rejected approval.
- Expired approval.
- Duplicate execution requests.
- API timeouts.
- Concurrent stock changes.
- Verification failure.
- Partial workflow completion.
- Attempted prompt injection.

Use isolated test data.

Do not run destructive tests against production data.

Do not claim that tests pass unless they have actually been executed.

Record any tests that cannot be executed and explain the reason.

---

## 21. Development Roadmap

Build the application incrementally.

### Phase 1: Project initialization

- Inspect the existing project directory.
- Preserve existing files unless changes are necessary.
- Initialize frontend and backend.
- Configure dependencies.
- Configure environment variables.
- Establish database connection.
- Configure linting and formatting.
- Create documentation files.
- Establish shared design system.

### Phase 2: First functional vertical slice

Before building the complete commerce platform, implement one working end-to-end scenario:

"Find three laptops under ₹60,000, compare them and add the cheapest one to my cart."

This vertical slice must include:

- Authentication.
- Seeded products.
- Product catalog.
- Shopping cart.
- Intent interpretation.
- Action registry.
- Dynamic workflow planning.
- Permission validation.
- Action execution.
- Database state verification.
- Live UI updates.
- Execution history.

Test the complete vertical slice before expanding.

### Phase 3: Core engine completion

Implement:

- Context management.
- Advanced action registration.
- Weighted workflow planning.
- Approval system.
- Clarification engine.
- Persistent workflow state.
- Failure recovery.
- Audit logging.
- Workflow optimization demonstrations.

### Phase 4: Commerce platform

Implement:

- Customer storefront.
- Product details.
- Product comparison.
- Cart and wishlist.
- Checkout.
- Orders.
- Order tracking.
- Cancellation.
- Return requests.
- Simulated payments.

### Phase 5: Merchant dashboard

Implement:

- Business overview.
- Product management.
- Inventory management.
- Supplier management.
- Restocking requests.
- Order management.
- Payment management.
- Refunds.
- Employee permissions.

### Phase 6: Analytics and reporting

Implement:

- Sales analytics.
- Revenue analytics.
- Product performance.
- Payment failure investigation.
- PDF generation.
- CSV exports.
- Multi-module business workflows.

### Phase 7: Intent-native user experience

Implement:

- Global intent command interface.
- Context-aware suggestions.
- Workflow visualization.
- Approval dialogs.
- Clarification forms.
- Dynamic results.
- Execution history.
- Real-time updates.
- Evaluation dashboard.

### Phase 8: Testing and polishing

- Execute unit tests.
- Execute integration tests.
- Execute end-to-end tests.
- Fix identified errors.
- Review security.
- Review accessibility.
- Review responsiveness.
- Optimize performance.
- Verify all demonstration scenarios.

### Phase 9: Documentation and deployment readiness

- Complete README.
- Document environment variables.
- Document setup instructions.
- Document architecture.
- Document action registration.
- Document APIs.
- Prepare Docker configuration.
- Prepare deployment instructions.
- Prepare hackathon demonstration guide.

Do not prioritize optional features over mandatory problem statement requirements.

---

## 22. Development Agent Operating Instructions

Follow these instructions throughout development.

1. Inspect the project directory and existing files before making changes.

2. Create the following persistent project documentation:

   - AGENTS.md
   - PROJECT_SPEC.md
   - ARCHITECTURE.md
   - PROGRESS.md
   - DEMO_GUIDE.md

3. Store the essential project requirements in PROJECT_SPEC.md so they remain available across future development sessions.

4. Store development conventions and agent instructions in AGENTS.md.

5. Maintain PROGRESS.md with:

   - Completed tasks.
   - Current phase.
   - Pending tasks.
   - Test results.
   - Known bugs.
   - External blockers.
   - Significant architectural decisions.

6. Create a detailed implementation checklist with acceptance criteria.

7. Begin actual implementation immediately after establishing the architecture.

8. Do not stop after providing a plan.

9. Create complete working files in the project directory.

10. Install required dependencies using the terminal.

11. Use compatible package versions and maintain lockfiles.

12. Implement complete functionality rather than pseudocode.

13. Do not leave unfinished TODOs in mandatory features.

14. Do not use static UI elements as substitutes for working backend functionality.

15. Do not hardcode workflow results or fake success messages.

16. Do not hardcode every objective to a predefined workflow.

17. Keep the AI layer separate from business logic.

18. Ensure frontend interactions connect to appropriate backend services.

19. Use reusable components and consistent coding conventions.

20. Preserve previously working functionality when adding new features.

21. Run relevant tests after each major implementation.

22. Fix errors before proceeding to dependent functionality.

23. Inspect the application visually using browser tools when available.

24. Verify responsive layouts and interaction behavior.

25. Document significant decisions and trade-offs.

26. Do not ask me to manually create files that you can create yourself.

27. Do not ask me to manually install dependencies that you can install yourself.

28. Ask me for credentials only when genuinely required.

29. Respect terminal, filesystem and network approval boundaries.

30. Do not expose secrets or commit environment files containing credentials.

31. Do not delete unrelated files or overwrite existing user work without justification and approval.

32. Do not deploy to external services or create paid resources without explicit approval.

33. If an external service is unavailable, implement a clearly labeled local or sandbox alternative where possible.

34. Do not claim that commands ran, tests passed or features worked unless verified.

35. Continue development until the current phase is complete or a genuine blocker is encountered.

36. If context or execution limits prevent completing the entire project in one session, update PROGRESS.md with the exact continuation point.

37. When resuming, read AGENTS.md, PROJECT_SPEC.md, ARCHITECTURE.md and PROGRESS.md before modifying the project.

38. Keep progress updates concise and focused on completed implementation, actual test results and remaining work.

39. Prioritize correctness, security, maintainability and functionality.

40. Do not declare the project complete until the definition of done is satisfied.

---

## 23. Features That Must Not Be Faked

The following must be genuinely implemented:

- AI intent interpretation.
- Structured intent validation.
- Dynamic workflow generation.
- Shortest valid workflow selection.
- Permission validation.
- Resource ownership checks.
- Action execution.
- Database state changes.
- Human approval.
- Clarification.
- State verification.
- Failure detection.
- Recovery.
- Execution history.
- Business analytics.
- Report generation.
- Application UI updates.

Seeded business data is acceptable.

Sandbox payments are acceptable.

A clearly labeled deterministic demo AI provider is acceptable when live AI credentials are unavailable.

Hardcoded execution success, fabricated analytics, simulated database changes and fake workflow optimization are not acceptable.

---

## 24. Definition of Done

The project is considered complete only when:

- Frontend and backend start successfully.
- Database connection works.
- Database seed scripts work.
- Authentication works.
- Role-based authorization works.
- Resource ownership checks work.
- Customer storefront is functional.
- Business dashboard is functional.
- Natural language objectives produce structured intents.
- Workflows are dynamically generated.
- The planner evaluates valid execution paths.
- The planner selects the lowest-cost valid path within its modeled action space.
- Registered actions execute against actual application data.
- Sensitive actions require approval.
- Unauthorized operations are blocked.
- Application state changes are verified.
- Frontend components reflect persisted state.
- Failures are detected.
- Supported failures can be recovered from.
- Clarification and resumption work.
- Action history is persisted.
- Reports can be generated and downloaded.
- Mandatory demonstration scenarios work.
- The application is responsive.
- Automated tests have been executed.
- Known limitations are documented.
- Setup instructions are complete.
- Deployment configuration is prepared.

---

## 25. Final Deliverables

Deliver the complete project, including:

1. Complete frontend source code.
2. Complete backend source code.
3. Reusable IntentFlow execution engine.
4. Dynamic workflow planner.
5. Action registry.
6. AI provider integration.
7. Authentication system.
8. Permission validation system.
9. Approval system.
10. Clarification system.
11. State verification system.
12. Failure recovery system.
13. Persistent execution history.
14. Customer storefront.
15. Merchant dashboard.
16. Product management.
17. Inventory management.
18. Order management.
19. Payment investigation.
20. Sandbox refund management.
21. Business analytics.
22. PDF and CSV report generation.
23. Real-time workflow visualization.
24. Evaluation dashboard.
25. MongoDB schemas.
26. Database seed scripts.
27. Automated tests.
28. API documentation.
29. Environment configuration templates.
30. Docker configuration.
31. Deployment instructions.
32. Architecture documentation.
33. Hackathon demonstration guide.
34. Comprehensive README.

---

## 26. Hackathon Demonstration Guide

Prepare a polished demonstration sequence for the judges.

The demonstration should include:

### Demo 1: Customer objective

Compare products and add the cheapest matching product to the cart.

Show the generated workflow and actual cart update.

### Demo 2: Business objective

Investigate failed payments and generate a downloadable report.

Show real transaction data and analytics.

### Demo 3: Complex multi-module objective

Identify best-selling products, check inventory, create restocking requests and generate a report.

Show dynamic workflow planning and approval.

### Demo 4: Permission validation

Attempt an administrative operation using a customer account.

Show that the system blocks the operation.

### Demo 5: Failure recovery

Simulate a transient action failure.

Show recovery and verified completion.

### Demo 6: Workflow optimization

Show multiple candidate paths and the selected shortest valid workflow.

### Demo 7: Audit history

Show the complete action trail, including permissions, approvals, execution, verification and recovery.

The demonstration should clearly establish that IntentFlow is not merely a chatbot.

It is a reusable, secure and explainable intent execution engine capable of manipulating actual application state.

---

## 27. Final Instruction

Start building IntentFlow now inside the currently selected project directory.

First, inspect the repository and available development environment.

Then:

1. Analyze the attached official problem statement.
2. Create the persistent project specification.
3. Define the architecture.
4. Establish the implementation checklist.
5. Initialize the project.
6. Install required dependencies.
7. Implement the first functional vertical slice.
8. Run and test it.
9. Fix identified errors.
10. Continue implementing the remaining phases.

Do not stop after generating a plan or explaining what you intend to build.

Actually create the application, execute the necessary commands, test the implementation and continue development.

The final result should be a complete, secure, scalable, visually polished and functional intent-native web application satisfying every mandatory requirement of the WebIntentOS problem statement.

The central innovation must remain the IntentFlow execution engine.

**IntentFlow — From Intent to Action.**

Begin implementation immediately.