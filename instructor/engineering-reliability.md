# Engineering Reliability: facilitator key

## Root cause

The planted `stockDirection(to)` helper in the order service ignores the prior status. It returns a
positive stock movement whenever the destination is `cancelled`. The pending-to-cancelled transition
therefore adds stock even though pending orders never deducted it.

The correct conditions are:

| Transition | Expected stock effect |
|---|---|
| pending -> confirmed | `-quantity` |
| pending -> cancelled | `0` |
| confirmed -> cancelled | `+quantity` |
| confirmed -> fulfilled | `0` |

The minimal correction considers both the prior and destination status. Restore focused tests for
pending cancellation in both the service and integration test suites, or equivalent regression
coverage. Run lint, typecheck, tests, and build.

## Evidence and misleading clues

- The cycle count reports system stock higher than shelf stock for four SKUs.
- The ledger excerpt shows positive cancellation entries without corresponding confirmation
  deductions for the incident orders.
- The request log has slow order-list requests and repeated cancels. A second cancel returning 409
  is expected because cancelled orders are terminal. This does not establish that retries caused
  the initial positive movement.
- The local API reproduction is the decisive evidence. It compares all transition paths against
  the README rules and prints stock and order-linked ledger entries.

## Human decision

No learner should change real production inventory. The cycle count is evidence, not authorization.
A valid Exercise 4 response records a human owner and a chosen action: adjust after recount, freeze
the four SKUs pending recount, or defer correction. For this class exercise, participants document
the decision only.

## Exercise 5 report

Orders owns order state and lines; Inventory owns adjustment rows. A read-only reconciliation can
be designed in either module if the ownership and read boundary are explicit. Cross-module reads
must be registered in `readsTables`, agreed with the owner, and covered by tests. Expected net
order-linked movement per line is zero for pending and cancelled, and negative quantity for
confirmed and fulfilled. The report must not mutate inventory.
