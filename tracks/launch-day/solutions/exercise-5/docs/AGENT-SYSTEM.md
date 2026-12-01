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

## Deployment model

- **GitHub AW model**: Repository-local for PR checks.
- **Other mechanisms and locations**: `launch-readiness` is a session dynamic workflow; the
  Automation is configured for this repository.
- **Owner and location**: GOAT launch owner; AW definitions live in the goat-app repository. The
  dynamic extension runs in a Copilot session, and the Automation is configured for this
  repository.
- **Allowed repositories, events, refs, and workflow versions**: One goat-app repository. Launch
  check targets pull requests to `main` labeled `launch`; readiness accepts the current repository
  state; the Automation checks this launch's tracking issue and pull requests.
- **Input and credential contract**: Read the launch brief, acceptance criteria, PR number, and
  head SHA from the repository and event. Keep GitHub and Copilot credentials in their configured
  secret or account stores, never in workflow inputs.
- **Why this is the simplest model that meets the need**: One repository owns this launch. Consider
  central reuse only when several repositories share the readiness workflow and can meet its
  reviewed input and credential contract.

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
| Observability (run identity, outcome, duration, errors, usage) | Review Actions and session history for workflow, repository, actor, PR commit, trigger, result, duration, errors, and credit usage where available. |
| Escalation | A criterion that stays a gap after one fix, or specialists who disagree, goes to the launch owner instead of another automated attempt. Any change to prices or plan terms goes back to the brief first. |
| Owner (reviews results, can pause runs) | GOAT launch owner. Approves plans and the readiness checkpoint, reviews every pull request under the ruleset, can disable `launch-check` (`gh aw disable launch-check`) and pause the Automation. |

## Cost + capacity

- **Expected frequency and concurrency**: PR events, on-demand readiness, and one daily status check.
- **Per-run or periodic budget, based on observed usage**: Set after measuring a pilot; no baseline is assumed.
- **Alert and exception approver**: GOAT launch owner.
- **Failure, partial-run, and retry handling**: Keep incomplete criteria as gaps. Review the report and run history before retrying or opening another report PR.

## Execution approach

A Project for tracking, parallel sessions for independent modules, an ordered handoff for work
that depends on the contract, event-driven PR checks (agentic workflow), a daily status
(Automation), on-demand readiness with a checkpoint (dynamic workflow), and a human-approved
merge (plan mode and a ruleset).
