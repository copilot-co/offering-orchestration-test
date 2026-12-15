# Exercise 4: Guardrails and human control

The fix is verified, but two questions remain: how to limit agent access and what to do about stock
that may already be inflated. The first is an engineering control. The second belongs to the
inventory owner.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/engineering-reliability/exercises/`. Run commands from the
> repository root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal

| Part | You will | Evidence |
|---|---|---|
| 4A Audit agent access | Match each tool to the agent's responsibility | An access audit and an observed refused action |
| 4B Protect integration | Require the app checks and human review | A `protect-main` ruleset or a documented permission blocker |
| 4C Make the operational decision | Choose a response to the cycle count with human authority | A decision record; no production stock changes |

## Starting state

- Exercises 1 to 3 are complete. The transition fix is reviewed and the automated review is available.
- The stock differences have not been approved for correction.

## 4A: Reduce unnecessary access

Inspect the tools in `.github/agents/incident-investigator.agent.md`. It has `edit`, though its job
is evidence gathering. Remove the unnecessary tool, update its instructions to prohibit code changes,
and record the old and new access in `docs/coordination/agent-access-audit.md`.

Select the investigator agent and ask it to change a line in the service. Confirm it refuses because
the tool is unavailable. Record the observed result. Do not use shell commands as a workaround.

Review the Feature Delivery agent profiles too if they are available in the shared course materials.
Apply the same least-privilege reasoning to the requirements analyst.

## 4B: Require review before integration

On the repository's `main` branch, use GitHub **Settings > Rules > Rulesets** or the GitHub CLI to
create `protect-main`. Require:

- The **Verify MonaSupply** status check.
- One approving pull request review.
- No direct updates that bypass the pull request.

Confirm the ruleset targets `main`. If you lack repository administration access, capture the
proposed settings and ask the instructor to verify them. Do not claim enforcement until it is active.

## 4C: Keep stock correction with its owner

Read the four SKU differences in the cycle count and calculate the net discrepancy. Do not post
inventory adjustments. Ask the agent team to compare these options without selecting one:

1. Correct the four quantities with reasoned ledger adjustments after a recount.
2. Freeze the affected SKUs until a recount confirms the quantities.
3. Defer correction and gather more evidence.

The inventory owner chooses. Record the selected option, evidence, owner, and conditions in
`docs/decisions/stock-correction.md`. If a follow-up change is authorized, ask Copilot for a plan in
plan mode first, inspect it, and approve only the scoped change. No agent or workflow should make
the production correction on its own.

## You should now have

- [ ] A least-privilege audit with one observed tool refusal
- [ ] A `protect-main` ruleset or verified admin blocker
- [ ] A human-owned stock correction decision record
- [ ] No unapproved production inventory changes

Next: [Exercise 5: Design your agent system](05-design-your-agent-system.md).
