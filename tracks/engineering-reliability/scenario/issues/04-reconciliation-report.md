---
title: "Reconciliation report: flag order movements inconsistent with order status"
labels: [reliability]
---

Build a report that identifies order-linked inventory movement inconsistent with order state.

- Pending orders should have no order-linked stock movement.
- Confirmed and fulfilled orders should have net order-linked movement of `-quantity` per line.
- Cancelled orders should have net movement of zero.
- Include the order, SKU, expected movement, observed movement, and a useful explanation.
- Do not alter ledger rows or inventory from the report. Ask for human approval before correction.

Choose the module that should own the report, explain any cross-module reads, and update
`readsTables` where required. Add focused tests and run the complete verification suite.

In Exercise 5, implement and independently verify only the cancelled-order check on supplied
test data. Other order states, report integration, and automation are optional follow-up.
