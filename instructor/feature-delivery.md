# Feature Delivery: facilitator key

## Dependency and ownership key

The shared contract is a gating dependency for the API and web components. Assign one owner to
`packages/contracts/`; parallel agents should not write the same shared types.

The Purchasing module owns suppliers, purchase orders, and purchase order lines. It must not write
Inventory's tables. Inventory owns its ledger schema and stock adjustment interface. Adding a
purchase-order reference to the inventory ledger is an Inventory-owned schema change, with
appropriate `readsTables` declarations and migration tests.

## Exercise 1 reference

Exercise 1 ends with a validated implementation plan and no code changes. Implementation belongs
to Exercise 2.

### 1A meet your team

| Agent | Expected observation |
|---|---|
| `requirements-analyst` | `edit` and `execute` exceed an analysis role. Learners note it and fix it in Exercise 4. |
| `contracts-steward`, `api-builder`, `web-builder` | Builders with `edit`. During the assessment, only the instruction and prompt keep them read-only, not their tools. |
| `verifier` | Read-only. Can validate cited lines and the boundary test. |

Gaps: no agent owns Inventory's schema and service, so the ledger reference change needs the
Inventory owner. The purchasing owner decides the receiving policy (issue 05). No refinement is
required.

### 1B single-agent result

A good result restates AC1 to AC8 as evidence, flags the brief and issue 05 conflict, and names the
affected components: a new Purchasing module, shared contracts, the Inventory service and ledger,
`app.ts` wiring, and a new web view. It leaves the receiving policy open. Common gaps: components
named only at module level, the existing `order_id` column not examined, the `moduleSchemas` order
not mentioned, and no evidence status. Expected unanswered questions include:

- Where does a receipt's purchase order reference live, and who owns that schema change?
- Which contract types change, and which API and web code consumes them?
- What order must migrations run in if Inventory references a Purchasing table?
- How is a component test written with the existing setup?

### 1C stages and approach

| Stage | Task | Owner | Depends on |
|---|---|---|---|
| Architectural analysis | Contract changes and consumers | `contracts-steward` | 1B components |
| Architectural analysis | API module, schema, Inventory boundary | `api-builder` | 1B components |
| Architectural analysis | Web views, navigation, test approach | `web-builder` | 1B components |
| Dependency identification | Reconcile, follow up, validate | Learner, `verifier` | All three reports |
| Implementation planning | Plan in plan mode, coverage check | Learner, `requirements-analyst` | Validated dependencies |

The three analysis tasks are independent only because they are read-only. `/fleet` fits stage 1.
Stages 2 and 3 are sequential. The same work items become dependent in Exercise 2, where the
contract gates the API and web.

### Expected reconciliation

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

### Validation and reflection

The validation commands in the guide print the lines above, and `migrations.test.ts` passes (8
tests) on v1.0.0. The `requirements-analyst` check should find the AC4 receive action held on the
receiving policy; any plan item that picks a receipt policy is removed.

Strong reflections use the learner's own time and `/usage` figures and count which 1B questions 1C
answered. A single agent often covers the API but misses the web display of `orderId` or the
migration order. Specialists add breadth across three code areas, and reconciliation catches the
`order_id` shortcut. For Exercise 2, expect the contract first, then API and web in parallel, with
the Inventory change held for its owner.

## Policy conflict

The feature brief assumes full receipt; warehouse issue 05 reports partial deliveries. There is no
single correct answer. Accept full-only, partial quantities, or receive-and-close-short if learners
record the accountable owner, state transitions, ledger effects, retry and over-receipt behavior,
and correction process before implementation.

Agents can map tradeoffs, but cannot select policy. Exercise 4's plan must follow the recorded
decision.

## Verification

Expect service and HTTP tests for supplier validation, purchase order totals in cents, status
transitions, transaction rollback, and receipt behavior. Expect a Purchasing component test. The
v1.0.0 web package has Vitest and `react-dom/server` but no DOM testing library, so a focused
`renderToStaticMarkup` test avoids a dependency addition. Check that the view uses shared types and
the existing API client.

For Exercise 5, require a human-defined reorder quantity rule, low-stock boundary tests, operator
confirmation, and evidence that existing stock and purchase order flows remain correct.
