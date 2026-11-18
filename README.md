# GOAT: Orchestrating agents and agentic workflows

Hands-on exercises for the **Orchestrating Agents and Agentic Workflows** deck.

GOAT is a phone company with many moving parts: a phone catalog, plans, inventory across
warehouses, checkout, billing, and support. A teammate just opened **PR #42, "Checkout
refactor"**, and the TypeScript build failed. Across five exercises you build an agent system that
investigates it, automates the investigation, puts guardrails around it, and then fixes it with a
person approving the plan.

Each exercise builds on the one before it. At the end you have a working agent system around a
working app.

## Exercises

| # | Exercise | Deck section | You build |
|---|---|---|---|
| 0 | [Setup](exercises/00-setup.md) | | Your copy of GOAT and the failing PR #42 |
| 1 | [Approaches to agent coordination](exercises/01-approaches-to-agent-coordination.md) | Approaches to agent coordination | Three investigator agents, a coordinator, and a skill. Single-agent vs multi-agent review of PR #42. |
| 2 | [Coordinating multiple agents](exercises/02-coordinating-multiple-agents.md) | Coordinating multiple agents | Missing tests with `/fleet`. eSIM activation with `/orchestrate`. |
| 3 | [Automating workflows](exercises/03-automating-workflows.md) | Automating workflows | CI Doctor (agentic workflow), `ci-triage` (dynamic workflow), and an hourly Copilot Automation |
| 4 | [Guardrails and human control](exercises/04-guardrails-and-human-control.md) | Guardrails and human control | An access audit, a one-output workflow, and approval checkpoints |
| 5 | [Design and run your agent system](exercises/05-design-your-agent-system.md) | Designing your agent system | A written design, and the full loop that closes PR #42 |

```mermaid
flowchart LR
  E0[0 Setup: PR #42 fails] --> E1[1 Agent team investigates]
  E1 --> E2[2 Fleet tests and orchestrated eSIM]
  E2 --> E3[3 Investigation runs automatically]
  E3 --> E4[4 Least privilege and checkpoints]
  E4 --> E5[5 Fix under plan approval, CI green]
```

## Quick start

```bash
npm ci
npm run check      # typecheck, tests, build
npm run build && npm start   # http://localhost:3000
```

## Repository layout

| Path | Contents |
|---|---|
| `src/`, `public/`, `tests/` | The GOAT app: Express API, storefront, and Vitest tests |
| `.github/workflows/ci.yml` | The **CI** workflow that fails on PR #42 |
| `.github/copilot-instructions.md` | Repository instructions for Copilot |
| `exercises/` | The exercise guides |
| `scenarios/pr-42/` | The PR #42 change, its description, and a reference fix |
| `solutions/exercise-N/` | Reference files for each exercise |
| `scripts/open-pr-42.sh` | Opens PR #42 |
| `scripts/catch-up.sh N` | Copies the reference files for exercises 1 to N into the repo |
| `docs/AGENT-SYSTEM.md` | The design template for Exercise 5 |

## Falling behind

Every guide ends with a **Catch up** section. In short:

```bash
scripts/catch-up.sh 3   # bring main to the end of Exercise 3
git add -A && git commit -m "Catch up to exercise 3" && git push
```

Copilot Automations are configured in GitHub, not in files, so Exercise 3C has a spec to follow
instead.

## Feature references

- [Custom agents](https://docs.github.com/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/create-custom-agents)
- [Agent skills](https://docs.github.com/copilot/concepts/customizations/agent-skills)
- [Copilot CLI](https://docs.github.com/copilot/how-tos/copilot-cli/use-copilot-cli/overview)
- [GitHub Agentic Workflows](https://github.github.com/gh-aw/)
- [GitHub Changelog](https://github.blog/changelog/)
- [Awesome Copilot Learning Hub](https://awesome-copilot.github.com/learning-hub/)
