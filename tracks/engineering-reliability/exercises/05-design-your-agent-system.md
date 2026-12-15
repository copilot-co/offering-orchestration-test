# Exercise 5: Design your agent system

Operations needs a recurring report that catches stock movements inconsistent with order state.
Design a system for that outcome, refine the supplied agents based on your evidence, and deliver the
report under the review controls you set up.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/engineering-reliability/exercises/`. Run commands from the
> repository root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal

| Part | You will | Evidence |
|---|---|---|
| 5A Design from the outcome | Define scope, ownership, controls, and escalation before agent count | A completed agent system design |
| 5B Deliver the report | Implement the reconciliation issue with your refined system | A tested, reviewed report |
| 5C Verify independently | Check state rules and evidence without relying on the builder | A verifier report and merged change |

## Starting state

- Exercises 1 to 4 are complete, including a recorded inventory decision and branch protections.
- Issue **Reconciliation report: flag order movements inconsistent with order status** is open.
- Use `$TRAINING_DIR/shared/docs/AGENT-SYSTEM.md` as your design template.

## 5A: Design before delegation

Read the issue and the module ownership rules. Complete `docs/coordination/agent-system.md` from
the template. Name:

- The report's exact output and definition of done.
- The data inputs, module owner, and any cross-module read agreement.
- Roles, handoffs, file ownership, tools, review gates, and escalation.
- Why each agent is needed and what remains a human decision.

Do not begin with a fixed agent count. Choose the simplest coordination plan that meets the
requirements.

## 5B: Build and verify

Implement a read-only report that compares order status and lines with order-linked inventory
adjustments. It should identify an order and SKU, expected movement, observed movement, and an
explanation. Cover pending, confirmed, fulfilled, and cancelled orders.

If you need to read Inventory-owned tables, coordinate with the Inventory owner, declare the
cross-module read, and test the module boundary. Do not edit production ledger data.

Refine the agent profiles based on the access you removed in Exercise 4 and the conflicts you
resolved. Ask the coordinator to implement the issue, then use a different agent or person to review
it.

## 5C: Show the evidence

Run the app's complete checks, inspect the generated report against known test data, and open a pull
request. Confirm the ruleset blocks merge until **Verify MonaSupply** passes and a person approves.
If Copilot Projects is available, you may use one to track the work; otherwise keep status in the
issue.

## You should now have

- [ ] A completed design based on the outcome, boundaries, and controls
- [ ] A tested report with explicit expected and observed movements
- [ ] Independently reviewed evidence and a pull request merged under the ruleset
- [ ] Refined agent profiles and the coordination approach named in your design

Next: review the completed system and identify one control to carry into your own team.
