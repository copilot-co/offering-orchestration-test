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
| 1A Meet your team | 6 min | Map each agent's responsibility, overlaps, and which tasks are independent or dependent | A summary you checked against the files |
| 1C Coordinated agents | 15 min | Coordinate evidence gathering, root-cause analysis, and a remediation recommendation | A validated cause and accepted recommendation in `docs/coordination/handoff.md` |
| 1B Reflection | 4 min | Discuss the coordination and choose an approach for Exercise 2 | Instructor-led discussion |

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

In a second terminal, create the folder for the handoff file and confirm the API responds:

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

Check the summary against the files until you can answer:

- **Each agent's responsibility.**
- **Which responsibilities overlap,** and whether the overlap is a problem.
- **Which tasks can run independently.** These are candidates to run at the same time.
- **Which tasks depend on another agent's output,** and which output each one waits for.

The summary stays in your session history for 1C. Refine a profile only if a deficiency would block
this investigation. If you notice a tool grant broader than an agent's role, leave it for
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

Start a new Copilot CLI session for 1C so its history and `/usage` figures cover only this work.

### Plan the stages

Before delegating, decide who owns each task and what it waits for, using the independent and
dependent tasks you identified in 1A:

- **Evidence gathering:** rank hypotheses from the evidence, release note, history, and source.
- **Evidence gathering:** reproduce stock movement for each transition path.
- **Root-cause analysis:** reconcile reports, follow up, and validate the cause.
- **Remediation recommendation:** recommend the smallest fix and the tests that prove it.

Use the independence test in the `coordinate-investigation` skill. Which tasks can run at the same
time, and which must wait? Then choose an approach:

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

While it runs, use `/tasks` to see the subagent tasks and press Enter on one for details. Check
whether the tasks ran at the same time and whether the main agent did any of the work itself.

### Stage 2: Analyze the root cause

Review the reconciliation table in the `/fleet` output. A confident claim is not evidence. A second
cancel that returned 409 tells you about the retry, not whether the first cancel moved stock
correctly. For each conflict or unsupported claim, send one targeted follow-up to the agent best
placed to answer it. For example:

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

Write the validated cause in `docs/coordination/handoff.md`: the cause, the file, line, and commit
that support it, and the explanations you rejected. The remediator and Exercise 2 read this file,
so keep it to what they need.

### Stage 3: Recommend the remediation

This stage depends on the validated cause. Hand it to the remediator for a recommendation only:

```text
@remediator Using the validated cause in docs/coordination/handoff.md, recommend a
remediation. Do not edit files. Use the coordinate-investigation skill. Return: the smallest code
change and the file and lines it touches; the regression tests that should fail before the fix and
pass after, with their files; which transitions the fix must preserve; the order the work must happen
in; and what is out of scope, including any correction of production stock.
```

Check the recommendation against the README rules and the evidence. Reject anything aimed at
latency or retries, and anything that changes inventory data. Ask a follow-up if the recommendation
is missing a test or a preserved transition. Add the accepted recommendation to `handoff.md`, with
any decisions that belong to a person. Commit `docs/coordination/handoff.md`; Exercise 2 starts from
it. Run `/usage` to see what the session consumed.

## 1B: Reflection

Your instructor leads a short discussion of these questions. There is nothing to write. Use your
session history, the `/tasks` view, and your `/usage` figures as evidence. If `/usage` does not show
a figure for your account, say so rather than estimating it.

1. Which parts of this task could a single agent have handled effectively?
2. Where did coordinating multiple agents add value, and what overhead did it introduce?
3. How will you coordinate the implementation in Exercise 2, and why? Consider dependency order and
   which files each task would change.

Carry your answer to the third question into Exercise 2.

## You should now have

- [ ] A checked view of each agent's responsibility, overlaps, and independent and dependent tasks
- [ ] Reconciled findings, a targeted follow-up, and a root cause you validated yourself
- [ ] A committed `docs/coordination/handoff.md` with the validated cause and accepted remediation
      recommendation, including tests, order, and scope
- [ ] A coordination approach for Exercise 2, from the discussion

Next: [Exercise 2: Coordinating multiple agents](02-coordinating-multiple-agents.md).
