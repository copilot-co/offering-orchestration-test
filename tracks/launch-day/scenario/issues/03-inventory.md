---
title: X2 launch: inventory allocation
labels: [launch]
---
Part of **Launch GOAT X2**.

Add the GOAT X2 stock allocation per warehouse to `src/inventory/inventory.ts`, as listed in
`docs/launch/x2-launch-brief.md`. `resetInventory()` must restore it.

The brief also sets a launch week purchase limit: at most 2 GOAT X2 units per order, across both
SKUs. A larger order returns 400 and reserves no stock.

Acceptance: AC2 and AC7 in the brief. Add tests that build orders with `checkout()`.
