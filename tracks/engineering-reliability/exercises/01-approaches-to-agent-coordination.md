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
| 1A Meet your team | 3 min | Map each agent's responsibility, overlaps, which tasks are independent or dependent, and where results need checking | A summary you checked against the files |
| 1B Coordinated agents | 15 min | Map dependencies and checkpoints, choose an approach per stage, then coordinate evidence gathering, root-cause analysis, and a remediation recommendation | A validated cause and accepted recommendation in the session |
| 1C Reflection | 2 min | Discuss the coordination and choose an approach for Exercise 2 | Instructor-led discussion |

## Three approaches to coordination

| Approach | Use it when | In this exercise |
|---|---|---|
| Single-agent execution | One context can do the task, or the task is one step | A specialist follow-up; the remediation recommendation |
| Parallel delegation | Tasks need no output from each other and change no shared files | The two evidence tasks |
| Sequential or staged coordination | A task needs a validated result or a decision first | Validation waits for evidence; the recommendation waits for the validated cause |

The choice follows from the dependencies, not from the tool. Map those first.

## Starting state

- The scenario is applied to the latest MonaSupply release. The order lifecycle release, incident evidence in
  `docs/incidents/stock-drift/`, and the incident issues are present.
- `.github/agents/` contains `incident-investigator`, `ledger-auditor`, `remediator`, and `verifier`.
  `.github/skills/` contains the shared `coordinate-investigation`, `verify-change`, and
  `module-boundaries` skills.
- You evaluate and, only where needed, refine this system. You do not build agents or skills.

## Choose a Copilot surface

Use the [coordination by surface guide](../../../shared/docs/coordination-by-surface.md) for the
commands on your surface. The surfaces differ:

- **Copilot CLI or app:** Open the prepared checkout. Use `/fleet` for the parallel stage, or start
  separate sessions and reconcile their results yourself. Monitor with `/tasks` in the CLI or the
  session timeline in the app.
- **[Copilot on GitHub.com](https://github.com/copilot):** Use the pushed scenario branch. Start one
  cloud agent session per independent task with its custom agent selected. There is no `/fleet`;
  you coordinate the sessions and bring their results into your main session. If cloud agent is
  unavailable, use the CLI or app.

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
independently, which depend on another agent's output, and where a result must be checked before
the next task uses it. Cite file lines. Do not edit files.
```

Check the summary against the files until you can answer:

- **Each agent's responsibility.**
- **Which responsibilities overlap,** and whether the overlap is a problem.
- **Which tasks can run independently.** These are candidates to run at the same time.
- **Which tasks depend on another agent's output,** and which output each one waits for.
- **Where a result must be checked** before the next task can rely on it.

Use the same session for 1B so the team review stays in context. Leave broader tool grants for
Exercise 4.

## 1B: Coordinated agents: from evidence to recommendation

### Map the work before you delegate

Do this before reading the prompts. For each task, decide who owns it, what it waits for, and what
must be checked before anyone relies on its result:

| Task | Owner | Waits for | Checkpoint before the next task |
|---|---|---|---|
| Rank hypotheses from the evidence, release note, history, and source | ? | ? | ? |
| Reproduce stock movement for each transition path | ? | ? | ? |
| Reconcile reports, follow up, and validate the cause | ? | ? | ? |
| Recommend the smallest fix and the tests that prove it | ? | ? | ? |

Apply the independence test in the `coordinate-investigation` skill. Then group the tasks into
stages and name the approach for each, with the reason, in one sentence in the session:
`Stage N: <approach>, because <what it waits for or why it is independent>.`

Check your map against this one:

```mermaid
flowchart TD
    A[Stock discrepancy] --> B[Incident investigator]
    A --> C[Ledger auditor]
    B --> D{You validate the root cause}
    C --> D
    D --> E[Remediator recommends a fix]
```

Only the two evidence tasks are independent. Validation waits for both reports, and the
recommendation waits for the validated cause. Use the supplied prompts for the timed run; save
alternative approaches for discussion.

### Stage 1: Gather evidence (parallel delegation)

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

### Stage 2: Analyze the root cause (checkpoint)

This stage is the gate for Stage 3. Review where the agents agreed, disagreed, or lacked evidence. For a contradiction, ask what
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

### Stage 3: Recommend the remediation (single agent, sequential)

This stage depends on the validated cause, so it runs only after Stage 2. One specialist with the
whole context is enough. Hand it to the remediator for a recommendation only:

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
3. How will you coordinate the implementation in Exercise 2, and why? Name the approach for each
   step (single agent, parallel, or staged) and the checkpoint between steps. Consider dependency
   order and which files each task would change.

Carry your answer to the third question into Exercise 2.

## You should now have

- [ ] A checked view of each agent's responsibility, overlaps, and independent and dependent tasks
- [ ] A map of dependencies and checkpoints, with an approach and reason for each stage
- [ ] Reconciled findings, a targeted follow-up, and a root cause you validated yourself
- [ ] An accepted recommendation with tests, order, and scope, available in the session
- [ ] A coordination approach for Exercise 2, from the discussion

Next: [Exercise 2: Coordinating multiple agents](02-coordinating-multiple-agents.md).
