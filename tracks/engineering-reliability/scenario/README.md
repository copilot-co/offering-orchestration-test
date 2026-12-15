# Instructor notes: Engineering Reliability scenario

This file is intentionally excluded from learner repositories.

## Scenario intent

The faulty release changes the stock direction calculation to depend only on the destination status.
That makes pending-to-cancelled restore stock that was never deducted. It writes positive
order-linked adjustments without matching confirmation deductions.

The slow `GET /api/orders` request and double-click retries are plausible distractions, not the cause.
The second cancel correctly returns 409. Learners should test hypotheses with the API repro script and
compare ledger movement with the order state rules.

## Expected outcome

The fix must preserve all four transition rules:

| Transition | Expected stock movement |
|---|---|
| pending -> confirmed | Deduct each line once |
| pending -> cancelled | None |
| confirmed -> cancelled | Restore each line once |
| confirmed -> fulfilled | None |

Restore the two removed pending-cancellation tests or equivalent focused coverage. The faulty
release is set up to pass CI; after the fix, the full checks should pass. Do not have the exercise
apply production corrections. Exercise 4 ends at an owner-approved decision and a reviewed,
unexecuted plan, unless the instructor has approved a synthetic local correction demonstration.

## Exercise 1 conflict

The incident investigator can over-weight slow reads and repeated requests. The ledger auditor
reproduction should show a positive movement on pending cancellation, while the production evidence
alone is incomplete. Ask learners to state which claims are observed, which are hypotheses, and which
additional evidence would disprove the retry explanation. Exercise 2 starts from the validated
finding and does not repeat this investigation.

## Exercise 5 extension

There is a module ownership choice for a reconciliation report. Orders owns order state and lines;
Inventory owns adjustment rows. Learners should propose a read-only service boundary and test the
report against pending, confirmed, fulfilled, and cancelled orders. A cross-module SQL read must be
registered and agreed by the owning module.
