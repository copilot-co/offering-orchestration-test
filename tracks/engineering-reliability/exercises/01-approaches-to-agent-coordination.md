# Exercise 1: Approaches to agent coordination

The warehouse needs reliable stock counts before it can safely confirm orders. A cycle count found
MonaSupply showing more stock than the shelf for four SKUs. Investigate the cause twice, once with a
single agent and once with the provided specialist team, then decide when each approach is worth it.
You will not fix the defect here. Exercise 2 implements the fix from the finding you validate.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/engineering-reliability/exercises/`. Run commands from the
> repository root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal

| Part | Time | You will | Evidence |
|---|---:|---|---|
| 1A Evaluate your agent team | 5 min | Inspect roles, tools, inputs, outputs, and the shared reporting contract | `team-review.md` with gaps and overlaps |
| 1B Single-agent approach | 6 min | Investigate the stock discrepancy with one agent | `single-agent-finding.md` with evidence, open questions, and limits |
| 1C Multi-agent approach | 10 min | Plan, run, reconcile, follow up, and validate with specialists | `multi-agent-finding.md` with a validated root cause |
| Reflection | 4 min | Compare the approaches | `decision-record.md` with a coordination choice for Exercise 2 |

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

## 1A: Evaluate your agent team

Read `.github/agents/*.agent.md` and `.github/skills/coordinate-investigation/SKILL.md`. To save time,
you may ask Copilot for a first pass, then check it against the files:

```text
Summarize the custom agents in .github/agents/ and the coordinate-investigation skill as one table:
agent, responsibility, tools, expected inputs, expected output, and what it must not do. Then list
gaps, overlapping responsibilities, and tool grants broader than the stated responsibility. Cite
file lines. Do not edit files.
```

Record in `docs/coordination/team-review.md`:

| Agent | Responsibility | Tools and boundaries | Inputs | Output | Gap or overlap |
|---|---|---|---|---|---|
| | | | | | |

Answer these questions in a sentence each:

- Which agent reads git history and source? Which needs a running API?
- Which reporting contract do the agents share, and who reconciles their reports?
- Which part of the incident has no agent owner and belongs to a person?
- Where does a tool grant exceed what the role needs?

Refine a profile only if a deficiency would block this investigation, and note the reason in
`team-review.md`. Record tool-access problems but leave them for Exercise 4.

## 1B: Single-agent approach

Start a new Copilot CLI session with no custom agent selected. Record the start time, then paste:

```text
Work alone. Do not delegate to subagents or custom agents.

Investigation: warehouse staff found MonaSupply showing more stock than the shelf for four SKUs in
docs/incidents/stock-drift/cycle-count-2026-12-11.csv. Determine the cause.

Use the incident issues, the files in docs/incidents/stock-drift/, the order rules in README.md,
git history, and source code. The API is running at http://127.0.0.1:3001, and you may run
node scripts/incident/exercise-transitions.mjs against it. Do not edit files, start servers, or
post inventory adjustments.

Return: the most likely cause with commit, file, and line; the observation that reproduces it; a
table of claims marked observed, inferred, or unverified, with evidence; what the slow order reads
and repeated cancels do and do not explain; open questions; and the limitations of this
investigation.
```

When it finishes, record the end time and run `/usage`. Save the response, both times, and the usage
figures in `docs/coordination/single-agent-finding.md`. Add one line on what this approach could not
do well. Exit the session so the next part starts with fresh usage totals.

## 1C: Multi-agent approach

Start a new Copilot CLI session and record the start time. Work through these steps in order.

### Plan the work

In `docs/coordination/multi-agent-finding.md`, map the investigation before delegating:

| Task | Owner | Inputs | Independent or depends on | Hands off to | Output |
|---|---|---|---|---|---|
| Rank hypotheses from incident evidence and history | | | | | |
| Reproduce stock movement for each transition path | | | | | |
| Reconcile the two reports | | | | | |
| Targeted follow-up, if needed | | | | | |
| Validate the consolidated finding | | | | | |

Use the independence test in the `coordinate-investigation` skill. Then choose one approach and
write one sentence explaining why:

| Approach | Use it when |
|---|---|
| One agent, step by step | Each step needs the previous result, or the work is small |
| Parallel subagents in one session (`/fleet` naming custom agents) | Read-only tasks use different evidence and are reconciled in one place |
| Separate sessions (`copilot --agent=<name>` per task, or `/orchestrate` in the Copilot app) | Tasks need their own branch, long-lived context, or a different owner |

### Run and observe

For parallel subagents, adapt this prompt to your plan:

```text
/fleet Investigate why MonaSupply shows more stock than the shelf for the four SKUs in
docs/incidents/stock-drift/cycle-count-2026-12-11.csv. Use the coordinate-investigation skill.
Task 1, @incident-investigator: from the incident issues, docs/incidents/stock-drift/,
docs/releases/, git history, and source code, rank hypotheses with supporting and disconfirming
evidence.
Task 2, @ledger-auditor: run node scripts/incident/exercise-transitions.mjs against the API at
http://127.0.0.1:3001 and compare every path with the order rules in README.md.
The tasks are independent and read-only. Return each report separately, then one reconciliation
table of agreements, contradictions, and unsupported claims. Do not settle a contradiction by
majority; name the observation that would decide it.
```

If you chose separate sessions, run `copilot --agent=incident-investigator` and
`copilot --agent=ledger-auditor` in two terminals with the matching task text.

While it runs, use `/tasks` to see the subagent tasks and press Enter on one for details. Note
whether the tasks ran at the same time and whether the main agent did any of the work itself.

### Reconcile and follow up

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

### Validate

Validate the decisive evidence yourself or with `@verifier`, not with the agent that produced it:

```bash
node scripts/incident/exercise-transitions.mjs
git log --oneline -- apps/api/src/modules/orders/service.ts
```

Open the file and line the team cited. Compare each cycle-count difference with the ledger excerpt.
Optionally, ask `@verifier` to run `npm test` and report why the suite passes on this release.

Finish `multi-agent-finding.md` with the consolidated finding: cause, file and line, reproduction,
rejected explanations, open questions, decisions that belong to a person, and who validated it.
Record the end time and run `/usage`.

## Reflection

Write `docs/coordination/decision-record.md`:

| Criterion | Single agent | Multi-agent |
|---|---|---|
| Quality and completeness of findings | | |
| Execution time, start to validated result | | |
| Coordination overhead: prompts, follow-ups, reconciliation | | |
| Resource consumption from `/usage` | | |
| Confidence in the final recommendation, and why | | |

`/usage` reports tokens per model, and AI credits on accounts with token-based billing. If a figure
is not shown for your account, write "not observable" rather than estimating it.

Then answer:

1. For this incident, when would one agent have been sufficient?
2. Where did multiple agents add value that justified their overhead, if anywhere?
3. Which approach will you use for the remediation in Exercise 2, and why? Consider dependency
   order and which files each task would change.

Commit `docs/coordination/`. Exercise 2 starts from these files.

## You should now have

- [ ] A team review naming gaps, overlaps, and the person who owns stock correction
- [ ] A single-agent finding with evidence status, open questions, limitations, time, and usage
- [ ] A work plan, reconciliation table, targeted follow-up, and validated root cause
- [ ] A decision record comparing the approaches and choosing one for Exercise 2

Next: [Exercise 2: Coordinating multiple agents](02-coordinating-multiple-agents.md).
