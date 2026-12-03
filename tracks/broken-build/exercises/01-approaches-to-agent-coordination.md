# Exercise 1: Approaches to agent coordination

> Deck section: **Approaches to agent coordination** (exercise slide: Agents, Single, Multi)

PR #42 ("Checkout refactor") failed the TypeScript build. In this exercise, you build a small team
of specialist agents, use one agent to triage the failure, then orchestrate a focused investigation
that tests whether a plausible fix is actually safe.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario is already set up and this guide is in
> `training/exercises/`. Use these commands instead of the `$GOAT_EXERCISES` ones:
>
> | In this guide | In a provisioned repo |
> |---|---|
> | `node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up broken-build N` | `bash training/scripts/catch-up.sh N` |
> | `$GOAT_EXERCISES/tracks/broken-build/solutions/exercise-N/<path>` | `git fetch origin solutions && git archive FETCH_HEAD exercise-N/<path> \| tar -x --strip-components=1` |
>
> Reference files linked below are on the `solutions` branch, under `exercise-N/`.
<!-- provisioned-note -->

## Goal

| Part | Slide text | You will |
|---|---|---|
| 1A Build your agent team | Create and configure specialized agents. | Add three investigators, a coordinator, and a shared skill. |
| 1B Triage the failure | Find the failure's immediate cause and the biggest unanswered question. | Leave a bounded, evidence-backed starting point. |
| 1C Orchestrate the investigation | Design the work split, sequence dependent checks, and challenge the riskiest claim. | Produce a fix recommendation that accounts for billing behavior, consumers, and tests. |

## Starting state

- You finished [Exercise 0: Setup](../../../shared/exercises/00-setup.md). `main` is green and PR #42 is open and failing.
- Write down your PR number. This guide calls it `PR #42`; replace `42` with your number.

## 1A: Build your agent team

Custom agents give a specialist a role, instructions, and tools. In this track, investigators are specialized custom agents; when delegated to by a coordinator, they act as subagents. Skills bundle a reusable process that any agent can load. You will create both.

| File | Role |
|---|---|
| `.github/agents/ci-log-investigator.agent.md` | Reads the failed run and step log |
| `.github/agents/diff-investigator.agent.md` | Reads the PR diff and finds code still using the old contract |
| `.github/agents/test-investigator.agent.md` | Runs checks locally and explains test coverage |
| `.github/agents/pr-42-coordinator.agent.md` | Delegates to the three investigators and reconciles results |
| `.github/skills/failed-build-brief/SKILL.md` | The brief and report format every investigator uses |

1. Start a Copilot session on `main` in your goat-app copy (Copilot app, Copilot CLI, or preferred IDE).
2. Create the skill first. Paste this prompt:

   ```text
   Create a skill at .github/skills/failed-build-brief/SKILL.md for the GOAT repo.
   Frontmatter: name "failed-build-brief" and a description that says to use it whenever an agent
   investigates or delegates a CI failure.
   Body:
   - A brief template table with Goal, Context, Boundaries, Output, Success check.
     Context = failed run ID, PR commit SHA, failed step log, PR diff, .github/workflows/ci.yml.
     Boundaries = read-only investigation; do not modify source code, rerun CI, publish comments, push, or merge. The test investigator may create and remove an isolated local worktree, install dependencies, and run local tests without modifying the shared workspace.
     Output = likely cause, cited evidence, uncertainty, next useful check.
     Success check = evidence matches the run ID and commit; label anything not verified.
   - A Markdown report format with those four output sections.
   - GOAT-specific checks: Order field errors usually mean a rename in src/orders that a consumer
     (src/billing, web/src storefront types) did not follow; a compiler "Did you mean" is a hint, not a fix.
   ```

3. Create the three investigators. Paste this prompt:

   ```text
   Create three custom agents in .github/agents/ for the GOAT repo. Each file needs frontmatter
   with name, description, and tools: ["read", "search", "execute", "edit", "web"].
   Each agent must use the failed-build-brief skill and stay in its own scope.
   1. ci-log-investigator: finds the failed run with gh run list, reads only the failed step with
      gh run view <id> --log-failed, checks .github/workflows/ci.yml. Returns run ID, commit SHA,
      failing job and step, exact error lines, files referenced.
   2. diff-investigator: reads gh pr diff, and for every renamed or removed symbol searches the
      repo for remaining uses, including the web/src storefront. Returns changed contracts and every
      consumer still using the old contract with file and line.
   3. test-investigator: uses a separate local worktree at the PR commit (never switches the shared workspace), runs npm ci, npm run typecheck, npm test, and compares tests/ with the modules in the failure. Returns commands and results, untested modules, and why npm test did or did not catch the failure.
   ```

4. Create the coordinator. Paste this prompt:

   ```text
   Create .github/agents/pr-42-coordinator.agent.md with tools: ["read", "search", "agent",
   "execute", "edit"]. It chooses the smallest useful set of specialists, writes one failed-build-brief per assignment, identifies dependencies, delegates independent work in parallel, and reconciles their evidence into one report in the skill's format. It must call out disagreements between specialists.
   ```

5. Review the files. The `tools` lists are broader than these agents need. **That is on purpose:** you will audit and trim them in Exercise 4.
6. Run `/agent` and confirm all four agents appear. Run `/skills` and confirm `failed-build-brief` is listed. If they do not appear, reload your Copilot session to load the new files (restart the CLI, or start a new app session).
7. Commit the files to `main` and push:

   ```bash
   git add .github/agents .github/skills
   git commit -m "Add PR investigation agent team"
   git push
   ```

## 1B: Run the single-agent approach

Use one agent with no custom role. Start a **new** session on `main` (no agent selected) and paste:

```text
Triage the failed CI build on PR #42. Find the failed run, identify the exact compiler error and
the relevant change in the PR diff. Do not investigate every consumer or run checks yet.
Read only. Do not edit code, rerun CI, comment, or merge.
Return the run ID, commit SHA, failing step, cited error and diff evidence, your leading hypothesis,
and the single most important question that must be answered before recommending a fix.
```

Save the answer as `notes/1b-single-agent.md`. Keep its unanswered question. The `notes/` folder is
in `.gitignore`, so your notes stay local.

## 1C: Orchestrate a safe fix recommendation

Do not repeat the full investigation. Start a **new** session and pick the coordinator. First ask it
for a delegation plan only:

- Copilot CLI: run `/agent`, choose `pr-42-coordinator`, then paste the prompt below. Or run
  `copilot --agent pr-42-coordinator` and paste it.
- Copilot app: start a session and select the `pr-42-coordinator` agent, then paste the prompt.
- IDE: select the `pr-42-coordinator` agent and paste the prompt.

```text
We need a safe recommendation for the failed build on PR #42. Use notes/1b-single-agent.md as a lead, not as verified truth. Do not start subagents yet.
Propose the smallest useful work split. For each assignment give its goal, exact inputs, read-only boundaries for source code and remote work, output, and success check. Mark which investigations can run in parallel and which depend on another result. Avoid repeating work already supported by evidence. Include a targeted check of whether the likely compiler fix preserves billing behavior and updates every affected consumer. Wait for my approval before delegating.
```

Review the plan. Save it as `notes/1c-delegation-plan.md`, correct any duplicated work or incorrectly ordered tasks, and ensure the test investigator is not asked to change code or rerun CI. Then tell the coordinator to execute your revised plan.

When the specialists report, identify the highest-impact claim that is not yet supported well
enough. Ask only the relevant specialist to verify that claim with a specific file, line, test, or
calculation. Do not rerun all three investigations. If the evidence is already sufficient, explain
why another pass would not help. Have the coordinator reconcile the results into one recommendation
with the proposed change, evidence, test gap, uncertainty, and next check. Save it as
`notes/1c-multi-agent.md`.

## Review the orchestration

Use the two notes to assess the investigation, not just which answer was longer.

| Question | Finding |
|---|---|
| Could a single agent have completed the investigation effectively? What justified using multiple agents in this scenario? ||
| Which tasks were genuinely independent, and which depended on a prior finding? | |
| Did the final recommendation preserve the tax calculation and update the storefront consumers? Cite evidence. | |
| Did it explain why `npm test` passed, rather than treating that as proof the change is safe? | |
| What was the riskiest unsupported claim, and did the targeted follow-up resolve it? | |
| What work did the plan avoid repeating? Was the extra specialist or follow-up worth its cost? | |
| What still needs a human decision or verification? | |

**Discussion:** The compiler error is narrow, but a safe fix crosses a billing rule, its consumers, and test coverage. The challenge is to parallelize independent evidence gathering without letting specialists recommend a fix before the contract and behavior are checked. Keep the distinction between a passing build and a correct change in mind for Exercise 5.

## You should now have

- [ ] Four agents in `.github/agents/` and one skill in `.github/skills/failed-build-brief/`, on `main`
- [ ] A triage note, reviewed delegation plan, final recommendation, and completed orchestration review
- [ ] A qualified cause: an incomplete rename; billing still reads `order.totalCents`

## Catch up

If you fell behind, copy the reference files into your goat-app copy and commit them. Run this
inside your copy:

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up broken-build 1
git add .github && git commit -m "Catch up to exercise 1" && git push
```

Reference files: [`solutions/exercise-1`](../solutions/exercise-1).

Next: [Exercise 2: Coordinating multiple agents](02-coordinating-multiple-agents.md)
