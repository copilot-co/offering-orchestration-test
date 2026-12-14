# Track: Launch day

GOAT is launching the **GOAT X2** phone and the **GOAT eSIM Unlimited** plan. Nothing is broken.
The work spans the catalog, inventory, plans, billing, and the storefront, and the question is
whether the app is ready. Across five exercises you build an agent system that checks launch
readiness, builds the launch in parallel and in order, automates the readiness check, puts
guardrails around it, and then ships the launch with a person approving every step.

**Best for:** teams that plan releases across several modules and want agents that coordinate the
work and report readiness.

## Setup

Follow [Exercise 0: Setup](../../shared/exercises/00-setup.md) and choose this track:

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" setup launch-day
```

This commits the launch brief, `docs/launch/x2-launch-brief.md`, to `main` in your goat-app copy,
creates the `launch` and `launch-ready` labels, and opens a **Launch GOAT X2** tracking issue with
five `X2 launch:` sub-issues. CI stays green. This track needs the React storefront in goat-app
(`web/`).

## Exercises

Use the [common decisions and evidence guide](../../shared/docs/orchestration-decisions.md)
throughout these five labs. Keep your single-agent baseline, choose execution before deployment,
and bring actual run and review evidence into the capstone. Repo-local is the lab default.

| # | Exercise | You build |
|---|---|---|
| 1 | [Approaches to agent coordination](exercises/01-approaches-to-agent-coordination.md) | api, backend, and ui specialists, a launch coordinator and the `launch-readiness-checklist` skill. One agent compared with three on "are we ready to launch the X2?". |
| 2 | [Coordinating multiple agents](exercises/02-coordinating-multiple-agents.md) | Catalog, inventory, and plan with `/fleet`, then contract, billing, and the launch page with `/orchestrate`, and a "GOAT X2 launch" Project. |
| 3 | [Automating workflows](exercises/03-automating-workflows.md) | Launch check (agentic workflow), `launch-readiness` (dynamic workflow) and a daily Copilot Automation. |
| 4 | [Guardrails and human control](exercises/04-guardrails-and-human-control.md) | An access audit with path boundaries, a one-output workflow, approval checkpoints and a ruleset. |
| 5 | [Design and run your agent system](exercises/05-design-your-agent-system.md) | A written design, and the launch shipped under approval with an all-green readiness report. |

```mermaid
flowchart LR
  E0[0 Setup: launch brief and issues] --> E1[1 Agent team checks readiness]
  E1 --> E2[2 Fleet modules, orchestrated launch page, Project]
  E2 --> E3[3 Readiness checks run automatically]
  E3 --> E4[4 Least privilege, checkpoints, ruleset]
  E4 --> E5[5 Ship under approval, all green]
```

## Files

| Path | Contents |
|---|---|
| `track.json` | The manifest that setup, catch-up and the bootstrap read |
| `scenario/` | The launch brief and the launch issues. Facilitator notes are in `scenario/README.md`. |
| `solutions/exercise-N/` | Reference files, laid out like a goat-app checkout |

## Catch up

Inside your goat-app copy, on `main`:

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up launch-day 3
git add -A && git commit -m "Catch up to exercise 3" && git push
```
