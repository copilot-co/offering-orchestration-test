# GOAT agent system design

Design the smallest system that can succeed. Write the operating decisions before choosing how
many agents to run.

## Outcome + inputs

- **Outcome**: every failed CI run on a GOAT pull request gets one diagnosis, and a developer
  fixes the cause under plan approval. Done means CI is green and no checks were weakened.
- **Inputs**: the PR number, head commit, failed CI log, and PR diff.
- **Output format**: one comment with Evidence, Qualified cause (with confidence), and Next step,
  as defined in the `failed-build-brief` skill.

## Deployment model

- **GitHub AW model**: Repository-local for CI detection.
- **Other mechanisms and locations**: `ci-triage` is a session dynamic workflow; the Automation
  is configured for this repository.
- **Owner and location**: GOAT platform team lead; AW definitions live in the goat-app repository.
  The dynamic extension runs in a Copilot session, and the Automation is configured for this
  repository.
- **Allowed repositories, events, refs, and workflow versions**: One goat-app repository. CI
  Doctor responds to failed CI runs on pull requests; `ci-triage` accepts a positive PR number;
  the Automation checks recent failed CI runs.
- **Input and credential contract**: Use the event's run ID and commit SHA, then read the
  associated PR and diff. Keep GitHub and Copilot credentials in their configured secret or
  account stores, never in workflow inputs.
- **Why this is the simplest model that meets the need**: The training scenario targets one repo.
  Consider a central reusable AW only when multiple repositories need the same workflow and can
  provide a reviewed input and credential contract.

## Roles + handoffs

| Role | Agent, workflow, or person | Scope | Hands off to | Definition of done |
|---|---|---|---|---|
| Detect | `ci-doctor` agentic workflow | Failed CI runs on PRs | PR author, through one comment | One comment with evidence, cause, next step |
| Sweep | Hourly Copilot Automation | Failed runs CI Doctor missed | PR author, through one comment | No failed PR left without a diagnosis |
| Deep triage | `ci-triage` dynamic workflow | One PR, on request | Owner, at the approval checkpoint | Verified verdict, posted only after approval |
| Investigate | `ci-log-investigator`, `diff-investigator`, `test-investigator` | Logs, diff, tests (independent) | `pr-42-coordinator` | Findings with file, line, and command output |
| Reconcile | `pr-42-coordinator` | Combine findings | Developer | One report; disagreements named |
| Fix | Developer with Copilot in plan mode | The cause only | Reviewer, through the PR | CI green, plan approved, no `@ts-ignore` |

Why this many agents: detection needs no handoffs, so CI Doctor is one agent. The three
investigations share no files, so they run in parallel under one coordinator. The fix touches
linked files (`invoice.ts`, `web/src/types.ts`), so it stays with one session.

## Controls + owner

| Control | Setting |
|---|---|
| Access (read, write, run) | Investigators: read, search, execute. Coordinator: read, search, agent. CI Doctor: read permissions, one `add-comment`. `ci-triage`: five allowlisted `gh` commands. |
| Acceptance checks | `npm run check` passes in CI. Billing tests assert the total including tax. |
| Limits | CI Doctor: 1 comment, 10 minute timeout, `network: defaults`. `ci-triage`: dry run by default. |
| Observability (run identity, outcome, duration, errors, usage) | Review Actions and session history for workflow, commit, trigger, result, duration, errors, and credit usage where available. |
| Escalation | Low confidence or disagreeing findings go to the owner instead of a fix. |
| Owner (reviews results, can pause runs) | GOAT platform team lead. Can disable `ci-doctor` (`gh aw disable ci-doctor`), pause the Automation, and approve or reject plans. |

## Cost + capacity

- **Expected frequency and concurrency**: Event-driven CI checks, on-demand triage, and one hourly sweep.
- **Per-run or periodic budget, based on observed usage**: Set after measuring a pilot; no baseline is assumed.
- **Alert and exception approver**: GOAT platform team lead.
- **Failure, partial-run, and retry handling**: Match findings to the PR commit. Check prior comments before repeating a run; route missing or conflicting evidence to the owner.

## Execution approach

Event-driven detection (agentic workflow), a scheduled sweep (Automation), on-demand deep triage
(dynamic workflow with a checkpoint), and a human-approved fix (plan mode).
