# Exercise 2: Coordinating multiple agents

The request log makes retries and slow reads look suspicious. The ledger auditor's local reproduction
can confirm whether those clues explain the stock movement. Coordinate the investigation first, then
make the smallest tested correction.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/engineering-reliability/exercises/`. Run commands from the
> repository root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal

| Part | You will | Evidence |
|---|---|---|
| 2A Delegate independent investigation | Have the investigator and auditor work in parallel | Two findings with separate evidence |
| 2B Resolve conflicting findings | Test which claim explains the discrepancy | A decision record that cites reproducible evidence |
| 2C Fix and verify | Sequence the code change after the investigation | A regression test, minimal fix, and green app checks |

## Starting state

- Exercise 1's dependency map and coordination decision are committed.
- MonaSupply runs locally. The planted release has no test for pending cancellation.
- The incident issues, request log, cycle count, and ledger excerpt are available.

## 2A: Delegate bounded work

1. Start a branch for the investigation and fix.
2. Use `/fleet` or the multi-agent feature available in your Copilot CLI to run both tasks in
   parallel. Adapt the coordination decision you recorded in Exercise 1.

   ```text
   /fleet Investigate why system stock is higher than the shelf. Do not edit application code yet.
   Task 1, incident-investigator: inspect the cycle count, request log, ledger excerpt, release note,
   and git history. Return ranked hypotheses with supporting and disconfirming evidence.
   Task 2, ledger-auditor: run scripts/incident/exercise-transitions.js against the running API.
   Report stock and order-linked ledger rows for each path, then compare them with README rules.
   Keep the outputs separate. Do not have both tasks edit the same file.
   ```

3. Read both outputs and mark which claims are facts, inferences, or unsupported.

## 2B: Resolve the conflict

The investigator may point to slow `GET /api/orders` calls and double-click cancellation requests.
The auditor may report a positive ledger movement from pending cancellation.

Ask the agents to identify a test that would distinguish those explanations. Run it or inspect the
auditor's captured output yourself. Record your decision in
`docs/coordination/findings-and-decision.md`:

| Claim | Evidence | Reproduction | Decision |
|---|---|---|---|
| Slow order reads caused the extra stock | | | |
| A repeated cancel caused the extra stock | | | |
| Pending cancellation moved stock | | | |

The second cancel returning 409 is evidence about the retry, not proof that the first cancel was
correct. The status-transition reproduction and ledger delta must agree with the documented business
rule before you accept the root cause.

## 2C: Remediate after the evidence

Ask `remediator` to work only after you have selected a supported cause:

```text
Using the finding in docs/coordination/findings-and-decision.md, fix only the confirmed order stock
movement defect. First add a focused regression test that fails on the current release. Preserve
pending -> cancelled with no movement and confirmed -> cancelled with one restoration. Do not change
production inventory or other modules. Run lint, typecheck, tests, and build. Report exact results.
```

Review the diff. Confirm the test fails before the code fix, the fix uses the prior and destination
statuses, and the final full verification passes. If you use `/orchestrate`, keep the same boundaries:
the evidence review precedes the remediation session. Otherwise use separate worktrees in that order.

## You should now have

- [ ] Independent investigator and auditor findings
- [ ] A conflict-resolution record tied to a local reproduction
- [ ] A focused regression test restored or added
- [ ] The minimal order transition fix and a passing verification report
- [ ] A reviewed branch or pull request with one owner for every changed file

Next: [Exercise 3: Automating workflows](03-automating-workflows.md).
