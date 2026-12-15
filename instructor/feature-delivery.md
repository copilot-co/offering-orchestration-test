# Feature Delivery: facilitator key

## Dependency and ownership key

The shared contract is a gating dependency for the API and web components. Assign one owner to
`packages/contracts/`; parallel agents should not write the same shared types.

The Purchasing module owns suppliers, purchase orders, and purchase order lines. It must not write
Inventory's tables. Inventory owns its ledger schema and stock adjustment interface. Adding a
purchase-order reference to the inventory ledger is an Inventory-owned schema change, with
appropriate `readsTables` declarations and migration tests.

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
