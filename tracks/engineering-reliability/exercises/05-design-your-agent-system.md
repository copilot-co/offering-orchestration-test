# Exercise 5: Design your agent system

Operations needs a recurring report that catches stock movements inconsistent with order state.
In this capstone, you choose how to coordinate the work and deliver one check the report needs.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/engineering-reliability/exercises/`.
<!-- provisioned-note -->

## Goal (20 minutes)

Independently design, execute, and evaluate an agent system. Apply the coordination patterns,
automation options, guardrails, and human oversight practices from earlier exercises as useful.

## 5A: Design your approach (5 minutes)

Read [the reconciliation report issue](../scenario/issues/04-reconciliation-report.md) for the
full request. For this exercise, build only the cancelled-order check:

- Flag a cancelled order when its order-linked stock movements for a line do not net to zero.
  Return the order, SKU, expected movement (`0`), observed net movement, and an explanation.
- Pass order and ledger data directly into focused tests. Cover a nonzero net movement that is
  flagged and offsetting movements that net to zero and are not flagged.
- Keep reporting read-only. Orders owns order state and lines; Inventory owns adjustments. Choose
  where the check belongs without adding database queries or cross-module wiring. Do not write to
  inventory or the ledger, or execute the earlier correction plan.

Design the approach with Copilot before authorizing edits:

- Who should own the change, its tests, and independent verification?
- What can run independently, what has to wait, and which coordination pattern fits?
- What can each agent read, edit, or run? Where will a human approve, pause, or redirect work?
- Could an existing workflow help without expanding scope or permissions? If not, leave it out.

Keep decisions in your Copilot session. Reuse earlier context if helpful, or paste a short
Copilot summary into a new session. The [agent system template](../../../shared/docs/AGENT-SYSTEM.md)
is an optional reference; no design document or handoff file is required.

## 5B: Execute your agent system (10 minutes)

Choose the agents and coordination approach that fit your plan. Reuse existing agents, workflows,
and controls when they fit. Watch the work, pass relevant evidence at each handoff, and adjust if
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

## 5C: Validate and reflect (5 minutes)

At minute 15, switch from building to reviewing. Have someone other than the implementer run the
focused tests and inspect the diff: use a separate agent that can run tests without editing code,
or a peer verifier. Check the report output, module ownership, and absence of inventory or ledger
writes. Confirm that the tool or workflow limits you relied on were in force. If the cloud session
cannot run the tests, have the verifier use the prepared checkout on the same revision. Review
the actual test output.

Leave the implementation, tests, and any needed control changes on a branch or pull request for
human review. Keep required checks and approvals in place; do not merge during the exercise.

Discuss aloud or in the session: Which coordination decision worked, what would you change, and
what would you reuse in your own engineering environment?

### Definition of done

- [ ] Focused tests show that nonzero net movement on a cancelled order is flagged with the order,
      SKU, expected and observed movement, and explanation. Zero net movement is not flagged.
- [ ] An independent verifier ran the tests and checked the read-only and module boundaries.
- [ ] The tested changes are available on a branch or pull request for human review, unmerged.
- [ ] You discussed what worked in your coordination, what to improve, and what you would reuse.
