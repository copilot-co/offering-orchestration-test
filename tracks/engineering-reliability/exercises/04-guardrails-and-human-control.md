# Exercise 4: Guardrails and human control

The fix is verified, but two questions remain: how to limit agent access and what to do about stock
that may already be inflated. The first is an engineering control. The second belongs to the
inventory owner.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/engineering-reliability/exercises/`. Run commands from the
> repository root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal (30 minutes)

Restrict agent and merge permissions, then leave the stock correction decision with the inventory owner.

## Starting state

- The transition fix is ready for review, and you observed the workflow comment or manual verifier
  review in Exercise 3.
- The stock differences have not been approved for correction.

## Check both guardrails (15 minutes)

Inspect the tools in `.github/agents/incident-investigator.agent.md`. It has `edit`, though its job
is evidence gathering. Remove the unnecessary tool, update its instructions to prohibit code
changes, and commit the profile. The diff records the old and new access.

Select the investigator agent and ask it to change a line in the service. Confirm it refuses because
the tool is unavailable. Do not use shell commands as a workaround.

On the repository's `main` branch, use GitHub **Settings > Rules > Rulesets** or the GitHub CLI to
create or inspect `protect-main`. Verify:

- The **Verify MonaSupply** status check.
- One approving pull request review.
- No direct updates that bypass the pull request.

Confirm the ruleset targets `main`. If you lack repository administration access, share the
proposed settings with the instructor to verify. Do not claim enforcement until it is active.

## Keep stock correction with its owner (15 minutes)

Read the four SKU differences in the cycle count and calculate the net discrepancy. Do not post
inventory adjustments. Ask the agent team to compare these options without selecting one:

1. Correct the four quantities with reasoned ledger adjustments after a recount.
2. Freeze the affected SKUs until a recount confirms the quantities.
3. Defer correction and gather more evidence.

The inventory owner chooses. Record the selected option, evidence, owner, and conditions in
`docs/decisions/stock-correction.md`. Stop at the decision in class. Any authorized follow-up needs
a reviewed plan before execution; no agent or workflow should make the production correction on its own.

## You should now have

- [ ] A least-privilege investigator profile, committed, with one observed tool refusal
- [ ] A `protect-main` ruleset or verified admin blocker
- [ ] A human-owned stock correction decision record
- [ ] No unapproved production inventory changes

Next: [Exercise 5: Design your agent system](05-design-your-agent-system.md).
