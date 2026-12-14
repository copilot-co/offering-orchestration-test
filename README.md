# GOAT: Orchestrating agents and agentic workflows

Hands-on exercises for the **Orchestrating Agents and Agentic Workflows** deck.

GOAT is a phone company with many moving parts: a phone catalog, plans, inventory across
warehouses, checkout, billing, support, and a storefront. Across five exercises you build an agent
system around the GOAT app, automate it, put guardrails around it, and run it end to end with a
person approving the plan.

The deck and the five exercises are the same for everyone. A **track** picks the starting
scenario, so a trainer can match the exercises to the audience.

## Where this offering fits

This is a portfolio capstone after basic agent fluency, not a feature survey. The core is
multi-agent coordination and Copilot Automations. You practice context handoffs, custom agents,
reusable skills, delegation, and review by building one system across five labs. Exercise 2
includes an access-dependent cloud-agent path with an equivalent local/session handoff.
Basic Copilot use, GitHub Intelligence, repository instructions, and MCP, plugins, and
extensions are assumed or covered only as needed. This positioning is not an audit of other courses.

Use the [shared decision and evidence guide](shared/docs/orchestration-decisions.md) throughout
your track. First choose how to execute the task. Only if you choose an Agentic Workflow,
separately decide how to deploy and invoke it. **Repo-local is the lab default.**
The [capstone template](shared/docs/AGENT-SYSTEM.md) records both choices and the evidence.

By the end, you should be able to justify an execution approach, coordinate bounded handoffs,
run a recurring assignment, and review a guarded change using actual run evidence.
Lab completion demonstrates these skills in a training scenario, not production readiness
or measured business impact.

The app lives in its own repository, [copilot-co/goat-app](https://github.com/copilot-co/goat-app),
so it can be reused for other demos and courses. This repository holds the tracks, guides,
scenarios, reference solutions, and the `goat.mjs` tool that applies them to your copy of goat-app.

## For trainers

Request public training repositories using the **Request a GOAT training environment** issue
form. The **Provision training** workflow runs automatically when the issue author has repository
write access.
See the [trainer provisioning guide](shared/docs/training-provisioning.md) for permissions,
access, and attendee instructions.

## Tracks

| Track | Starting scenario | Best for |
|---|---|---|
| [Broken build](tracks/broken-build/README.md) (default) | PR #42 fails the TypeScript build | Teams that live in pull requests and CI |
| [Launch day](tracks/launch-day/README.md) | A new phone and eSIM plan ship across catalog, inventory, plans, billing and storefront | Feature teams coordinating work across modules |
| [Customer fire drill](tracks/customer-fire-drill/README.md) | Support tickets spike after a billing change | Support, operations and incident response |
| [UI updating](tracks/ui-updating/README.md) | Redesign the product page and checkout from a design board image | Frontend and design teams |

## Exercises

| # | Exercise | Deck section |
|---|---|---|
| 0 | [Setup](shared/exercises/00-setup.md) | |
| 1 | Approaches to agent coordination: build your agent team, single agent, then multiple agents | Approaches to agent coordination |
| 2 | Coordinating multiple agents: `/fleet`, `/orchestrate`, and a Copilot app Project | Coordinating multiple agents |
| 3 | Automating workflows: an agentic workflow, a dynamic workflow, and a Copilot Automation | Automating workflows |
| 4 | Guardrails and human control: audit access, one safe output, a review checkpoint | Guardrails and human control |
| 5 | Design and run your agent system | Designing your agent system |

Each exercise builds on the one before it. The guides live in each track's `exercises/` folder.

## Quick start

```bash
gh repo clone copilot-co/offering-orchestration-test goat-exercises
export GOAT_EXERCISES="$PWD/goat-exercises"

gh repo clone copilot-co/goat-app goat
cd goat
npm ci
npm run check                                   # typecheck, tests, build
node "$GOAT_EXERCISES/scripts/goat.mjs" list    # pick a track
```

[Exercise 0](shared/exercises/00-setup.md) turns that clone into your own GitHub repository and
applies your track's scenario.

## Repository layout

| Path | Contents |
|---|---|
| `tracks/index.json` | The tracks, in picker order |
| `tracks/track.schema.json` | The manifest format, described in [shared/docs/tracks.md](shared/docs/tracks.md) |
| `tracks/<track>/` | `track.json`, the track README, five guides, the scenario, and reference solutions |
| `shared/exercises/00-setup.md` | Setup for every track |
| `shared/docs/AGENT-SYSTEM.md` | The design template for Exercise 5 |
| `shared/docs/orchestration-decisions.md` | Common execution choices, deployment comparison, and learner evidence for all tracks |
| `shared/skills/` | Third-party skills copied with their licenses. See `THIRD_PARTY.md`. |
| `scripts/goat.mjs` | `list`, `validate`, `setup`, `catch-up` and `fix` |
| `scripts/catch-up.sh`, `scripts/open-pr-42.sh` | Short wrappers around `goat.mjs` |

## Falling behind

Every guide ends with a **Catch up** section. In short, inside your goat-app copy:

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up <track> 3   # bring main to the end of Exercise 3
git add -A && git commit -m "Catch up to exercise 3" && git push
```

Copilot automations are configured in GitHub, not in files, so Exercise 3C has a spec to follow
instead.

`goat.mjs` looks for your goat-app copy in this order: `--app <path>`, the `GOAT_APP_DIR`
environment variable, then the current directory.

## Feature references

- [Custom agents](https://docs.github.com/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/create-custom-agents)
- [Agent skills](https://docs.github.com/copilot/concepts/customizations/agent-skills)
- [Copilot CLI](https://docs.github.com/copilot/how-tos/copilot-cli/use-copilot-cli/overview)
- [GitHub Agentic Workflows](https://github.github.com/gh-aw/)
- [GitHub Changelog](https://github.blog/changelog/)
- [Awesome Copilot Learning Hub](https://awesome-copilot.github.com/learning-hub/)
