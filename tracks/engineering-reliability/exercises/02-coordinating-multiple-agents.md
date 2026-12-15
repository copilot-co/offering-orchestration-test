# Exercise 2: Coordinating multiple agents

Exercise 1 produced a validated root cause and a remediation recommendation. Now coordinate the
remediation. Two regression tests can be written independently, but the fix must wait until both
fail for the right reason, and verification must wait for the fix.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/engineering-reliability/exercises/`. Run commands from the
> repository root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal

| Part | You will | Evidence |
|---|---|---|
| 2A Plan from the recommendation | Turn the accepted recommendation into ordered tasks with one owner per file | A remediation plan |
| 2B Coordinate tests and fix | Run independent test work in parallel, then the dependent fix | Two regression tests that fail first, then a minimal fix |
| 2C Verify and review | Check the result independently of the agents that built it | Passing app checks and a reviewed branch or pull request |

## Starting state

- Exercise 1's `docs/coordination/multi-agent-finding.md` names a validated root cause and an
  accepted remediation recommendation. `docs/coordination/decision-record.md` names your
  coordination approach. Both are committed.
- MonaSupply runs locally. The planted release has no test for pending cancellation.

## 2A: Plan from the recommendation

1. Start a branch for the fix.
2. In Copilot CLI, press <kbd>Shift</kbd>+<kbd>Tab</kbd> to switch to plan mode and ask:

   ```text
   Using the validated cause and accepted remediation recommendation in
   docs/coordination/multi-agent-finding.md, plan the remediation for AC2 of the inventory accuracy
   issue. Do not change code yet. List each task, the one file it changes, its owner, what it
   depends on, and its evidence of completion. Include a service-level
   regression test in apps/api/test/orders.test.ts, an HTTP-level regression test in
   apps/api/test/integration.test.ts, the fix in apps/api/src/modules/orders/service.ts, and
   independent verification.
   ```

3. Review the plan against the recommendation and record it in `docs/coordination/remediation-plan.md`:

   | Task | Owner | File | Depends on | Can run in parallel with | Evidence of completion |
   |---|---|---|---|---|---|
   | | | | | | |

Check that no two tasks change the same file, that the fix depends on both tests, and that
verification comes last. Remove any task aimed at latency or retries; Exercise 1 ruled those out.
Adapt the coordination approach you chose in Exercise 1 if the plan shows a better fit.

## 2B: Coordinate tests and fix

Adapt this prompt to your plan:

```text
/fleet Implement docs/coordination/remediation-plan.md in dependency order.
Step 1, in parallel: one @remediator task adds a focused service test in
apps/api/test/orders.test.ts proving pending -> cancelled moves no stock and writes no adjustment.
A second @remediator task adds the HTTP-level test in apps/api/test/integration.test.ts. Each task
edits only its own file, runs its test, and reports the failing output on the current release.
Step 2, only after both tests fail for that reason: @remediator changes only
apps/api/src/modules/orders/service.ts so stock movement depends on the prior and destination
statuses. Preserve pending -> cancelled with no movement and confirmed -> cancelled with one
restoration.
Step 3: @verifier runs lint, typecheck, tests, and build and reports exact results.
Do not change production inventory or other modules.
```

Use `/tasks` to confirm that step 1 ran in parallel and that step 2 waited. Before accepting the
handoff to step 2, read both failure messages. Each test must fail because pending cancellation moved
stock, not because of a setup or import error. If either fails for another reason, send it back.

## 2C: Verify and review

Review the diff. Confirm:

- Each changed file has one owner from your plan.
- The fix uses both the prior and destination statuses.
- Both regression tests now pass, and the verifier's report shows lint, typecheck, tests, and build
  results with their output.

Re-run the repro against your running API. The pending-cancelled path should now leave stock
unchanged with no order-linked adjustment:

```bash
node scripts/incident/exercise-transitions.mjs
```

If you use `/orchestrate` or separate worktrees instead of `/fleet`, keep the same order: tests
before the fix, verification last. Open a pull request or keep a reviewed branch for Exercise 3.

## You should now have

- [ ] A remediation plan with one owner per file and an explicit dependency order
- [ ] Two focused regression tests that failed on the release for the expected reason
- [ ] The minimal order transition fix and a passing verification report
- [ ] A reproduction showing pending cancellation no longer moves stock
- [ ] A reviewed branch or pull request

Next: [Exercise 3: Automating workflows](03-automating-workflows.md).
