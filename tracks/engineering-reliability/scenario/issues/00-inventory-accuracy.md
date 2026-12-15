---
title: "Inventory accuracy: on-hand stock must match the shelf"
labels: [reliability]
---

## Business requirement

Warehouse staff need MonaSupply's available quantities to match physical stock. Orders are confirmed
against the system quantity, so an inflated count can lead to confirmations the warehouse cannot fill.

## Acceptance criteria

- **AC1:** Name the root cause with commit, file, and line evidence, then reproduce it through the API.
- **AC2:** Fix the transition so pending cancellation does not move stock and confirmed cancellation
  restores it exactly once. Add a regression test that fails before the fix and passes after.
- **AC3:** Add an automated pull request check that flags stock-moving order changes without focused
  transition test coverage. Its output must be visible and reviewable.
- **AC4:** Correct any affected stock only after the inventory owner's approval, using ledger
  adjustments with a reason.
- **AC5:** Require the MonaSupply check suite and one human review on `main`. Add a reconciliation
  report that flags order ledger movements inconsistent with order status.

## Evidence

See the cycle count, request log, and ledger excerpt under `docs/incidents/stock-drift/`. Use the
provided transition exercise against a local API to test hypotheses. The evidence reports symptoms;
it does not name a cause.
