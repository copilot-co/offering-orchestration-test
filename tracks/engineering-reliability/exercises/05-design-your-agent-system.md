# Exercise 5: Design your agent system

Operations needs a recurring report that catches stock movements inconsistent with order state.
In this capstone, you choose how to coordinate the work and deliver one check the report needs.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/engineering-reliability/exercises/`.
<!-- provisioned-note -->

## Goal (30 minutes)

Independently design, execute, and evaluate an agent system. Apply the coordination patterns,
automation options, guardrails, and human oversight practices from earlier exercises as useful.

## Starting state

Start a fresh branch from the current `main` in the prepared learner repository. You need the
scenario and agent profiles, not a merged Exercise 2 fix or a completed Exercise 3 run. Reuse
earlier evidence and decisions from your session or the instructor's reference; do not assume
changes on the Exercise 4 pull request are active on this branch.

## 5A: Design your approach (8 minutes)

Read [the reconciliation report issue](../scenario/issues/04-reconciliation-report.md) for the
full request. For this exercise, build only the cancelled-order check:

- Flag a cancelled order when its order-linked stock movements for a line do not net to zero.
  Return the order, SKU, expected movement (`0`), observed net movement, and an explanation.
- Pass order and ledger data directly into focused tests. Cover a nonzero net movement that is
  flagged and offsetting movements that net to zero and are not flagged.
- Keep reporting read-only. Orders owns order state and lines; Inventory owns adjustments. Choose
  where the check belongs without adding database queries or cross-module wiring. Do not write to
  inventory or the ledger, or execute the earlier correction plan.

Design the approach with Copilot before authorizing edits. This guide does not supply an
orchestration prompt: choose the coordination pattern yourself and write your own prompts.
Single-agent execution is a valid choice when you can justify it, for example because the change
is small and sequential. Multiple agents are not required.

Settle these points in your session before any edits:

- **Coordination pattern:** single-agent, parallel, or staged, and why it fits better than the
  alternatives.
- **Dependencies:** what can run independently, and what has to wait for another result or a
  decision.
- **Ownership:** which module owns the change, and who owns the implementation, the tests, and
  independent verification. What can each agent read, edit, or run?
- **Execution environment:** where each task runs (your checkout, a local sandbox, or a cloud
  session) and what it can reach. See
  [client and execution environment](../../../shared/docs/coordination-by-surface.md#client-and-execution-environment).
- **Checkpoints:** where a result is verified before work continues, and where a human approves,
  pauses, or redirects work.
- Could an existing workflow help without expanding scope or permissions? If not, leave it out.

Keep decisions in your Copilot session. Reuse earlier context if helpful, or paste a short
Copilot summary into a new session. The [agent system template](../../../shared/docs/AGENT-SYSTEM.md)
is an optional reference; no design document or handoff file is required.

## 5B: Execute your agent system (12 minutes)

Run the approach you designed. Reuse existing agents, workflows, and controls when they fit. If
you change the pattern mid-run, say why in the session. Watch the work, pass relevant evidence at each handoff, and adjust if
the results diverge from your plan. You may refine an agent instruction or tool grant if you
observe a gap, without relaxing the required controls.

The [coordination by surface guide](../../../shared/docs/coordination-by-surface.md) lists the
commands for each surface.

- **Copilot CLI or app:** Use the prepared checkout and a working branch. Coordinate in one
  session or use separate sessions if the work benefits from isolation.
- **Copilot on the web:** With cloud agent enabled, use the pushed branch that contains the
  scenario and agent profiles. [Plan and review changes in the session](https://docs.github.com/en/copilot/how-tos/copilot-on-github/use-copilot-agents/research-plan-iterate).
  If you start separate sessions, manage the handoffs yourself. If cloud access is unavailable,
  use CLI or the app with the prepared checkout.

Other order states, full report integration, and report automation are optional follow-up.
No new workflow or preview feature is required.

## 5C: Validate and reflect (10 minutes)

At minute 20, switch from building to reviewing. Have someone other than the implementer run the
focused tests and inspect the diff: use a separate agent that can run tests without editing code,
or a peer verifier. Check the report output, module ownership, and absence of inventory or ledger
writes. Confirm that the tool or workflow limits you relied on were in force. If the cloud session
cannot run the tests, have the verifier use the prepared checkout on the same revision. Review
the actual test output.

Leave the implementation, tests, and any needed control changes on a branch or pull request for
human review. Keep required checks and approvals in place; do not merge during the exercise.

Discuss aloud or in the session. Explain the coordination approach you chose, the dependencies
and ownership boundaries you identified, and where independent verification or human approval was
required and why. Then say what worked, what you would change, and what you would reuse in your
own engineering environment. These decisions are assessed, not only whether the tests pass.

### Definition of done

- [ ] Focused tests show that nonzero net movement on a cancelled order is flagged with the order,
      SKU, expected and observed movement, and explanation. Zero net movement is not flagged.
- [ ] An independent verifier ran the tests and checked the read-only and module boundaries.
- [ ] The tested changes are available on a branch or pull request for human review, unmerged.
- [ ] The learner can explain their chosen coordination approach, identify dependencies and
      ownership boundaries, and justify where independent verification or human approval was
      required.
- [ ] You discussed what worked in your coordination, what to improve, and what you would reuse.
