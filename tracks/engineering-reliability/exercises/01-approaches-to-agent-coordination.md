# Exercise 1: Approaches to agent coordination

The warehouse needs reliable stock counts before it can safely confirm orders. A cycle count found MonaSupply showing more stock than the shelf for four SKUs. A coordinated team of specialists takes the investigation from evidence through to a root cause and a remediation recommendation. Then you decide how to coordinate the fix. You will not change code here. Exercise 2 implements the recommendation.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/engineering-reliability/exercises/`. Run commands from the
> repository root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal (20 minutes)

| Part | Time | You will | Evidence |
|---|---:|---|---|
| 1A Meet your team | 3 min | Map each agent's responsibility, overlaps, and which tasks are independent or dependent | A summary you checked against the files |
| 1B Coordinated agents | 15 min | Coordinate evidence gathering, root-cause analysis, and a remediation recommendation | A validated cause and accepted recommendation in the session |
| 1C Reflection | 2 min | Discuss the coordination and choose an approach for Exercise 2 | Instructor-led discussion |

## Starting state

- The scenario is applied to MonaSupply v1.0.0. The order lifecycle release, incident evidence in
  `docs/incidents/stock-drift/`, and the incident issues are present.
- `.github/agents/` contains `incident-investigator`, `ledger-auditor`, `remediator`, and `verifier`.
  `.github/skills/` contains the shared `coordinate-investigation`, `verify-change`, and
  `module-boundaries` skills.
- You evaluate and, only where needed, refine this system. You do not build agents or skills.

## Choose a Copilot surface

- **Copilot CLI or app:** Open the prepared checkout. Use [`/fleet`](https://docs.github.com/copilot/concepts/agents/copilot-cli/fleet)
  for independent tasks in one session, or start separate sessions and reconcile their results yourself.
  In the CLI, inspect delegation with `/tasks`; in the app, watch the session activity.
- **[Copilot on the web](https://github.com/copilot):** Select your learner repository and the branch
  with the scenario and agent profiles pushed to GitHub. Start [separate cloud agent sessions](https://docs.github.com/en/copilot/how-tos/copilot-on-github/use-copilot-agents/kick-off-a-task)
  for the independent tasks and select the named custom agent in each. This route needs cloud agent
  access and uses learner-managed coordination, not `/fleet`. Watch the session logs and bring the
  results together in the session you kept for the exercise. If cloud agent is unavailable, use CLI
  or the app with your prepared checkout.

Keep your main session for both exercises. If you switch sessions or environments and cannot resume
it, ask Copilot for a short summary of the relevant evidence, decisions, and next step and paste it
into the destination session. No file is needed.

## Before the timed exercise

Start MonaSupply in its own terminal and leave it running:

```bash
npm run dev
```

In a second terminal, confirm the API responds:

```bash
curl -s http://127.0.0.1:3001/api/health
```

Use only your training instance. If a cloud agent cannot reach your local API, run the transition
probe in your terminal while the other investigation runs. Give the ledger auditor the exact
command and output to compare with the rules. A cloud session's `localhost` is not your computer.

## 1A: Meet your team

Read `.github/agents/*.agent.md` and `.github/skills/coordinate-investigation/SKILL.md`. To save time, you may ask Copilot for a first pass, then check it against the files:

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

Use the same session for 1B so the team review stays in context. Leave broader tool grants for
Exercise 4.

## 1B: Coordinated agents: from evidence to recommendation

Your team takes the incident through three stages: two specialists gather evidence in parallel, you validate the root cause, and the remediator recommends a fix.

```mermaid
flowchart TD
    A[Stock discrepancy] --> B[Incident investigator]
    A --> C[Ledger auditor]
    B --> D[Validate root cause]
    C --> D
    D --> E[Remediation recommendation]
```

Use the supplied prompt for the timed run; save alternative coordination approaches for discussion.

### Plan the stages

Before delegating, decide who owns each task and what it waits for, using the independent and dependent tasks you identified in 1A:

- **Evidence gathering:** rank hypotheses from the evidence, release note, history, and source.
- **Evidence gathering:** reproduce stock movement for each transition path.
- **Root-cause analysis:** reconcile reports, follow up, and validate the cause.
- **Remediation recommendation:** recommend the smallest fix and the tests that prove it.

Use the independence test in the `coordinate-investigation` skill. Run only the two evidence
tasks together; validation and the recommendation wait for the preceding results.

### Stage 1: Gather evidence

Use this prompt with `/fleet`, or give each separate session the shared context and its own task:

```text
Gather evidence on why MonaSupply shows more stock than the shelf for the four SKUs in
docs/incidents/stock-drift/cycle-count-2026-12-11.csv. Use the coordinate-investigation skill. No
task edits files or starts servers. Only the probe may create test data, in the training API.
Task 1, incident-investigator: from the incident issues, docs/incidents/stock-drift/,
docs/releases/, git history, and source code, state which SKUs and quantities are affected and rank
hypotheses with supporting and disconfirming evidence, including what the slow order reads and
repeated cancels do and do not explain.
Task 2, ledger-auditor: compare each path from node scripts/incident/exercise-transitions.mjs
with the order rules in README.md. Run it against the training API if reachable; otherwise use
the command output I supply. Do not claim to have reproduced anything you did not run.
Return the findings in the session with their evidence. Do not create a report file.
```

Watch who actually took each task, whether the tasks overlapped, and what the coordinator did.
With separate sessions, ask Copilot to reconcile the results after you bring them together.

### Stage 2: Analyze the root cause

Review where the agents agreed, disagreed, or lacked evidence. For a contradiction, ask what
observation would settle it. A second cancel that returned 409 tells you
about the retry, not whether the first cancel moved stock correctly. Follow up on one claim that
could change the recommendation. For example:

```text
Ask @incident-investigator: which commit changed how cancellation moves stock, and which tests did that commit remove? Cite the git log output and file lines. Do not edit files.
```

Validate the decisive evidence yourself or with `@verifier`, not with the agent that produced it:

```bash
node scripts/incident/exercise-transitions.mjs
git log --oneline -- apps/api/src/modules/orders/service.ts
```

Open the file and line the team cited. Compare each cycle-count difference with the ledger excerpt.

### Stage 3: Recommend the remediation

This stage depends on the validated cause. Hand it to the remediator for a recommendation only:

```text
Using the validated cause and evidence from this investigation, recommend a
remediation. Do not edit files. Return: the smallest code
change and the file and lines it touches; the regression tests that should fail before the fix and
pass after, with their files; which transitions the fix must preserve; the order the work must happen
in; and what is out of scope, including any correction of production stock.
```

Check the remediator's recommendation against the README rules and the evidence. Reject anything
aimed at latency or retries, and anything that changes production inventory data. Follow up if a test
or preserved transition is missing. Confirm the recommendation in the session for Exercise 2.

## 1C: Reflection

Your instructor leads a short discussion. Use what you observed about delegation and reconciliation
in the session. Usage tracking is optional; use `/usage` in CLI or session usage where available.

1. Which parts of this task could a single agent have handled effectively?
2. Where did coordinating multiple agents add value, and what overhead did it introduce?
3. How will you coordinate the implementation in Exercise 2, and why? Consider dependency order and
   which files each task would change.

Carry your answer to the third question into Exercise 2.

## You should now have

- [ ] A checked view of each agent's responsibility, overlaps, and independent and dependent tasks
- [ ] Reconciled findings, a targeted follow-up, and a root cause you validated yourself
- [ ] An accepted recommendation with tests, order, and scope, available in the session
- [ ] A coordination approach for Exercise 2, from the discussion

Next: [Exercise 2: Coordinating multiple agents](02-coordinating-multiple-agents.md).
