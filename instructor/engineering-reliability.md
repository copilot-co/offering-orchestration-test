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
- The local API reproduction is the decisive evidence. `scripts/incident/exercise-transitions.mjs`
  compares all transition paths against the README rules and prints stock and order-linked ledger
  entries.

## Exercise 1 reference

Exercise 1 ends with a validated root cause, an accepted remediation recommendation, and no code
changes. The fix belongs to Exercise 2.

### 1A meet your team

| Agent | Expected observation |
|---|---|
| `incident-investigator` | Reads artifacts, history, and source. Its `edit` tool exceeds an evidence role; learners note it and fix it in Exercise 4. |
| `ledger-auditor` | Needs a running API, which the learner starts. Overlaps with the investigator on reading README rules, which is acceptable because their evidence differs. |
| `remediator` | Used in 1C stage 3 in recommend-only mode. It has `edit` and `execute`, so only its instruction and the prompt keep it from changing code. Starting it before the cause is validated is a coordination error. |
| `verifier` | Read-only. Can validate cited commands for 1C. |

The coordinator (the learner) reconciles reports using `coordinate-investigation`. No agent owns
production stock correction; issue 05 assigns it to the inventory owner. No refinement is required.
Accept one if the learner ties it to a deficiency that would block the investigation.

### 1B single-agent result

The 1B prompt is scoped to the initial failure and the incident evidence, without git history or the
running API. A good result quantifies the four SKUs (2, 6, 4, and 10 units), matches them to the
positive cancellation rows in the ledger excerpt, and notes that orders 2041, 2047, 2063, and 2072
show a cancel with no confirm in the log window. It should treat slow reads and the 409 retry as
clues, not causes. Expected unanswered questions include:

- Did those orders move stock on cancellation without ever deducting it?
- What changed in the order lifecycle release, and when?
- Does the current code reproduce the movement, and why do tests pass?
- Is the excerpt complete, and are other orders affected?

Some agents read source anyway and find `stockDirection`. Accept it, but ask what the agent did not
reproduce or validate. Grade the quality of the questions and evidence status, not the conclusion.

### 1C stages and approach

| Stage | Task | Owner | Depends on |
|---|---|---|---|
| Evidence gathering | Rank hypotheses from evidence, release note, history, and source | `incident-investigator` | 1B questions |
| Evidence gathering | Reproduce every transition path against the API | `ledger-auditor` | Running API |
| Root-cause analysis | Reconcile, follow up, validate | Learner, `verifier` | Both reports |
| Remediation recommendation | Smallest fix, regression tests, order, scope | `remediator` | Validated cause |

Only the two evidence tasks are independent. `/fleet` fits stage 1. Stages 2 and 3 are sequential,
so running them inside the same `/fleet` without a checkpoint is a coordination error: the
remediator would recommend from unvalidated claims. Separate sessions add overhead without benefit
because there is no branch or long-lived context.

### Expected reconciliation

Observed with the fixed repro on v1.0.0 plus the scenario:

```text
pending-confirmed-fulfilled  stock 10 -> 7   rows: -3 confirmed
pending-cancelled            stock 10 -> 13  rows: +3 cancelled
pending-confirmed-cancelled  stock 10 -> 10  rows: -3 confirmed, +3 cancelled
```

| Claim | Status | Decision |
|---|---|---|
| Pending cancellation adds stock | Observed in the pending-cancelled path | Accept |
| `stockDirection(to)` ignores the prior status (`apps/api/src/modules/orders/service.ts` lines 160 and 173), introduced by commit "Order lifecycle cleanup (#118)" | Observed | Accept as root cause |
| The same commit removed the pending-cancellation tests from `orders.test.ts` and `integration.test.ts` | Observed with `git show --stat` | Accept; explains green CI |
| Slow `GET /api/orders` caused the drift | Unsupported; reads do not move stock | Reject |
| A double-click cancel restored stock twice | Contradicted; a repeated cancel returns 409 and adds no row | Reject |
| Cycle-count differences equal the positive cancellation rows (2, 6, 4, 10) | Observed | Consistent, but the excerpt is not a full ledger |
| Orders 2041, 2047, 2063, and 2072 were pending when cancelled | Inferred; the log window shows a cancel and no confirm | Keep as inference |

Open questions: the complete production ledger, affected orders outside the excerpt, and whether to
correct stock (the inventory owner, Exercise 4).

### Validation

The learner reruns the repro, finds the commit with `git log`, and opens the cited lines. `npm test`
passes on the planted release (79 API and 3 web tests). The verifier should report that as passing
because coverage was removed, not because behavior is correct.

### Expected remediation recommendation

| Item | Expected content |
|---|---|
| Change | Make stock direction depend on the prior and destination statuses in `apps/api/src/modules/orders/service.ts`, replacing the `stockDirection(to)` call at line 173 |
| Regression tests | Pending cancellation moves no stock and writes no adjustment, in `apps/api/test/orders.test.ts` and `apps/api/test/integration.test.ts`. Both fail on the release (observed when restoring the two tests the release removed: `expected 8 to be 5` and `expected 12 to be 10`) |
| Preserve | pending -> confirmed deducts once; confirmed -> cancelled restores once; confirmed -> fulfilled moves nothing |
| Order | Both tests (independent), then the fix, then verification |
| Out of scope | Latency, retry handling, and any production stock correction (inventory owner, Exercise 4) |

Reject recommendations that add retry guards, debounce the UI, or post corrective adjustments.

### Reflection

Strong reflections use the learner's own time and `/usage` figures and count which 1B questions 1C
answered. Expect 1C to use more tokens; GitHub documents that `/fleet` can consume more AI credits.
Good answers say one agent is enough to describe a failure and frame questions, and that specialists
add value when the questions need different evidence (history and a running API) that can be
gathered in parallel and checked against each other. For Exercise 2, expect either one agent or
`/fleet` with an explicit order: only the two test files are independent.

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
