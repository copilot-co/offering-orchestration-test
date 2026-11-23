# GOAT agent system design

Design the smallest system that can succeed. Write the operating decisions before choosing how
many agents to run.

## Outcome + inputs

- **Outcome**: the GOAT X2 and GOAT eSIM Unlimited ship on `main`. Done means every acceptance
  criterion in the brief (AC1 to AC8) is green in the readiness report, CI is green, every change
  was merged through a reviewed pull request, and the "Launch GOAT X2" issue is closed.
- **Inputs**: `docs/launch/x2-launch-brief.md` (the source of truth), the five launch sub-issues,
  and the current `main`.
- **Output format**: `docs/launch/readiness-report.md` with one row per criterion (ID, Area,
  Owner, Status, Evidence, Next step), as defined in the `launch-readiness-checklist` skill, plus
  one `### Launch check` comment on each launch pull request.

## Roles + handoffs

| Role | Agent, workflow, or person | Scope | Hands off to | Definition of done |
|---|---|---|---|---|
| Plan the launch | Launch owner, in the "GOAT X2 launch" Project | Sub-issues and priorities | Specialists, through sessions | Every sub-issue has an owner and a session |
| Contract | `api-specialist` | `docs/api/`, `docs/launch/` | `backend-specialist` and `ui-specialist` | Contract agreed before either side builds |
| Backend | `backend-specialist` | `src/`, `tests/` | `launch-readiness`, through a pull request | Criteria AC1, AC2, AC3, AC5, AC7 met, with tests |
| Storefront | `ui-specialist` | `web/` | `launch-readiness`, through a pull request | AC6 met, copy matches the brief word for word |
| Readiness | `launch-readiness` dynamic workflow | Checks, then the three specialist reviews | Owner, at the approval checkpoint | Report written; pull request opened only after approval |
| PR check | `launch-check` agentic workflow | Each launch pull request to `main` | Reviewer, through one comment | One comment with criteria, CI, and gaps |
| Daily status | Daily launch readiness Automation | Tracking issue, `main`, open launch PRs | Launch owner, through one comment | One status comment per day |
| Approve and merge | Launch owner | Plans, the readiness PR, every merge | Customers | Ruleset satisfied, tracking issue closed |

Why this many agents: catalog, inventory, and plan touch separate modules, so they ran in parallel
(Exercise 2A). Billing and the storefront depend on the contract, so they run in sequence after
it (Exercise 2B). Review needs one specialist per area because each reads different files. One
coordinator is enough; there is no need for a second layer.

## Controls + owner

| Control | Setting |
|---|---|
| Access (read, write, run) | `api-specialist`: read, search, edit (docs only). `backend-specialist`: read, search, edit, execute (`src/`, `tests/`). `ui-specialist`: read, search, edit, execute (`web/`). `launch-coordinator`: read, search, agent. Path boundaries enforced with absolute `--deny-tool "write(...)"` rules. `launch-check`: read permissions, one `add-comment`. `launch-readiness`: seven allowlisted commands, no `gh pr merge`. |
| Acceptance checks | `npm run check` passes in CI (Build job). Every brief criterion is green in the readiness report. Prices and credits asserted in cents in tests that build orders with `checkout()`. |
| Limits | `launch-check`: 1 comment, 10 minute timeout, `network: defaults`, pull requests to `main` only. `launch-readiness`: dry run by default. Automation: one comment per day. |
| Escalation | A criterion that stays a gap after one fix, or specialists who disagree, goes to the launch owner instead of another automated attempt. Any change to prices or plan terms goes back to the brief first. |
| Owner (reviews results, can pause runs) | GOAT launch owner. Approves plans and the readiness checkpoint, reviews every pull request under the ruleset, can disable `launch-check` (`gh aw disable launch-check`) and pause the Automation. |

## Execution approach

A Project for tracking, parallel sessions for independent modules, an ordered handoff for work
that depends on the contract, event-driven PR checks (agentic workflow), a daily status
(Automation), on-demand readiness with a checkpoint (dynamic workflow), and a human-approved
merge (plan mode and a ruleset).
