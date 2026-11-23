# Exercise 4 reference files

| File | Part |
|---|---|
| `.github/agents/*.agent.md` | 4A trimmed agent tools and Guardrail lines |
| `.github/skills/redact-customer-data/SKILL.md` | 4A redaction as a required first step |
| `docs/agent-access-audit.md` | 4A audit of every agent and workflow |
| `.github/workflows/issue-triage.md` and `.lock.yml` | 4B locked to one safe output type, `add-labels` |
| `.github/extensions/incident-triage/extension.mjs` | 4B/4C allowlist, dry run, and approval checkpoint |

`issue-triage.md` here is the final version without `staged: true`. The guide has you compile it
with `staged: true` first to prove what it would do.
