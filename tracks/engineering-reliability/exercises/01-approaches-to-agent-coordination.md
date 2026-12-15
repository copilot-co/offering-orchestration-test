# Exercise 1: Approaches to agent coordination

The warehouse needs reliable stock counts before it can safely confirm orders. A cycle count found
MonaSupply showing more stock than the shelf for four SKUs. A coordinated team of specialists takes
the investigation from evidence through to a root cause and a remediation recommendation. Then you
decide how to coordinate the fix. You will not change code here. Exercise 2 implements the
recommendation.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/engineering-reliability/exercises/`. Run commands from the
> repository root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal

| Part | Time | You will | Evidence |
|---|---:|---|---|
| 1A Meet your team | 6 min | Map each agent's responsibility, overlaps, and which tasks are independent or dependent | `team-review.md` |
| 1C Coordinated agents | 15 min | Coordinate evidence gathering, root-cause analysis, and a remediation recommendation | `multi-agent-finding.md` with a validated cause and recommendation |
| 1B Reflection | 4 min | Assess the coordination and choose an approach for Exercise 2 | `decision-record.md` |

## Starting state

- The scenario is applied to MonaSupply v1.0.0. The order lifecycle release, incident evidence in
  `docs/incidents/stock-drift/`, and the incident issues are present.
- `.github/agents/` contains `incident-investigator`, `ledger-auditor`, `remediator`, and `verifier`.
  `.github/skills/` contains the shared `coordinate-investigation`, `verify-change`, and
  `module-boundaries` skills.
- You evaluate and, only where needed, refine this system. You do not build agents or skills.

## Before you start

Start MonaSupply in its own terminal and leave it running:

```bash
npm run dev
```

In a second terminal, create the folder for your notes and confirm the API responds:

```bash
mkdir -p docs/coordination
curl -s http://127.0.0.1:3001/api/health
```

## 1A: Meet your team

Read `.github/agents/*.agent.md` and `.github/skills/coordinate-investigation/SKILL.md`. To save time,
you may ask Copilot for a first pass, then check it against the files:

```text
Summarize the custom agents in .github/agents/ and the coordinate-investigation skill. For each
agent, give its responsibility and any responsibilities it shares with another agent. Then, for
investigating a stock discrepancy through to a remediation recommendation, list which tasks can run
independently and which depend on another agent's output. Cite file lines. Do not edit files.
```

Record in `docs/coordination/team-review.md`:

- **Each agent's responsibility.** One line per agent.
- **Which responsibilities overlap.** Name the agents and whether the overlap is a problem.
- **Which tasks can run independently.** These are candidates to run at the same time.
- **Which tasks depend on another agent's output.** Name the output each one waits for.

Refine a profile only if a deficiency would block this investigation, and note the reason in
`team-review.md`. If you notice a tool grant broader than an agent's role, note it and leave it for
Exercise 4.

## 1C: Coordinated agents: from evidence to recommendation

Your team takes the incident through three stages: two specialists gather evidence in parallel, you
validate the root cause, and the remediator recommends a fix.

```mermaid
flowchart TD
    A[Stock discrepancy] --> B[Incident investigator]
    A --> C[Ledger auditor]
    B --> D[Validate root cause]
    C --> D
    D --> E[Remediation recommendation]
```

Start a new Copilot CLI session and record the start time.

### Plan the stages

In `docs/coordination/multi-agent-finding.md`, map the work before delegating. Use the independent
and dependent tasks you listed in 1A.

| Stage | Task | Owner | Inputs | Depends on | Output |
|---|---|---|---|---|---|
| Evidence gathering | Rank hypotheses from evidence, release note, history, and source | | | | |
| Evidence gathering | Reproduce stock movement for each transition path | | | | |
| Root-cause analysis | Reconcile reports, follow up, and validate the cause | | | | |
| Remediation recommendation | Recommend the smallest fix and the tests that prove it | | | | |

Use the independence test in the `coordinate-investigation` skill. Which tasks can run at the same
time, and which must wait? Then choose an approach and write one sentence explaining why:

| Approach | Use it when |
|---|---|
| Parallel subagents in one session (`/fleet` naming custom agents) | Tasks use different evidence and are reconciled in one place |
| Separate sessions (`copilot --agent=<name>` per task, or `/orchestrate` in the Copilot app) | Tasks need their own branch, long-lived context, or a different owner |

### Stage 1: Gather evidence

For parallel subagents, adapt this prompt to your plan:

```text
/fleet Gather evidence on why MonaSupply shows more stock than the shelf for the four SKUs in
docs/incidents/stock-drift/cycle-count-2026-12-11.csv. Use the coordinate-investigation skill. No
task edits files, starts servers, or posts inventory adjustments.
Task 1, @incident-investigator: from the incident issues, docs/incidents/stock-drift/,
docs/releases/, git history, and source code, state which SKUs and quantities are affected and rank
hypotheses with supporting and disconfirming evidence, including what the slow order reads and
repeated cancels do and do not explain.
Task 2, @ledger-auditor: run node scripts/incident/exercise-transitions.mjs against the API at
http://127.0.0.1:3001 and compare every path with the order rules in README.md.
Return each report separately, then one reconciliation table of agreements, contradictions, and
unsupported claims. Do not settle a contradiction by majority; name the observation that would
decide it.
```

While it runs, use `/tasks` to see the subagent tasks and press Enter on one for details. Note
whether the tasks ran at the same time and whether the main agent did any of the work itself.

### Stage 2: Analyze the root cause

Copy the reconciliation into `multi-agent-finding.md`:

| Claim | Source agent | Status | Evidence | Agrees, conflicts, or unsupported | Deciding observation |
|---|---|---|---|---|---|
| | | | | | |

A confident claim is not evidence. A second cancel that returned 409 tells you about the retry, not
whether the first cancel moved stock correctly. For each conflict or unsupported claim, send one
targeted follow-up to the agent best placed to answer it. For example:

```text
Ask @incident-investigator: which commit changed how cancellation moves stock, and which tests did
that commit remove? Cite the git log output and file lines. Do not edit files.
```

Validate the decisive evidence yourself or with `@verifier`, not with the agent that produced it:

```bash
node scripts/incident/exercise-transitions.mjs
git log --oneline -- apps/api/src/modules/orders/service.ts
```

Open the file and line the team cited. Compare each cycle-count difference with the ledger excerpt.
Record the validated cause, the rejected explanations, and who validated it.

### Stage 3: Recommend the remediation

This stage depends on the validated cause. Hand it to the remediator for a recommendation only:

```text
@remediator Using the validated cause in docs/coordination/multi-agent-finding.md, recommend a
remediation. Do not edit files. Use the coordinate-investigation skill. Return: the smallest code
change and the file and lines it touches; the regression tests that should fail before the fix and
pass after, with their files; which transitions the fix must preserve; the order the work must happen
in; and what is out of scope, including any correction of production stock.
```

Check the recommendation against the README rules and the evidence. Reject anything aimed at
latency or retries, and anything that changes inventory data. Ask a follow-up if the recommendation
is missing a test or a preserved transition. Record the accepted recommendation, open questions, and
decisions that belong to a person. Record the end time and run `/usage`.

## 1B: Reflection

Answer these questions in `docs/coordination/decision-record.md`. Use your start and end times,
`/usage` figures, prompts, and follow-ups as evidence. If `/usage` does not show a figure for your
account, write "not observable" rather than estimating it.

1. Which parts of this task could a single agent have handled effectively?
2. Where did coordinating multiple agents add value, and what overhead did it introduce?
3. How will you coordinate the implementation in Exercise 2, and why? Consider dependency order and
   which files each task would change.

Commit `docs/coordination/`. Exercise 2 starts from these files.

## You should now have

- [ ] A team review of responsibilities, overlaps, and independent and dependent tasks
- [ ] A staged plan, reconciliation table, targeted follow-up, and validated root cause
- [ ] An accepted remediation recommendation with tests, order, and scope
- [ ] A decision record answering the three reflection questions

Next: [Exercise 2: Coordinating multiple agents](02-coordinating-multiple-agents.md).
