# Feature Delivery: facilitator key

## Dependency and ownership key

The shared contract is a gating dependency for the API and web components. Assign one owner to
`packages/contracts/`; parallel agents should not write the same shared types.

The Purchasing module owns suppliers, purchase orders, and purchase order lines. It must not write
Inventory's tables. Inventory owns its ledger schema and stock adjustment interface. Adding a
purchase-order reference to the inventory ledger is an Inventory-owned schema change, with
appropriate `readsTables` declarations and migration tests.

## Exercise 1 reference

Exercise 1 ends with validated dependencies and an implementation plan in
`docs/coordination/handoff.md`, and no code changes. The requirements analyst, Exercise 2, and
Exercise 4 read that file; learners write nothing else. Implementation belongs to Exercise 2.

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

### 1C stages and approach

| Stage | Task | Owner | Depends on |
|---|---|---|---|
| Architectural analysis | Contract changes and consumers | `contracts-steward` | Brief and issues |
| Architectural analysis | API module, schema, Inventory boundary | `api-builder` | Brief and issues |
| Architectural analysis | Web views, navigation, test approach | `web-builder` | Brief and issues |
| Dependency identification | Reconcile, follow up, validate | Learner, `verifier` | All three reports |
| Implementation planning | Plan in plan mode, coverage check | Learner, `requirements-analyst` | Validated dependencies |

The three analysis tasks are independent only because they are read-only. `/fleet` fits stage 1.
Stages 2 and 3 are sequential. The same work items become dependent in Exercise 2, where the
contract gates the API and web.

### Expected reconciliation

Learners review this in the `/fleet` output; they do not copy it into a file. The rejected proposals
and their evidence belong in `handoff.md`, because Exercise 2 checks proposals against them.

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

Learners plan the contract and API rows in detail, list AC4 as held, and mark AC6 as a stretch. The
full table is the reference for what Exercises 2, 4, and 5 build on.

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

The validation commands in the guide print the lines above, and `migrations.test.ts` passes (8
tests) on v1.0.0. The `requirements-analyst` check should find AC4 held on the receiving policy and
AC6 marked as a stretch; any plan item that picks a receipt policy is removed.

### 1B discussion

Lead this as a group discussion; learners write nothing. Ask them to point to their session history,
`/tasks` view, `/usage` figures, and follow-ups. Good answers to the first question name the work
that needed no specialist, such as restating the acceptance criteria and naming affected modules,
and note what that view tends to miss: the web display of `orderId` and the migration order.
Specialists add breadth across three code areas, and reconciliation catches the `order_id` shortcut.
For Exercise 2, expect the contract first, then the API, with the web view as a stretch and the
Inventory change held for its owner.

## Policy conflict

The feature brief assumes full receipt; warehouse issue 05 reports partial deliveries. There is no
single correct answer. Accept full-only, partial quantities, or receive-and-close-short if learners
record the accountable owner, state transitions, ledger effects, retry and over-receipt behavior,
and correction process before implementation.

Agents can map tradeoffs, but cannot select policy. Exercise 4 ends at an approved receiving plan
that follows the recorded decision; no learner builds receiving.

## Verification

Expect service and HTTP tests for supplier validation, purchase order totals in cents, status
transitions, and transaction rollback. Expect a Purchasing component test only from learners who
complete the Exercise 2 stretch. The v1.0.0 web package has Vitest and `react-dom/server` but no DOM
testing library, so a focused `renderToStaticMarkup` test avoids a dependency addition. Check that the view uses shared types and
the existing API client.

For Exercise 5, require a human-defined reorder quantity rule, low-stock boundary tests, operator
confirmation, and evidence that existing stock and purchase order flows remain correct.
