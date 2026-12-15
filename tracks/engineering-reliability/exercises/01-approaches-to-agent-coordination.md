# Exercise 1: Approaches to agent coordination

The warehouse needs reliable stock counts before it can safely confirm orders. A cycle count found
MonaSupply showing more stock than the shelf for four SKUs. Look for the error with two approaches:
first one agent investigating the initial failure, then a coordinated team of specialists taking the
investigation through to a root cause and a remediation recommendation. Then decide when each
approach is worth it. You will not change code here. Exercise 2 implements the recommendation.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/engineering-reliability/exercises/`. Run commands from the
> repository root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal

| Part | Time | You will | Evidence |
|---|---:|---|---|
| 1A Meet your team | 5 min | Inspect roles, tools, inputs, outputs, and the shared reporting contract | `team-review.md` with gaps and overlaps |
| 1B Single agent | 6 min | Investigate the initial failure and identify unanswered questions | `single-agent-finding.md` |
| 1C Coordinated agents | 11 min | Coordinate evidence gathering, root-cause analysis, and remediation recommendations | `multi-agent-finding.md` with a validated cause and recommendation |
| Reflection | 3 min | Compare the approaches | `decision-record.md` with a coordination choice for Exercise 2 |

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
- Which agent can recommend a fix, and what must it have before it does?
- Which part of the incident has no agent owner and belongs to a person?
- Where does a tool grant exceed what the role needs?

Refine a profile only if a deficiency would block this investigation, and note the reason in
`team-review.md`. Record tool-access problems but leave them for Exercise 4.

## 1B: Single agent: investigate the initial failure

Start a new Copilot CLI session with no custom agent selected. Record the start time, then paste:

```text
Work alone. Do not delegate to subagents or custom agents.

Warehouse staff found MonaSupply showing more stock than the shelf for four SKUs. Investigate this
initial failure using the incident issues, the files in docs/incidents/stock-drift/, and the order
rules in README.md. Do not edit files, start servers, or post inventory adjustments.

Return: which SKUs and quantities are affected; what the cycle count, request log, and ledger
excerpt each show; your initial hypotheses, each marked observed, inferred, or unverified with
evidence; what the slow order reads and repeated cancels do and do not explain; and a numbered list
of unanswered questions, with the evidence or test that would answer each.
```

When it finishes, record the end time and run `/usage`. Save the response, both times, and the usage
figures in `docs/coordination/single-agent-finding.md`. Then add your own notes:

- Which questions could this agent have answered by itself with more time or a broader prompt?
- Which questions need a different kind of evidence, such as git history or a running API?

Exit the session so the next part starts with fresh usage totals.

## 1C: Coordinated agents: from evidence to recommendation

Your team now takes the unanswered questions from 1B through three stages. Start a new Copilot CLI
session and record the start time.

### Plan the stages

In `docs/coordination/multi-agent-finding.md`, map the work before delegating. Assign each 1B
question to a task.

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
| One agent, step by step | Each step needs the previous result, or the work is small |
| Parallel subagents in one session (`/fleet` naming custom agents) | Tasks use different evidence and are reconciled in one place |
| Separate sessions (`copilot --agent=<name>` per task, or `/orchestrate` in the Copilot app) | Tasks need their own branch, long-lived context, or a different owner |

### Stage 1: Gather evidence

For parallel subagents, adapt this prompt to your plan:

```text
/fleet Gather evidence on why MonaSupply shows more stock than the shelf for the four SKUs in
docs/incidents/stock-drift/cycle-count-2026-12-11.csv. Start from the unanswered questions in
docs/coordination/single-agent-finding.md. Use the coordinate-investigation skill. No task edits files.
Task 1, @incident-investigator: from the incident issues, docs/incidents/stock-drift/,
docs/releases/, git history, and source code, rank hypotheses with supporting and disconfirming
evidence.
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
Record the validated cause, the rejected explanations, and who validated it. Mark which 1B questions
are now answered.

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

## Reflection

Write `docs/coordination/decision-record.md`:

| Criterion | Single agent (1B) | Coordinated agents (1C) |
|---|---|---|
| Quality and completeness of findings | | |
| 1B questions answered, and how | | |
| Execution time, start to result | | |
| Coordination overhead: planning, prompts, follow-ups, reconciliation | | |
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
- [ ] A single-agent finding with hypotheses, unanswered questions, time, and usage
- [ ] A staged plan, reconciliation table, targeted follow-up, and validated root cause
- [ ] An accepted remediation recommendation with tests, order, and scope
- [ ] A decision record comparing the approaches and choosing one for Exercise 2

Next: [Exercise 2: Coordinating multiple agents](02-coordinating-multiple-agents.md).
