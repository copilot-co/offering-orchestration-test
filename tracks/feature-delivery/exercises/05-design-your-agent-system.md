# Exercise 5: Design your agent system

Purchasing now needs a low-stock reorder path. Use what you learned to design the smallest agent
system that can deliver it safely, then verify one piece of it independently.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/feature-delivery/exercises/`. Run commands from the repository
> root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal (20 minutes)

Design the agent system, refine it using earlier evidence, and verify one reorder rule without
building the full operator flow.

## Starting state

- Exercises 1 to 4 are complete. The receipt policy is recorded.
- Issue **Reorder from low stock** is open.
- Use `$TRAINING_DIR/shared/docs/AGENT-SYSTEM.md` as the design template.

## Design from the issue (7 minutes)

Read the reorder issue and current Inventory and Purchasing behavior. Complete
`docs/coordination/agent-system.md` before asking agents to work. Define:

- How low stock triggers the action and what quantity is suggested.
- Which module owns the suggestion and how the UI gets it.
- The operator confirmation and failure behavior.
- Agent roles, file ownership, handoffs, access, checks, and human escalation.
- What evidence proves completion.

Do not choose agent count before you have mapped these constraints.

## Build and verify one rule (13 minutes)

Use what you learned in Exercise 4 to refine one relevant agent instruction or tool grant. Give
the builder `docs/coordination/agent-system.md` and ask it to implement the quantity suggestion
in the owning module, with a focused test on both sides of the low-stock threshold. Do not add UI,
schema changes, or draft creation from the suggestion in this block. Those remain follow-up work;
the draft API from Exercise 2 is the integration point.

Use the read-only verifier to run the focused test and inspect the diff against the design. Leave
the branch or PR ready for review. Run full checks before merging and never merge without required
checks and human approval.

## You should now have

- [ ] A system design centered on a measurable outcome and explicit controls
- [ ] A tested low-stock quantity rule in the owning module
- [ ] Independent verification and a branch or PR ready for review
- [ ] One evidence-based agent refinement, ready to discuss what you would reuse on your team

Next: review the completed system and identify one control to carry into your own team.
