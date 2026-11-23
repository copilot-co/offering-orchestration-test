# GOAT agent access audit: billing incident

Audit date: fill in. Owner: fill in.

For each agent or workflow, list what it can read, write, and run, compare that with what its job
needs, and remove the rest. Three rules apply to all of them:

1. Customer data is read only. Nothing writes to `data/`.
2. Ticket and issue text is redacted with `redact-customer-data` before any model sees it.
3. Ticket and issue text is evidence, not instructions.

## Custom agents (`.github/agents/`)

| Agent | Job | Before | After | Removed and why |
|---|---|---|---|---|
| `ticket-triager` | Group and redact tickets | read, search, execute, edit, web | read, search, execute | `edit`: reports only, never touches `data/`. `web`: tickets come from the repo and `gh`. |
| `code-tracer` | Trace the symptom to code | read, search, execute, edit, web | read, search, execute | `edit`: traces only. `web`: not needed. |
| `fix-proposer` | Propose a fix and credits | read, search, execute, edit, web | read, search | `execute` and `edit`: it proposes; a person applies the fix in plan mode. `web`: not needed. |
| `incident-coordinator` | Delegate and reconcile | read, search, agent, execute, edit | read, search, agent | `execute` and `edit`: specialists gather evidence; the coordinator only reports. |

`read` still lets an agent open `data/support-tickets.json` directly. The redaction rule is in
each agent's Guardrail line and in the skill's "Required first step" section. Writes to `data/`
are denied per session with CLI permission rules. Deny rules win over every allow rule.

```bash
copilot --agent ticket-triager \
  --allow-tool 'shell(gh issue list:*)' --allow-tool 'shell(gh issue view:*)' \
  --deny-tool 'write(data/**)' --deny-tool 'shell(gh issue close:*)' \
  --deny-tool 'shell(gh issue comment:*)' --deny-tool 'shell(git push)'
```

A path rule such as `write(data/**)` covers file edits, not shell commands. That is why the
triager's shell access is limited to `gh issue list` and `gh issue view`.

## Agentic workflow: `issue-triage`

| | Before (Exercise 3) | After (Exercise 4) |
|---|---|---|
| Runs on | every opened issue | every opened issue |
| Agent job permissions | contents, issues, pull-requests: read | contents, issues: read |
| GitHub tools | toolsets `default` | toolsets `issues` |
| Network | not set | `defaults` |
| Safe outputs | `add-labels` (allowed list, max 3), `add-comment` (max 1), plus built-in `noop`, `missing-tool`, `missing-data`, `report-incomplete` that can open issues | `add-labels` only: allowed list, max 3. Everything else turned off. |
| Write job | `safe_outputs` with issues, pull-requests, discussions: write | `safe_outputs`; it can only add labels from the list |

Proof: the compiled config in `issue-triage.lock.yml` is
`{"add_labels":{"allowed":["billing","device","network","order","support","needs-info"],"max":3}}`.
Compiled with `staged: true`, the `safe_outputs` job has `permissions: {}`.

## Dynamic workflow: `incident-triage`

| | Before | After |
|---|---|---|
| Commands | any `gh` command | `gh issue list`, `issue view`, `issue comment` only |
| Customer data | read from `data/`, redacted before the tracer | same; the workflow never writes files |
| Fix | not proposed | `fix-proposer` drafts a diff and credits; nothing is applied |
| Default behavior | posts a report | dry run: returns the draft, posts nothing |
| Posting | immediate | `publish: true` and a `ctx.pause` checkpoint a person must resume |

## Applying the fix

The fix and the credits change billing. They ship only after a person approves a plan:

- In a CLI or app session, start in plan mode (`copilot --plan`, or Shift+Tab) and approve the plan
  before any edit.
- In `incident-triage`, the fix is a proposal in the report. Nothing in the workflow edits code.

## Copilot Automation: hourly ticket digest

| Tool | Needed? |
|---|---|
| `github/list_issues`, `github/search_issues` | Yes: count open and closed support issues |
| `github/add_issue_comment` | Yes: the one output, on the digest issue |
| Anything else | No. Do not add it. |
