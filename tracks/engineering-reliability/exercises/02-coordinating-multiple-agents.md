# Exercise 2: Coordinating multiple agents

Exercise 1 produced a validated root cause and a remediation recommendation. Now coordinate the remediation. Two regression tests can be written independently, but the fix must wait until both fail for the right reason, and verification must wait for the fix.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/engineering-reliability/exercises/`. Run commands from the
> repository root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal (35 minutes)

Use the handoff to run two independent tests, gate the fix on their failures, and review the fix
with independent verification.

## Starting state

- Exercise 1's committed `docs/coordination/handoff.md` contains the validated cause and accepted
  remediation recommendation.
- MonaSupply runs locally. The planted release has no test for pending cancellation.

## Plan from the recommendation (5 minutes)

1. Start a branch for the fix.
2. In Copilot CLI, press <kbd>Shift</kbd>+<kbd>Tab</kbd> to switch to plan mode and ask:

   ```text
   Using the validated cause and accepted remediation recommendation in
   docs/coordination/handoff.md, plan the remediation for AC2 of the inventory accuracy
   issue. Do not change code yet. List each task, the one file it changes, its owner, what it
   depends on, and its evidence of completion. Include a service-level
   regression test in apps/api/test/orders.test.ts, an HTTP-level regression test in
   apps/api/test/integration.test.ts, the fix in apps/api/src/modules/orders/service.ts, and
   independent verification.
   ```

3. Review the plan against the recommendation before you approve it. The approved plan stays in
   your session for implementation.

Check that no two tasks change the same file, that the fix depends on both tests, and that verification comes last. Remove any task aimed at latency or retries; Exercise 1 ruled those out. Adapt the coordination approach you chose in Exercise 1 if the plan shows a better fit.

## Coordinate the tests and fix (22 minutes)

This section has two steps. The tests run first, in parallel. The fix waits until you have checked
both failures.

**Step 1: write the tests in parallel.** Adapt this prompt to your plan:

```text
/fleet Run the two regression-test tasks from the approved plan in parallel.
One @remediator task adds a focused service test in
apps/api/test/orders.test.ts proving pending -> cancelled moves no stock and writes no adjustment.
A second @remediator task adds the HTTP-level test in apps/api/test/integration.test.ts. Each task
edits only its own test file, runs its test, and reports the failing output on the current release.
In this step, do not edit apps/api/src/modules/orders/service.ts; the fix is a separate step after
I review both failures. Do not change production inventory or other modules.
```

Use `/tasks` to confirm the tests ran in parallel. Read both failures: each must fail because
pending cancellation moved stock, not because of a setup or import error. If either fails for
another reason, send it back before moving on.

**Step 2: make the fix.** Once both tests fail for the right reason, hand the fix to the remediator:

```text
@remediator Both regression tests now fail because pending cancellation moves stock. Change only
apps/api/src/modules/orders/service.ts so stock movement depends on the prior and destination
statuses. Preserve zero movement on pending -> cancelled and one restoration on
confirmed -> cancelled. Run both tests and report the output.
```

## Verify and review (8 minutes)

Ask `@verifier` to run lint, typecheck, tests, and build and report the results. Review the diff while
checks run.

Confirm:

- Each changed file has one owner from your plan.
- The fix uses both the prior and destination statuses.
- Both regression tests now pass, and the verifier's report shows lint, typecheck, tests, and build
  results with their output.

Re-run the repro against your running API. The pending-cancelled path should now leave stock
unchanged with no order-linked adjustment:

```bash
node scripts/incident/exercise-transitions.mjs
```

If you use separate sessions, give each its task and point it to `docs/coordination/handoff.md`.
Keep the same order. Open a pull request or keep a reviewed branch for Exercise 3.

## You should now have

- [ ] An approved remediation plan with one owner per file and an explicit dependency order
- [ ] Two focused regression tests that failed on the release for the expected reason
- [ ] The minimal order transition fix and a passing verification report
- [ ] A reproduction showing pending cancellation no longer moves stock
- [ ] A reviewed branch or pull request

Next: [Exercise 3: Automating workflows](03-automating-workflows.md).
