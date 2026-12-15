# Exercise 5: Design your agent system

Operations needs a recurring report that catches stock movements inconsistent with order state.
Design a system for that outcome and try it on one check the report needs.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/engineering-reliability/exercises/`. Run commands from the
> repository root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal (20 minutes)

Design the agent system, refine it using earlier evidence, and independently verify one report
check against test data.

## Starting state

- The inventory decision is recorded. You verified branch protections or reviewed the settings with
  the instructor.
- Issue **Reconciliation report: flag order movements inconsistent with order status** is open.
- Use `$TRAINING_DIR/shared/docs/AGENT-SYSTEM.md` as your design template.

## Design before delegation (7 minutes)

Read the issue and the module ownership rules. Complete `docs/coordination/agent-system.md` from
the template. Name:

- The report's exact output and definition of done.
- The data inputs, module owner, and any cross-module read agreement.
- Roles, handoffs, file ownership, tools, review gates, and escalation.
- Why each agent is needed and what remains a human decision.

Do not begin with a fixed agent count. Choose the simplest coordination plan that meets the
requirements.

## Build and verify one check (13 minutes)

Use what you learned in Exercise 4 to refine one relevant agent instruction or tool grant. Give
the builder `docs/coordination/agent-system.md` and ask it to flag a cancelled order whose net
stock movement is nonzero. Supply order and ledger data through a test. Return order, SKU,
expected and observed movement, and the explanation. Do not add a database read, mutate stock, or
build the full report in this block.

Use a different agent or person to run the focused test and inspect the diff against the design.
Leave the branch or PR ready for review. Run full checks before merging and never merge without
required checks and human approval. Cover the remaining statuses and report integration outside
the timed exercise.

## You should now have

- [ ] A completed design based on the outcome, boundaries, and controls
- [ ] One tested report check with explicit expected and observed movements
- [ ] Independent verification and a branch or PR ready for review
- [ ] One evidence-based agent refinement and a coordination approach in the design

Next: review the completed system and identify one control to carry into your own team.
