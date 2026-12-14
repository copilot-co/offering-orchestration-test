# Exercise 5: Design and run your agent system

> Deck section: **Designing your agent system** (slide: "Design the smallest system that can succeed")

This is the wrap-up. You write down the system you built, then use it end to end to ship the GOAT
X2 launch: close the last gap under plan approval, get an all-green readiness report, and merge
with a person approving every step.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario is already set up and this guide is in
> `training/exercises/`. Use these commands instead of the `$GOAT_EXERCISES` ones:
>
> | In this guide | In a provisioned repo |
> |---|---|
> | `node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up launch-day N` | `bash training/scripts/catch-up.sh N` |
> | `$GOAT_EXERCISES/shared/docs/<file>` | `training/docs/<file>` |
> | `$GOAT_EXERCISES/tracks/launch-day/solutions/exercise-N/<path>` | `git fetch origin solutions && git archive FETCH_HEAD exercise-N/<path> \| tar -x --strip-components=1` |
> 
> Reference files linked below are on the `solutions` branch, under `exercise-N/`.
<!-- provisioned-note -->

## Goal

- Write the operating decisions for the GOAT agent system: outcome and inputs, roles and
  handoffs, controls and owner.
- Run the full loop on the launch: plan, build, check, approve, and merge, until the readiness
  report is all green and CI is green.

## Starting state

- Exercises 1 to 4 are on `main`, and the `protect-main` ruleset is active.
- AC7, the launch week purchase limit, is the one open gap. **X2 launch: inventory allocation** and
  **Launch GOAT X2** are still open.

## Step 1: Write the design

1. Open `docs/AGENT-SYSTEM.md` started in Exercise 3. If you have not created it, copy the template
   below. Do not overwrite your decisions or run evidence.

   ```bash
   mkdir -p docs
   test -f docs/AGENT-SYSTEM.md || cp "$GOAT_EXERCISES/shared/docs/AGENT-SYSTEM.md" docs/
   ```

2. Fill it in for what you built. You can ask Copilot to draft it, then edit it yourself:

   ```text
   Fill in docs/AGENT-SYSTEM.md for this repository. Read docs/launch/x2-launch-brief.md,
   .github/agents, .github/skills, .github/workflows/launch-check.md,
   .github/extensions/launch-readiness/extension.mjs, automations/, and
   docs/agent-access-audit.md. For each role, name the agent, workflow, or person, its scope, who
   it hands off to, and its definition of done. Explain why each part uses one agent or several.
   Preserve my existing decisions and evidence. Leave the Owner row and acceptance for me.
   ```

3. Fill in the owner yourself. The owner is a person, not an agent.
4. Check your design against the pitfalls slide:
   - **Too many agents**: do any parallel agents edit the same files?
   - **Vague handoffs**: does every role have a goal, inputs, and a definition of done?
   - **Unlimited automation**: does anything write without a limit or a checkpoint?
5. Commit the design on a branch, open a pull request, and merge it under the ruleset.

Compare with [`solutions/exercise-5/docs/AGENT-SYSTEM.md`](../solutions/exercise-5/docs/AGENT-SYSTEM.md).

Use the [common outcomes and evidence guide](../../../shared/docs/orchestration-decisions.md)
to finish the operating contract and learner evidence table, even when starting from a reference
design. Keep execution choice separate from Agentic Workflow deployment; compare repo-local
with one justified alternative without building it. Link your baseline, handoffs, workflow and
Automation runs, staged-output/denial evidence, and actual human review decisions.
After the loop below, add the final commit, checks and reviewed change. Record missing evidence
as not demonstrated, and leave owner/SME acceptance pending unless actually received.
This lab demonstrates learning in a training scenario, not production readiness or business impact.

## Step 2: Ship the launch

```mermaid
flowchart LR
  A[AC7 in plan mode] --> B[Launch check: one comment]
  B --> C[Review and merge]
  C --> D[launch-readiness: approve at the pause]
  D --> E[Report all green, CI green]
  E --> F[Close the launch issues]
```

1. **Plan the last gap.** On a new branch, start the backend specialist in plan mode with its
   path boundaries from Exercise 4:

   ```bash
   git switch -c launch/purchase-limit
   copilot --plan --agent backend-specialist \
     --deny-tool "write($PWD/web/**)" --deny-tool "write($PWD/public/**)" \
     --deny-tool 'shell(git push)'
   ```

   ```text
   Close AC7 in docs/launch/x2-launch-brief.md: the launch week purchase limit. Treat the brief
   as the source of truth. Add tests that build orders with checkout() and call the reset
   functions in beforeEach. Run npm run check.
   ```

   Approve the plan only if it:
   - counts GOAT X2 units across both SKUs, not per line
   - rejects more than 2 with a `ValidationError`, so the API returns 400
   - checks the limit **before** `reserve()`, so a rejected order holds no stock
   - leaves other phones unlimited, and does not change the existing tests

   If it misses any of these, reject the plan and say what is missing.

2. **Build and check.** Confirm `npm run check` passes locally. Commit, push, and open a pull
   request that closes the inventory sub-issue:

   ```bash
   gh pr create --fill --label launch --body "Closes #<inventory sub-issue number>"
   ```

3. **Detect.** Wait for the Launch check comment. Every criterion should now be met.
4. **Review and merge** the pull request as the owner named in your design. The ruleset requires
   one approval and a green **Build** check.
5. **Readiness under approval.** On an up-to-date `main` with a clean working tree, run the dynamic
   workflow:

   ```text
   Run the launch-readiness workflow with { "openPr": true }.
   ```

   The run pauses after the report. Read the verdict and every row. Resume only if the verdict is
   "ready to launch", every row is green, and AC8 says `npm run check` exited with 0. Otherwise,
   cancel and fix the gap first.
6. **Merge the report.** Resuming opens a pull request with `docs/launch/readiness-report.md`,
   labeled `launch`. Launch check comments on it. Review and merge it under the ruleset. Watch CI
   turn green on `main`.
7. **Close the launch.** Close **Launch GOAT X2** with a comment that links the readiness report.
   Then run the daily Automation once by hand (**Run now**). It should do nothing, because the
   tracking issue is closed.
8. **Close the loop in your Project.** In the "GOAT X2 launch" Project from Exercise 2C, ask:

   ```text
   The GOAT X2 launch is merged. Confirm CI is green on main, that
   docs/launch/readiness-report.md shows every criterion as met, and that every launch issue is
   closed. List what changed to get there and mark the goal as done. Note anything a person
   should follow up on, such as removing the purchase limit after launch week.
   ```

   Check that **Overview** shows the work under **Done**.

## You should now have

- [ ] `docs/AGENT-SYSTEM.md` filled in, with a named owner
- [ ] Evidence table completed with actual runs and reviews, limitations, and separate execution/deployment decisions
- [ ] AC7 on `main`, built under an approved plan, with `tests/launch-limit.test.ts`
- [ ] `docs/launch/readiness-report.md` on `main`, all green, merged after approval at the
      checkpoint
- [ ] CI green on `main`, and every launch issue closed
- [ ] A working agent system around the GOAT app:

| Exercise | What it added |
|---|---|
| 1 | Three specialists, a launch coordinator, and the `launch-readiness-checklist` skill |
| 2 | Catalog, inventory, and plan from `/fleet`, billing and the launch page from `/orchestrate`, and a "GOAT X2 launch" Project |
| 3 | Launch check, `launch-readiness`, and a daily Automation |
| 4 | Least-privilege agents with path boundaries, a one-output workflow, approval checkpoints, and a ruleset |
| 5 | A written design, and the launch shipped under approval |

## Catch up

Inside your goat-app copy, on `main`:

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up launch-day 5
npm run check
git add -A && git commit -m "Catch up to exercise 5" && git push
```

Catch-up copies the AC7 fix and an example all-green report straight onto `main`. With the
ruleset active, push to a branch and merge it through a pull request instead.

Back to the [track overview](../README.md) or the [course overview](../../../README.md).
