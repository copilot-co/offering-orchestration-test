# Exercise 1: Approaches to agent coordination

Purchasing staff need purchase orders that connect supplier deliveries to stock changes. Start with
the business requirements, map the work, and compare a generalist with the provided specialists.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/feature-delivery/exercises/`. Run commands from the repository
> root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal

| Part | You will | Evidence |
|---|---|---|
| 1A Read the brief | Identify outcomes, constraints, and questions before assigning work | A list of work items and dependencies |
| 1B Try one agent | Ask one generalist how to deliver purchasing | A finding with evidence and assumptions marked |
| 1C Compare the team | Ask the provided specialists to map the same requirement | A review table, dependency map, and coordination decision |

## Starting state

- The business brief, purchase order issues, and agent profiles are already present.
- The provided roles include a requirements analyst, contracts steward, API builder, web builder,
  and shared verifier.
- Do not create agents or skills. Evaluate the provided system.

## 1A: Read the requirement first

1. Read the supplier purchase order brief and the MonaSupply README's module ownership rules. Do not
   inspect implementation code yet.
2. List the customer outcome, acceptance criteria, constraints, and unresolved policy questions.
3. Map work items and dependencies in `docs/coordination/dependency-map.md`. Identify the shared
   contracts as a dependency and name the owner of each likely shared file.

## 1B: Ask one agent

Ask one generalist:

```text
Based on the supplier purchase order brief, what must change in MonaSupply and in what order?
Separate requirements from assumptions. Identify file and module ownership, dependencies, and
questions that need a business decision. Cite the brief and repository documentation. Do not edit
files or decide the partial-receipt policy.
```

Save the response in `docs/coordination/single-agent-finding.md`. Mark unsupported assumptions.

## 1C: Ask the supplied team

Ask the coordinator to delegate the same question to `requirements-analyst`,
`contracts-steward`, `api-builder`, and `web-builder`. Have the analyst identify acceptance criteria;
the steward outline contract dependencies; the builders identify their boundaries; and the verifier
list checks. Ask for independent findings only, not edits.

| Review question | Single agent | Specialist team |
|---|---|---|
| Did it cite acceptance criteria and module boundaries? | | |
| Did it identify contract-first dependencies? | | |
| Did it distinguish requirements from assumptions? | | |
| Did it leave policy to a human? | | |

Complete `docs/coordination/dependency-map.md` and
`docs/coordination/decision-record.md`. Choose one agent, parallel subagents in one session, or
separate coordinated sessions for Exercise 2. Explain the decision using file ownership and
dependency order.

## You should now have

- [ ] A requirement-first dependency map with one owner per shared file
- [ ] Generalist and specialist findings assessed against the brief
- [ ] A decision record selecting a coordination approach for Exercise 2

Next: [Exercise 2: Coordinating multiple agents](02-coordinating-multiple-agents.md).
