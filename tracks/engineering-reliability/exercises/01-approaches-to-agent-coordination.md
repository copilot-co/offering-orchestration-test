# Exercise 1: Approaches to agent coordination

The warehouse needs reliable stock counts before it can safely confirm orders. Start with that
business need, then compare how a generalist and the provided specialists investigate it.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/engineering-reliability/exercises/`. Run commands from the
> repository root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal

| Part | You will | Evidence |
|---|---|---|
| 1A Read the requirement | Identify outcomes and constraints before assigning work | A list of facts, questions, and candidate work items |
| 1B Try one agent | Ask one generalist to explain the stock discrepancy | A short evidence-based finding |
| 1C Compare the team | Ask the provided investigator and auditor to answer the same question | A comparison table, dependency map, and coordination decision |

## Starting state

- The scenario is applied to MonaSupply v1.0.0, with the `incident-investigator`, `ledger-auditor`,
  `remediator`, and `verifier` profiles already in `.github/agents/`.
- The shared repository instructions and skills are installed under `.github/`.
- Do not create agents or skills. You are evaluating the supplied system.

## 1A: Read the requirement first

1. Read issue **Inventory accuracy: on-hand stock must match the shelf** and the MonaSupply README's
   order transition rules. Do not inspect source code yet.
2. Record the business outcome, what evidence proves it, and what must not happen. Then list possible
   work items and unknowns in `docs/coordination/dependency-map.md`.
3. Before choosing how to delegate, draw dependencies between the work items. Mark which work could
   happen independently and which needs evidence or a decision first.

## 1B: Ask one agent

Ask a generalist agent:

```text
The warehouse reports that MonaSupply shows more stock than staff can find. Based only on the
business requirement and the supplied incident evidence, what are the strongest explanations?
Separate observed facts from hypotheses. Cite exact files and rows. Name one test or observation
that would distinguish the leading explanations. Do not edit files or change inventory.
```

Save the response in `docs/coordination/single-agent-finding.md`. Mark each claim as observed,
inferred, or unverified.

## 1C: Ask the supplied team

Ask the coordinator to delegate the same question to `incident-investigator` and `ledger-auditor`.
The investigator should rank hypotheses from the incident artifacts. The auditor should run the
provided transition exercise against the local API. Require each agent to return evidence and a
claim that could be disproved.

Start MonaSupply in one terminal:

```bash
npm run dev
```

In another terminal:

```bash
node scripts/incident/exercise-transitions.js
```

Compare both responses with your single-agent finding. Do not accept a conclusion only because an
agent states it confidently.

| Review question | Single agent | Specialist team |
|---|---|---|
| Did it cite files or observed output? | | |
| Did it separate facts from hypotheses? | | |
| Could you reproduce its main claim? | | |
| What dependency or alternative did it miss? | | |

Finish `docs/coordination/dependency-map.md` and write
`docs/coordination/decision-record.md`. Choose whether to use one agent, parallel subagents in one
session, or separate coordinated sessions for the next exercise. Justify the choice using
independence, shared files, and dependency order.

### Why compare approaches?

Extra agents add coordination and review work. Use them when bounded work can proceed independently
or when distinct evidence sources need deliberate reconciliation. Keep one owner for shared files.

## You should now have

- [ ] A requirement-first dependency map
- [ ] A single-agent finding with facts, hypotheses, and evidence status
- [ ] A team finding checked against the API reproduction
- [ ] A decision record selecting a coordination approach for Exercise 2

Next: [Exercise 2: Coordinating multiple agents](02-coordinating-multiple-agents.md).
