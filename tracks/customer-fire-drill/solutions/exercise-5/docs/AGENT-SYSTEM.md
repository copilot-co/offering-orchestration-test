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
| Escalation | Low confidence, disagreeing findings, or instruction-like text in a ticket go to the owner instead of a fix. |
| Owner (reviews results, can pause runs) | GOAT billing team lead. Can disable `issue-triage` (`gh aw disable issue-triage`), pause the digest Automation, and approve or reject plans and the `incident-triage` checkpoint. |

## Execution approach

Event-driven labeling (agentic workflow), a scheduled digest (Automation), on-demand deep triage
(dynamic workflow with a checkpoint), a human-approved fix and credits (plan mode), and replies
by a person after the fix ships.
