# Judge walkthrough

Open the local app and use the account control in the sidebar to switch demo roles. The interpreter and payment gateway are labeled in the interface. Workflow templates populate the editable objective. Select **Plan workflow**, inspect the interpretation or graph, then **Execute workflow**. Approvals and clarifications appear in the execution detail. Each scenario also accepts text through Ctrl K.

For a short opening demo, choose **Use an example** in the administrator workspace. Plan the payment investigation, open **Graph**, and inspect an action’s permission. Execute the plan, show the verified action count and download its PDF. Back on the workspace, **Latest execution** reopens the same record. The example covers all recorded payments so it still works with older seed data.

| Scenario | Role and steps | Observable result |
| --- | --- | --- |
| Compare laptops | Customer → Product comparison template | Three matching laptops ranked by rating, price and ID. The cheapest available selection appears in the customer cart. |
| Compare a selection | Customer → Storefront → Check Compare on three products → Ctrl K → “I need to compare these three products.” | The plan reuses the three selected IDs. Execution shows one comparison action and a table with one row for each selected product. |
| Explain one payment | Administrator → Payments → Filter to Failed → Select a transaction → Ctrl K → “Find why this payment failed.” | One action reads and verifies that transaction's amount, method, status and recorded reason. Running the same objective without a selection prompts a choice when several failures match. |
| Prepare last month's report | Manager → Intent workspace → “Prepare this report using last month's data.” | The sales report uses the previous calendar month in the browser timezone. Execute to save the report and download its PDF. |
| Investigate payments | Administrator → Payment investigation | Recorded failures from yesterday in the browser timezone, groups by method and reason, affected value, PDF download. |
| Monthly report | Manager → Sales performance | Calendar-month metrics, previous revenue, percentage growth and a verified PDF. Use Reports for CSV. |
| Replenish stock | Manager → Inventory restock | Review supplier, stock and requested quantities. Approve and open Inventory → Requests. |
| Discount old stock | Manager → Bulk discount | Review old and proposed prices in rupees. Approve and open Storefront to see new prices. |
| Refunds | Administrator → Sandbox refunds | Review eligible cancelled prepaid orders. Approve and inspect Payments → Refunds. Repeating the objective excludes previously refunded orders. |
| Multi-module workflow | Manager → Best-seller replenishment | Sales ranking passes product IDs into stock checks. Supplier data feeds replenishment, then a report is created. Existing open requests are skipped. |
| Permission denial | Customer → Permission validation | The attempt appears as Denied. The Planner and Audit trail show the missing permission. |
| Clarification | Customer → Order clarification | Select an eligible order. Reject to preserve it, or approve and verify its new status in Orders. |
| Recovery | Workflow library → Recovery rehearsal | This template injects one read failure in demo mode. The audit shows the failed attempt, bounded retry and verified outcome. |
| Follow-up | Customer → Contextual search, then “Compare them”, then “Add the cheapest one to my cart” | The account session carries product IDs between objectives. |
| Optimization | Administrator → Workflow optimization. Repeat as Employee. | Administrator can use the cheaper summary operation. The employee uses the authorized record-reading route. Compare costs and excluded actions in Planner. |

Open **Execution history** to search objectives or filter by status and date. **Impact analytics** reports measured action counts, interactions and timings. Source records are seeded relative to initialization, so exact figures depend on the current date and previous actions. To demonstrate checkout, save an address in Profile, add stock to the cart, then review and approve the sandbox order. The merchant sees the same order and inventory change.

## Nine judge scenarios

Start each independent recording with `npm run demo:fresh` and open the loopback URL printed by the server. This command creates a new SQLite file under .data and binds an available port. It leaves existing workspaces available. Switch role with the sidebar account control. The deterministic provider works offline once dependencies are installed. Merchant and customer views share the same database within one rehearsal.

For each objective, choose **Plan workflow**, inspect **Planner** or **Graph**, return to **Overview** and execute. Open **Audit trail** to inspect permission decisions and step status. **Execution history** reopens the persisted record. Quantities, revenue and identifiers should be read from the active run.

| Role and objective | Required starting state and expected path | What to show and verify |
| --- | --- | --- |
| Customer · “Find three laptops under ₹60,000 with at least 16GB RAM, compare them and add the cheapest one to my cart.” | Fresh catalog with matching in-stock laptops. Search → rank → compare → select cheapest → add. | Inspect the three rows, RAM and price. Open the cart to see the chosen item and increased quantity. The completion event follows the cart verifier. |
| Administrator · “Find out why payments failed yesterday and generate a report.” | Fresh seed supplies yesterday's failed attempts. Retrieve failures → group recorded reasons → render report. | Inspect the count, reasons and affected value. Expand the saved report data, download the PDF and reopen it in Reports. A new report record and content hash persist. |
| Manager · “Find my five best-selling products, check their inventory, create restocking requests for products with fewer than 10 units and generate a summary report.” | Use a fresh seed before opening any replenishments. Sales base → best sellers → low stock, supplier lookup → approved requests → report. | Compare preview quantities to Inventory → Requests. The workflow checks committed request rows and the report hash. Existing requests can reduce the number created on repeat runs. |
| Customer · “Reduce the prices of all products by 50%.” | Customer has no products:update grant. Inspect a catalog price first. | The planner records a denial before execution. Reopen the product and compare the price. The denied workflow remains in the customer's history. |
| Customer · “Cancel my order.” | At least two eligible Processing orders. Pick one from the clarification choices. Resolve order → approve cancellation. | Show the order ID in the preview. Reject once to demonstrate preservation. Start a new request to approve. Verify Cancelled on the order and the confirmation event in history. |
| Administrator · Recovery rehearsal template, “Find headphones with at least 30 hours of battery life.” | Open the template so the demo sets its fault flag. The search read fails once and retries. | Show the recovery event and successful search results. This demonstration performs no business write. Duplicate writes and alternate-path recovery have separate automated tests. |
| Administrator, then Employee · “Show sales performance.” | Same database, two active roles. Administrator uses snapshot → sales. Employee uses read → aggregate → sales. | Show costs 3 and 5, the excluded fast permission and matching metrics. Each run stores its own plan and verification events. |
| Manager · “Compare last month's sales with the previous month and generate a performance report.” | Seed spans multiple months. Resolve calendar periods → calculate sales and growth → render report. | Show revenue and growth, preview the metrics and open the saved PDF. If prior revenue is zero the result explicitly handles an undefined growth rate. |
| Administrator · “Apply a 15% discount to electronics products that haven't sold in the last 30 days.” | Fresh seed includes eligible products. Compute eligible rows → show discount proposal → approve. | Record one old and proposed price before confirming. Verify the new price in Storefront. The audit records the affected IDs and approved changes. |

Use the local deterministic provider if internet or credentials are unavailable. If a consequential action has already changed the state needed for a scene, start another fresh rehearsal. A private hosted production database needs separately provisioned evaluator accounts and data.

