# Track: Customer fire drill

A billing change added an **autopay discount** of $5.00 a month. Since then, support tickets have
spiked. Customers on autopay say they pay more, not less. Across five exercises you build an agent
system that triages and redacts the tickets, traces the symptom to the code, automates the triage,
puts guardrails around customer data, and then ships the fix and the credits with a person
approving the plan.

**Best for:** teams that handle customer reports and want agents that work safely with customer
data.

## Setup

Follow [Exercise 0: Setup](../../shared/exercises/00-setup.md) and choose this track:

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" setup customer-fire-drill
```

This commits the autopay change and `data/support-tickets.json` to `main` in your goat-app copy,
creates the track labels, and opens six customer issues. CI stays green: no test covers the
discount yet.

## Exercises

Use the [common decisions and evidence guide](../../shared/docs/orchestration-decisions.md)
throughout these five labs. Keep your single-agent baseline, choose execution before deployment,
and bring actual run and review evidence into the capstone. Repo-local is the lab default.

| # | Exercise | You build |
|---|---|---|
| 1 | [Approaches to agent coordination](exercises/01-approaches-to-agent-coordination.md) | A ticket triager, a code tracer, a fix proposer, a coordinator, and the `incident-brief` and `redact-customer-data` skills. One agent compared with three on what drives the ticket spike. |
| 2 | [Coordinating multiple agents](exercises/02-coordinating-multiple-agents.md) | Billing tests, a ticket category filter, and a redaction helper with `/fleet`; the reproduce, fix, and credits plan with `/orchestrate`; and a "Billing incident" Project. |
| 3 | [Automating workflows](exercises/03-automating-workflows.md) | Issue triage (agentic workflow), `incident-triage` (dynamic workflow) and an hourly ticket digest (Copilot Automation). |
| 4 | [Guardrails and human control](exercises/04-guardrails-and-human-control.md) | An access audit with read-only customer data, a labels-only workflow, and approval checkpoints. |
| 5 | [Design and run your agent system](exercises/05-design-your-agent-system.md) | A written design, and the full loop that ships the fix and credits and closes the issues. |

```mermaid
flowchart LR
  E0[0 Setup: tickets spike] --> E1[1 Agent team finds the cause]
  E1 --> E2[2 Fleet helpers, orchestrated fix plan, Project]
  E2 --> E3[3 Triage runs automatically]
  E3 --> E4[4 Read-only data and checkpoints]
  E4 --> E5[5 Fix and credits under plan approval]
```

## Files

| Path | Contents |
|---|---|
| `track.json` | The manifest that setup, catch-up and the bootstrap read |
| `scenario/` | The autopay change, the support tickets, the customer issues, and a reference fix. Facilitator notes are in `scenario/README.md`. |
| `solutions/exercise-N/` | Reference files, laid out like a goat-app checkout |

## Catch up

Inside your goat-app copy, on `main`:

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up customer-fire-drill 3
git add -A && git commit -m "Catch up to exercise 3" && git push
```

Catch-up never applies the billing fix. The fix ships in Exercise 5. To apply the reference fix:

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" fix customer-fire-drill
```
