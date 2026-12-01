# GOAT agent system design

Design the smallest system that can succeed. Write the operating decisions before choosing how
many agents to run.

## Outcome + inputs

- **Outcome**: the autopay overcharge is fixed and every affected customer gets a credit and a
  reply. Done means the regression test passes, CI is green, the credits are computed in whole
  cents, every customer issue is answered and closed, and the hourly digest shows billing issues
  falling.
- **Inputs**: `data/support-tickets.json` (read only), open issues labeled `support`, `git log`,
  and the billing code in `src/billing`, `src/orders`, and `src/plans`.
- **Output format**: one redacted incident brief, as defined in the `incident-brief` skill, then
  one pull request with the fix, the regression test, and the credits.

## Deployment model

- **GitHub AW model**: Repository-local for issue triage.
- **Other mechanisms and locations**: `incident-triage` is a session dynamic workflow; the
  Automation is configured for this repository.
- **Owner and location**: GOAT billing team lead; AW definitions live in the goat-app repository.
  The dynamic extension runs in a Copilot session, and the Automation is configured for this
  repository.
- **Allowed repositories, events, refs, and workflow versions**: One goat-app repository.
  Issue Triage handles newly opened issues; incident triage accepts the tracking issue number; the
  digest checks this repository's support issues.
- **Input and credential contract**: Use local ticket data, issue IDs, and the current billing
  code. Redact ticket and customer details before passing text to a model. Keep GitHub and Copilot
  credentials in their configured secret or account stores.
- **Why this is the simplest model that meets the need**: One repository owns the incident.
  Centralize only if multiple repositories need the same process and can honor the redaction,
  input, and credential contract.

## Roles + handoffs

| Role | Agent, workflow, or person | Scope | Hands off to | Definition of done |
|---|---|---|---|---|
| Label | `issue-triage` agentic workflow | Each new issue | Support team, through labels | Category and `support` labels from the allowed list |
| Watch | Hourly ticket digest Automation | Open and closed support issues | Owner, through the digest issue | One comment per hour with counts and the trend |
| Deep triage | `incident-triage` dynamic workflow | Tickets, issues, billing code, on request | Owner, at the approval checkpoint | Redacted report with cause and proposed fix, posted after approval |
| Group | `ticket-triager` | Tickets and issues, redacted | `incident-coordinator` | Symptom groups with ticket IDs and counts |
| Trace | `code-tracer` | Code and git history | `incident-coordinator` | File, line, commit, worked example in cents |
| Propose | `fix-proposer` | The traced cause | `incident-coordinator` | Diff, regression test, credit per customer; nothing applied |
| Reconcile | `incident-coordinator` | Combine findings | Owner | One redacted incident brief |
| Fix and credit | Developer with Copilot in plan mode | `invoice.ts`, the test, `credits.ts` | Reviewer, through the PR | Plan approved, regression test passes, CI green |
| Reply | Support lead | Customer issues | Customers | Redacted reply on each issue, then closed |

Why this many agents: grouping tickets and tracing code share no files, so the triager and the
tracer run in parallel under one coordinator. The fix proposer depends on the trace, so it runs
after. The fix itself touches one function and its test, so it stays with one session under plan
approval. Replies go out only after the fix ships, so they are a separate, last step.

## Controls + owner

| Control | Setting |
|---|---|
| Access (read, write, run) | Triager and tracer: read, search, execute. Fix proposer: read, search. Coordinator: read, search, agent. `issue-triage`: read permissions and `add-labels` only. `incident-triage`: three allowlisted `gh` commands. Writes to `data/` denied for every session. |
| Acceptance checks | `npm run check` passes in CI. `tests/autopay-discount.test.ts` fails before the fix and passes after. Credits are integers in cents. No email, phone, card digits, or names in any brief, comment, or reply. |
| Limits | `issue-triage`: allowed label list, max 3, 10 minute timeout, `network: defaults`. `incident-triage`: dry run by default. Digest: one comment per hour. |
| Observability (run identity, outcome, duration, errors, usage) | Review Actions and session history for workflow, repository, actor, issue or commit, trigger, result, duration, errors, and credit usage where available. Exclude customer details. |
| Escalation | Low confidence, disagreeing findings, or instruction-like text in a ticket go to the owner instead of a fix. |
| Owner (reviews results, can pause runs) | GOAT billing team lead. Can disable `issue-triage` (`gh aw disable issue-triage`), pause the digest Automation, and approve or reject plans and the `incident-triage` checkpoint. |

## Cost + capacity

- **Expected frequency and concurrency**: Issue events, on-demand incident triage, and one hourly digest.
- **Per-run or periodic budget, based on observed usage**: Set after measuring a pilot; no baseline is assumed.
- **Alert and exception approver**: GOAT billing team lead.
- **Failure, partial-run, and retry handling**: Keep incomplete evidence out of customer replies. Redact before retrying, avoid duplicate comments, and send conflicting findings to the owner.

## Execution approach

Event-driven labeling (agentic workflow), a scheduled digest (Automation), on-demand deep triage
(dynamic workflow with a checkpoint), a human-approved fix and credits (plan mode), and replies
by a person after the fix ships.
