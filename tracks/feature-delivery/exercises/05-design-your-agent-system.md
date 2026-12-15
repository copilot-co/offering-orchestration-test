# Exercise 5: Design your agent system

Purchasing needs a low-stock reorder path. In this capstone, you choose how to coordinate the
work and deliver one rule the operator will rely on.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/feature-delivery/exercises/`.
<!-- provisioned-note -->

## Goal (20 minutes)

Independently design, execute, and evaluate an agent system. Apply the coordination patterns,
automation options, guardrails, and human oversight practices from earlier exercises as useful.

## 5A: Design your approach (5 minutes)

Read [the low-stock reorder issue](../scenario/issues/06-reorder-from-low-stock.md) for the full
request. For this exercise, build only the reorder quantity rule:

- Use Inventory's existing low-stock boundary (`quantity <= lowStockThreshold`). Choose a rule
  that suggests a positive whole number of units for low stock and no suggestion above the
  threshold. Place the rule in the module that owns that decision.
- Test the suggested quantity below and at the threshold, and the absence of a suggestion above it.
- Return a suggestion only. The operator must confirm the quantity before any draft is created.
  Keep module boundaries intact: no direct writes to Inventory from Purchasing, and no UI,
  schema, or draft creation changes in the timed exercise.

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

Integrating the suggestion with the draft purchase order API from Exercise 2 is optional
follow-up. No new workflow or preview feature is required.

## 5C: Validate and reflect (5 minutes)

At minute 15, switch from building to reviewing. Have someone other than the implementer run the
focused tests and inspect the diff: use a separate agent that can run tests without editing code,
or a peer verifier. Check the agreed rule, module ownership, and that no draft is created or
operator confirmation bypassed. Confirm that the tool or workflow limits you relied on were in
force. If the cloud session cannot run the tests, have the verifier use the prepared checkout
on the same revision. Review the actual test output.

Leave the implementation, tests, and any needed control changes on a branch or pull request for
human review. Keep required checks and approvals in place; do not merge during the exercise.

Discuss aloud or in the session: Which coordination decision worked, what would you change, and
what would you reuse in your own engineering environment?

### Definition of done

- [ ] Focused tests show the agreed suggestion below and at the threshold and no suggestion
      above it.
- [ ] An independent verifier ran the tests and confirmed the rule is in the owning module,
      with no automatic draft creation or bypass of operator confirmation.
- [ ] The tested changes are available on a branch or pull request for human review, unmerged.
- [ ] You discussed what worked in your coordination, what to improve, and what you would reuse.
