# Exercise 5: Design your agent system

Purchasing now needs a low-stock reorder path. Use what you learned to design the smallest agent
system that can deliver it safely, then verify the result independently.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/feature-delivery/exercises/`. Run commands from the repository
> root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal

| Part | You will | Evidence |
|---|---|---|
| 5A Design from the outcome | Define acceptance, dependencies, and controls before choosing agents | A completed system design |
| 5B Deliver the new work | Add a low-stock reorder path with the refined team | A reviewed pull request with focused tests |
| 5C Verify independently | Confirm the behavior and boundaries | A verifier report and merge under protection |

## Starting state

- Exercises 1 to 4 are complete. The receipt policy is recorded.
- Issue **Reorder from low stock** is open.
- Use `$TRAINING_DIR/shared/docs/AGENT-SYSTEM.md` as the design template.

## 5A: Design from the issue

Read the reorder issue and current Inventory and Purchasing behavior. Complete
`docs/coordination/agent-system.md` before asking agents to work. Define:

- How low stock triggers the action and what quantity is suggested.
- Which module owns the suggestion and how the UI gets it.
- The operator confirmation and failure behavior.
- Agent roles, file ownership, handoffs, access, checks, and human escalation.
- What evidence proves completion.

Do not choose agent count before you have mapped these constraints.

## 5B: Implement and review

Ask the refined agent system to plan and implement the issue. Keep one owner for shared contracts and
one for any Inventory schema changes. Require tests for the quantity rule, low-stock boundary,
existing order flow, and the Purchasing view if you built it in Exercise 2. Use the policy decision
from Exercise 4 for receipts. Receiving itself stays unbuilt.

## 5C: Verify independently

Have the read-only verifier run lint, typecheck, tests, and build. Compare the output with the issue
and your design. Open a pull request and merge only after the required check and human review pass.
Use Copilot Projects only if available; otherwise track the issue and pull request directly.

## You should now have

- [ ] A system design centered on a measurable outcome and explicit controls
- [ ] A low-stock reorder feature with focused tests
- [ ] Independent verification and a reviewed merge
- [ ] Refined agents, ready to discuss what you would reuse on your team

Next: review the completed system and identify one control to carry into your own team.
