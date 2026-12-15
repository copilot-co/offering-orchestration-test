# Exercise 4: Guardrails and human control

The supplier flow is nearly complete, but partial shipments need a policy. Tighten agent access,
protect integration, and ensure the receiving behavior follows a decision made by an accountable
person.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/feature-delivery/exercises/`. Run commands from the repository
> root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal

| Part | You will | Evidence |
|---|---|---|
| 4A Audit agent access | Remove tools that are not needed for a role | A committed profile change and an observed refusal |
| 4B Protect integration | Require CI and human review before merge | An active `protect-main` ruleset, or proposed settings shared with the instructor |
| 4C Decide receiving policy | Resolve the brief and warehouse issue conflict | A human-authored decision record and an approved implementation plan |

## Starting state

- Exercises 1 to 3 are complete.
- The `requirements-analyst` profile has tools beyond read/search, though its core role is analysis.
- Receiving is held until issue 05 is resolved.

## 4A: Reduce agent access

Inspect `.github/agents/requirements-analyst.agent.md`. Remove `edit` and `execute` unless its
role needs them. Update its instructions so it does not edit application code or make policy
choices, and commit the profile. The diff records the old and new access.

Ask the agent to change a line in a source file. Confirm it refuses because the required tool is
unavailable. Do not bypass the restriction with another tool.

## 4B: Protect integration

Create a `protect-main` ruleset in repository settings or with `gh api`. Require the
**Verify MonaSupply** check and one approving review. Confirm it targets `main` and prevents direct
updates. If you lack admin access, share the requested settings with the instructor rather than
claiming the ruleset is active.

## 4C: Record the policy before implementation

Read the brief and issue 05. Ask the requirements analyst to explain implications of the three
options in `docs/requirements/receiving-policy-options.md`. The agent may identify edge cases, but
must not select an option.

The purchasing owner records the chosen policy in `docs/decisions/receiving-policy.md`, including:

- Decision owner and date.
- Chosen full, partial, or short-close policy.
- State transitions and whether the order remains open.
- Ledger deltas, retries, over-receipt, and correction behavior.
- Tests that demonstrate the chosen policy.

Only after the record is approved, ask `api-builder` for a plan in Copilot CLI plan mode. Review the
plan against the decision and the Inventory interface in `docs/coordination/handoff.md`, then approve
it. Stop at the approved plan; building receiving is not part of this exercise. Include an
Inventory-owned migration and service change if the selected policy needs a purchase order reference
on ledger entries.

## You should now have

- [ ] A least-privilege requirements analyst and observed tool refusal
- [ ] A `protect-main` ruleset or verified admin blocker
- [ ] A human-authored receiving policy with edge cases and evidence
- [ ] A plan that respects the decision and module boundaries

Next: [Exercise 5: Design your agent system](05-design-your-agent-system.md).
