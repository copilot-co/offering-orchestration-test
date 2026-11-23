# GOAT: Orchestrating agents and agentic workflows

Hands-on exercises for the **Orchestrating Agents and Agentic Workflows** deck.

GOAT is a phone company with many moving parts: a phone catalog, plans, inventory across
warehouses, checkout, billing, and support. A teammate just opened **PR #42, "Checkout
refactor"**, and the TypeScript build failed. Across five exercises you build an agent system that
investigates it, automates the investigation, puts guardrails around it, and then fixes it with a
person approving the plan.

Each exercise builds on the one before it. At the end you have a working agent system around a
working app.

The app lives in its own repository, [copilot-co/goat-app](https://github.com/copilot-co/goat-app),
so it can be reused for other demos and courses. This repository holds the guides, the PR #42
scenario, reference solutions, and the scripts that apply them to your copy of goat-app.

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
gh repo clone copilot-co/offering-orchestration-test goat-exercises
export GOAT_EXERCISES="$PWD/goat-exercises"

gh repo clone copilot-co/goat-app goat
cd goat
npm ci
npm run check      # typecheck, tests, build
```

[Exercise 0](exercises/00-setup.md) turns that clone into your own GitHub repository and opens
PR #42.

## Repository layout

| Path | Contents |
|---|---|
| `.github/copilot-instructions.md` | Repository instructions for Copilot |
| `exercises/` | The exercise guides |
| `scenarios/pr-42/` | The PR #42 change, its description, and a reference fix |
| `solutions/exercise-N/` | Reference files for each exercise, laid out like a goat-app checkout |
| `scripts/open-pr-42.sh` | Opens PR #42 in your goat-app copy |
| `scripts/catch-up.sh N` | Copies the reference files for exercises 1 to N into your goat-app copy |
| `docs/AGENT-SYSTEM.md` | The design template for Exercise 5 |

## Falling behind

Every guide ends with a **Catch up** section. In short, inside your goat-app copy:

```bash
"$GOAT_EXERCISES/scripts/catch-up.sh" 3   # bring main to the end of Exercise 3
git add -A && git commit -m "Catch up to exercise 3" && git push
```

Copilot Automations are configured in GitHub, not in files, so Exercise 3C has a spec to follow
instead.

The scripts look for your goat-app copy in this order: `--app <path>`, the `GOAT_APP_DIR`
environment variable, then the current directory.

## Feature references

- [Custom agents](https://docs.github.com/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/create-custom-agents)
- [Agent skills](https://docs.github.com/copilot/concepts/customizations/agent-skills)
- [Copilot CLI](https://docs.github.com/copilot/how-tos/copilot-cli/use-copilot-cli/overview)
- [GitHub Agentic Workflows](https://github.github.com/gh-aw/)
- [GitHub Changelog](https://github.blog/changelog/)
- [Awesome Copilot Learning Hub](https://awesome-copilot.github.com/learning-hub/)
