# Orchestrating Agents & Agentic Workflows

An advanced, four-hour instructor-led GitHub Copilot offering for experienced developers. It focuses
on engineering decisions: how to divide work, coordinate agents, evaluate evidence, protect
decisions, and verify outcomes.

The application is [MonaSupply](https://github.com/copilot-co/MonaSupply-test-repo), an internal operations
app for products, inventory, and orders. Choose one of two tracks. Both use the same five exercises
and learning objectives; the business scenario changes.

## Tracks

| Track | Scenario | Best for |
|---|---|---|
| [Engineering Reliability](tracks/engineering-reliability/README.md) | Investigate an inventory accuracy incident, fix the cause, and prevent recurrence | Reliability, quality, and operations teams |
| [Feature Delivery](tracks/feature-delivery/README.md) | Coordinate supplier purchase orders across contracts, API, inventory, and web | Product engineering teams delivering across components |

Both tracks target [the latest MonaSupply release](https://github.com/copilot-co/MonaSupply-test-repo/releases).
The app remains unchanged upstream. Track scenarios add overlays to each learner's copy.

## Audience and prerequisites

Participants are expected to understand GitHub Copilot, custom agents, repository instructions,
agent skills, and basic delegation. Those are preconfigured in the learner repository. Exercises
focus on evaluating and refining the provided system, not building it from scratch.

See [shared learning objectives](shared/docs/learning-objectives.md) and [Exercise 0: Setup](shared/exercises/00-setup.md).

## Exercise progression

| # | Exercise | Minutes | Deck section |
|---|---|---:|---|
| 0 | [Setup](shared/exercises/00-setup.md) | Before class | |
| 1 | Approaches to agent coordination | 20 | Approaches to agent coordination |
| 2 | Coordinating multiple agents | 35 | Coordinating multiple agents |
| 3 | Automating workflows | 45 | Automating workflows |
| 4 | Guardrails and human control | 30 | Guardrails and human control |
| 5 | Design your agent system | 20 | Design your agent system |

Autonomy increases across the exercises. Exercise 1 provides ready-to-use prompts; Exercise 5
provides a business brief and leaves system design to participants.

## For trainers

Use the **Request a training environment** issue form to provision learner repositories. Read the
[provisioning guide](shared/docs/training-provisioning.md) for permissions, preflight checks, and
attendee setup. The [facilitator guide](instructor/facilitator-guide.md) has the four-hour run of
show, rehearsal checklist, and presentation handoff. Instructor materials stay out of learner repos.

## Repository layout

| Path | Contents |
|---|---|
| `tracks/index.json` | Two tracks and picker order |
| `tracks/track.schema.json` | Manifest format |
| `tracks/<track>/` | Track overview, five guides, scenario files, and agent profiles |
| `shared/agent-system/` | Preconfigured MonaSupply instructions, skills, and verifier agent |
| `shared/exercises/00-setup.md` | Setup for all tracks |
| `shared/docs/coordination-by-surface.md` | Coordination commands and equivalents for Copilot CLI, the Copilot app, and GitHub.com |
| `shared/docs/AGENT-SYSTEM.md` | Optional Exercise 5 system design reference |
| `shared/docs/learning-objectives.md` | Shared audience and objectives |
| `shared/skills/` | Third-party skills, copied unchanged with licenses |
| `instructor/` | Facilitator guide and answer keys, excluded from provisioning |
| `scripts/training.mjs` | Track listing, validation, and scenario setup |
| `scripts/provision-training.mjs` | Guarded training repository provisioning |

```bash
gh repo clone copilot-co/offering-orchestration-test training
export TRAINING_DIR="$PWD/training"
gh repo fork copilot-co/MonaSupply-test-repo --clone --remote
```

See the [setup guide](shared/exercises/00-setup.md) for pinning your working copy to the latest
MonaSupply release, installing dependencies, and applying a track.

## Capability references

- [Custom agents](https://docs.github.com/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/create-custom-agents)
- [Agent skills](https://docs.github.com/copilot/concepts/customizations/agent-skills)
- [Copilot CLI](https://docs.github.com/copilot/how-tos/copilot-cli/use-copilot-cli/overview)
- [GitHub Agentic Workflows](https://github.github.com/gh-aw/)
- [GitHub Changelog](https://github.blog/changelog/)
- [Awesome Copilot Learning Hub](https://awesome-copilot.github.com/learning-hub/)
