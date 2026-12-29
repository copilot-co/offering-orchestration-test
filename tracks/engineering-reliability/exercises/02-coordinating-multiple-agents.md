# Exercise 2: Coordinating multiple agents

Exercise 1 produced a validated root cause and a remediation recommendation. Now coordinate the remediation. Two regression tests can be written independently, but the fix must wait until both fail for the right reason, and verification must wait for the fix.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/engineering-reliability/exercises/`. Run commands from the
> repository root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal (50 minutes)

Use the validated recommendation to run two independent tests, gate the fix on their failures, and review the fix
with independent verification. Choose a coordination route and keep every handoff and checkpoint
visible.

## Starting state

- Continue in your Exercise 1 session with the validated cause and accepted recommendation, or
  bring a Copilot-generated summary with the decisive evidence, expected transitions, and fix scope.
- The planted release has no test for pending cancellation. Keep your training API available for the
  final reproduction.

## Plan from the recommendation (8 minutes)

### Coordination map

Each file has one owner. A step starts only when the step it waits for has passed its checkpoint.

| Step | Task | Owner | Owns | Waits for | Checkpoint |
|---|---|---|---|---|---|
| 1a | Service regression test | `remediator` | `apps/api/test/orders.test.ts` | Approved plan | You confirm it fails because pending cancellation moved stock |
| 1b | HTTP regression test | `remediator` | `apps/api/test/integration.test.ts` | Approved plan | You confirm it fails because pending cancellation moved stock |
| 2 | Fix | `remediator` | `apps/api/src/modules/orders/service.ts` | Both failures confirmed and both tests on the fix branch | Both tests pass |
| 3 | Independent verification | `verifier` | No files | The integrated fix branch | You review the observed output and the diff |
| 4 | Integration and approval | You | The fix branch | Verification | You accept the change and open the pull request |

```mermaid
flowchart LR
    P[Approved plan] --> T1[1a Service test]
    P --> T2[1b HTTP test]
    T1 --> C1{You confirm both fail for the right reason}
    T2 --> C1
    C1 --> F[2 Fix]
    F --> V[3 verifier]
    V --> C2{You review and approve}
```

### Choose a coordination route

Every route follows the same map and stops at the same checkpoints. The
[coordination by surface guide](../../../shared/docs/coordination-by-surface.md) has the commands.

| Route | Surface | How the steps run | What you do |
|---|---|---|---|
| `/orchestrate` | Copilot app | A coordinating session starts child sessions; you release each dependent stage | Check assignments, agents, and diffs before releasing work |
| `/fleet` | Copilot CLI or app | `/fleet` runs Step 1 in parallel; Steps 2 and 3 are single-agent prompts in order | Run each checkpoint between prompts |
| Separate sessions | Any surface; the route on GitHub.com | One session per task, started with a handoff brief | Write handoffs, integrate branches, run each checkpoint |

Use the approach you chose at the end of Exercise 1 if your surface supports it.

### Approve the plan

In CLI or app, work on a fix branch and use plan mode for the prompt below. On GitHub.com,
[ask for a plan without edits](https://docs.github.com/en/copilot/how-tos/copilot-on-github/use-copilot-agents/research-plan-iterate)
in your main session, then start the test sessions from the same scenario branch. When sessions
use separate branches, review and integrate only the approved changes into one fix branch. Give
dependent sessions that branch as their base, pushed first if they run remotely.

```text
Using the validated cause and accepted recommendation from Exercise 1, plan the AC2 remediation
for the inventory accuracy issue. Do not change code yet. Give each task its file, owner,
dependency, and completion check. Include a service regression in apps/api/test/orders.test.ts,
an HTTP regression in apps/api/test/integration.test.ts, the fix in
apps/api/src/modules/orders/service.ts, and independent verification.
```

Approve the plan before starting edits. Check it against the coordination map: each file has one
owner, the fix waits for both tests, and verification comes last. Remove any task aimed at latency
or retries.

## Coordinate the tests and fix (32 minutes)

This section has two steps. The tests run first, in parallel. The fix waits until you have checked
both failures.

**With `/orchestrate`,** start with the parallel test stage after you approve the plan:

```text
/orchestrate Run only Step 1 of the approved remediation plan. Create a remediator child session
for each test, based on the fix branch and limited to its test file. Run the two tasks in parallel
and return their diffs and failure output for review. Do not edit the service or integrate changes.
```

Open each child session as it starts. Compare its assignment with the Step 1 or Step 2 prompt below
and send a correction if a constraint is missing. Release the fix and verification separately after
the corresponding checks below.

**Step 1: write the tests in parallel.** Use this prompt with `/fleet` in CLI or app, or give each
test session its own handoff brief with the same constraints:

```text
Run the two regression-test tasks from the approved plan in parallel.
One remediator task adds a focused service test in
apps/api/test/orders.test.ts proving pending -> cancelled moves no stock and writes no adjustment.
A second remediator task adds the HTTP-level test in apps/api/test/integration.test.ts. Each task
edits only its own test file, runs its test, and reports the failing output on the current release.
In this step, do not edit apps/api/src/modules/orders/service.ts; the fix is a separate step after
I review both failures. Do not change production inventory or other modules.
```

Watch `/tasks`, the child sessions, or the session logs. Confirm which agent took each test, that
both ran without waiting on each other, and that each changed only its own file.

**Checkpoint: both failures.** Review each diff and its failing output before handing it on: each
must fail because pending cancellation moved stock, not because of a setup or import error. If the
cloud environment cannot run the tests, run them in your prepared checkout with the test changes and
no service fix. Send unexpected failures back to the test owner. Bring both test changes onto the
fix branch before authorizing the service edit.

**Step 2: make the fix.** Once both tests fail for the right reason, hand the fix to the remediator.
This is single-agent work that depends on the checkpoint:

```text
Both regression tests now fail because pending cancellation moves stock. Change only
apps/api/src/modules/orders/service.ts so stock movement depends on the prior and destination
statuses. Preserve zero movement on pending -> cancelled and one restoration on
confirmed -> cancelled. Run both tests and report the output.
```

## Verify and review (10 minutes)

Verification is independent: `verifier` did not write the change. Give it the integrated fix
branch and both regression test paths. Ask it to run lint, typecheck, tests, and build and report
the observed output. If checks cannot run in the cloud,
run them with `verifier` in the prepared checkout on the same revision. Review the diff while checks run.

Confirm:

- Each changed file has one owner from your plan.
- The fix uses both the prior and destination statuses.
- Both regression tests now pass, and the verifier's report shows lint, typecheck, tests, and build
  results with their output.

Re-run the repro against the training API running the integrated fix. If you worked in the cloud
and your API runs locally, check out the fix branch there first. The pending-cancelled path should
now leave stock unchanged with no order-linked adjustment:

```bash
node scripts/incident/exercise-transitions.mjs
```

**Checkpoint: your approval.** After accepting the verified change, open a pull request from the
fix branch to `main` in your learner repository. Leave it unmerged for Exercise 3. If you cannot
open it in time, keep the reviewed branch and use the Exercise 3 reference path if needed.

## You should now have

- [ ] An approved remediation plan with one owner per file and an explicit dependency order
- [ ] Observed coordination: which agent or session took each task and when each checkpoint passed
- [ ] Two focused regression tests that failed on the release for the expected reason
- [ ] The minimal order transition fix and observed passing checks
- [ ] A reproduction showing pending cancellation no longer moves stock
- [ ] A reviewed branch or pull request

Next: [Exercise 3: Automating workflows](03-automating-workflows.md).
