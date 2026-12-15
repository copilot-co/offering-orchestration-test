# Feature Delivery: facilitator key

## Dependency and ownership key

The shared contract is a gating dependency for the API and web components. Assign one owner to
`packages/contracts/`; parallel agents should not write the same shared types.

The Purchasing module owns suppliers, purchase orders, and purchase order lines. It must not write
Inventory's tables. Inventory owns its ledger schema and stock adjustment interface. Adding a
purchase-order reference to the inventory ledger is an Inventory-owned schema change, with
appropriate `readsTables` declarations and migration tests.

## Exercise 1 reference

Exercise 1 ends with validated dependencies and a scoped plan in the session, with no code changes
or handoff file. Exercise 2 uses the session or a Copilot summary. Exercise 4 can use the proposed
Inventory interface and its owner from the same context. Implementation belongs to Exercise 2.

### 1A meet your team

| Agent | Expected observation |
|---|---|
| `requirements-analyst` | `edit` and `execute` exceed an analysis role. Learners may spot it, and Exercise 4 fixes it. |
| `contracts-steward`, `api-builder`, `web-builder` | Builders with `edit`. During the assessment, only the instruction and prompt keep them read-only, not their tools. |
| `verifier` | Read-only. Can validate cited lines and the boundary test. |

Gaps: no agent owns Inventory's schema and service, so the ledger reference change needs the
Inventory owner. The purchasing owner decides the receiving policy (issue 05). The three
architecture analyses are independent while read-only; dependency validation waits for all three, and
the plan waits for validated dependencies. No refinement is required.

### 1B stages and approach

| Stage | Task | Owner | Depends on |
|---|---|---|---|
| Architectural analysis | Contract changes and consumers | `contracts-steward` | Brief and issues |
| Architectural analysis | API module, schema, Inventory boundary | `api-builder` | Brief and issues |
| Architectural analysis | Web views, navigation, test approach | `web-builder` | Brief and issues |
| Dependency identification | Reconcile, follow up, validate | Learner, `verifier` | All three reports |
| Implementation planning | Plan in plan mode, scope check against the brief | Learner | Validated dependencies |

The three analysis tasks are independent only because they are read-only. `/fleet` fits stage 1
in CLI or app; on the web, learners coordinate separate cloud sessions themselves.
Stages 2 and 3 are sequential. The same work items become dependent in Exercise 2, where the
contract gates the API and web.

### Expected reconciliation

Learners reconcile this in the session. Keep rejected proposals and the decisive evidence in
context so learners can check the Exercise 2 plan against them.

| Claim | Evidence | Decision |
|---|---|---|
| Store the purchase order id in `inventory_adjustments.order_id` | `order_id INTEGER REFERENCES orders(id)` (inventory `migrations.ts` line 24); `foreign_keys = ON` (`db.ts` line 72); `Inventory.tsx` line 70 links `orderId` to `#orders/` | Reject: fails the foreign key or links the wrong record |
| Purchasing inserts into `inventory_adjustments` | AC4, AC5, and the boundary test in `migrations.test.ts` | Reject |
| Record the purchase order only in the reason text | Not an auditable reference under AC4 | Reject or flag |
| An agent recommends a receiving policy | Policy belongs to the purchasing owner | Remove from findings |
| Add a DOM testing library for the component test | AC7 asks for the existing setup; v1.0.0 has Vitest and `react-dom` only | Decision for the maintainer |

Blocking decisions and owners: contract acceptance (reviewer), Inventory schema and interface
(Inventory owner), receiving policy (purchasing owner), any new test dependency (maintainer).

### Expected implementation plan

Learners plan only the contract and supplier-to-draft API path (parts of AC1 and AC2, within AC5,
with focused AC7 tests). The full table is reference material. List and detail endpoints, status
transitions, receiving, and web delivery are outside the timed build.

| Acceptance criterion | Work item | Owner | Files | Depends on |
|---|---|---|---|---|
| AC1 to AC3, AC5 | Shared supplier and purchase order types | `contracts-steward` | `packages/contracts/src/index.ts` | Approved criteria |
| AC1 to AC3, AC5 | Purchasing module, `purchasing/001-...` migrations, service, routes | `api-builder` | New `apps/api/src/modules/purchasing/`, `apps/api/src/app.ts`, `moduleSchemas` in `apps/api/src/db.ts` | Accepted contract |
| AC4 | Purchase order reference on inventory adjustments | Inventory owner (a person) | New `inventory/002-...` migration, `StockChange` in `apps/api/src/modules/inventory/contract.ts`, Inventory service insert, `InventoryAdjustment` in contracts | Receiving policy, Purchasing tables |
| AC4 | Receive action | `api-builder` | Purchasing service | Receiving policy and the Inventory interface |
| AC6 | Purchasing view, navigation, API client | `web-builder` | New view, `apps/web/src/App.tsx`, `apps/web/src/api.ts` | Accepted contract and API |
| AC7 | Service, HTTP, and component tests | Each builder | Test files beside their code | Their work items |

If Inventory's new column references `purchase_orders`, Inventory must list `purchasing` in
`dependsOn`, and `moduleSchemas` must register Purchasing before Inventory. `validateModuleSchemas`
rejects the reverse order.

### Validation

The source checks in Exercise 1 establish the dependency. Exercise 2 runs the migration-boundary
tests, which pass on v1.0.0. Check that the plan does not pick a receiving policy or assign
Inventory's schema to Purchasing.

### 1C discussion

Lead this as a group discussion; learners write nothing. Ask them to point to their session history,
task activity, and follow-ups. Usage figures are optional. Good answers to the first question name the work
that needed no specialist, such as restating the acceptance criteria and naming affected modules,
and note what that view tends to miss: the web display of `orderId` and the migration order.
Specialists add breadth across three code areas, and reconciliation catches the `order_id` shortcut.
For Exercise 2, expect the contract first, then the supplier-to-draft API, then independent test
tasks. Hold the Inventory change for its owner.

## Policy conflict

The feature brief assumes full receipt; warehouse issue 05 reports partial deliveries. There is no
single correct answer. Accept full-only, partial quantities, or receive-and-close-short if learners
record the accountable owner, state transitions, ledger effects, retry and over-receipt behavior,
and correction process before implementation.

Agents can map tradeoffs, but cannot select policy. Exercise 4 ends at an approved receiving plan
that follows the recorded decision; no learner builds receiving.

## Verification

Expect focused service and HTTP tests for the supplier-to-draft path, including totals or input
validation. For the optional web follow-up, expect a Purchasing component test. The v1.0.0 web
package has Vitest and `react-dom/server` but no DOM
testing library, so a focused `renderToStaticMarkup` test avoids a dependency addition. Check that the view uses shared types and
the existing API client.

For Exercise 5, require a human-defined reorder quantity rule and focused threshold coverage.
Operator confirmation belongs in the design; the full flow and integration checks are follow-up.
