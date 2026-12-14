# Exercise 5: Design and run your agent system

> Deck section: **Designing your agent system** (slide: "Design the smallest system that can succeed")

This is the wrap-up. You write down the system you built, then use it end to end to fix the
promo banner, approve the first visual baselines, and close the "Storefront redesign" Project.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario is already set up and this guide is in
> `training/exercises/`. Use these commands instead of the `$GOAT_EXERCISES` ones:
>
> | In this guide | In a provisioned repo |
> |---|---|
> | `node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up ui-updating N` | `bash training/scripts/catch-up.sh N` |
> | `$GOAT_EXERCISES/shared/docs/<file>` | `training/docs/<file>` |
> | `$GOAT_EXERCISES/tracks/ui-updating/solutions/exercise-N/<path>` | `git fetch origin solutions && git archive FETCH_HEAD exercise-N/<path> \| tar -x --strip-components=1` |
> 
> Reference files linked below are on the `solutions` branch, under `exercise-N/`.
<!-- provisioned-note -->

## Goal

- Write the operating decisions for the GOAT storefront agent system: outcome and inputs, roles
  and handoffs, controls and owner.
- Run the full loop on the practice pull request: detect, review, fix under plan approval, approve
  the visual baselines, and confirm CI is green.

## Starting state

- Exercises 1 to 4 are on `main`.
- The practice pull request "Add promo banner" is open, with accent text on white.

## Step 1: Write the design

1. Open `docs/AGENT-SYSTEM.md` started in Exercise 3. If you have not created it, copy the template
   below. Do not overwrite your decisions or run evidence.

   ```bash
   mkdir -p docs
   test -f docs/AGENT-SYSTEM.md || cp "$GOAT_EXERCISES/shared/docs/AGENT-SYSTEM.md" docs/
   ```

2. Fill it in for what you built. You can ask Copilot to draft it, then edit it yourself:

   ```text
   Fill in docs/AGENT-SYSTEM.md for this repository. Read .github/agents, .github/skills,
   .github/workflows/design-review.md, .github/extensions/ui-review/extension.mjs,
   automations/, design/README.md and docs/agent-access-audit.md. For each role, name the agent
   or workflow, its scope, who it hands off to, and its definition of done. Explain why each part
   uses one agent or several. Include who approves visual baselines. Preserve my existing decisions
   and evidence. Leave the Owner row and acceptance for me.
   ```

3. Fill in the owner yourself. The owner is a person, not an agent.
4. Check your design against the pitfalls slide:
   - **Too many agents**: do any parallel agents edit the same files?
   - **Vague handoffs**: does every role have a goal, inputs, and a definition of done?
   - **Unlimited automation**: does anything write, or update a screenshot, without a limit or a
     checkpoint?

Compare with [`solutions/exercise-5/docs/AGENT-SYSTEM.md`](../solutions/exercise-5/docs/AGENT-SYSTEM.md).

Use the [common outcomes and evidence guide](../../../shared/docs/orchestration-decisions.md)
to finish the operating contract and learner evidence table, even when starting from a reference
design. Keep execution choice separate from Agentic Workflow deployment; compare repo-local
with one justified alternative without building it. Link your baseline, handoffs, workflow and
Automation runs, staged-output/denial evidence, and actual human review decisions.
After the loop below, add the final commit, checks and reviewed change. Record missing evidence
as not demonstrated, and leave owner/SME acceptance pending unless actually received.
This lab demonstrates learning in a training scenario, not production readiness or business impact.

## Step 2: Run the loop on the practice pull request

```mermaid
flowchart LR
  A[PR changes web/] --> B[Design Review: one comment]
  B --> C[ui-review: draft, approve, post]
  C --> D[Fix in plan mode]
  D --> E[Approve Linux baselines]
  E --> F[CI green]
```

1. **Bring the pull request up to date.** Merge `main` into the branch so it has the guarded
   workflows from Exercise 4:

   ```bash
   gh pr checkout <number>
   git merge main
   git push
   ```

2. **Detect.** Wait for the Design Review comment. It should flag the accent text contrast
   (about 1.8:1, below 4.5:1).
3. **Review.** Run the dynamic workflow and approve the post:

   ```text
   Run the ui-review workflow with { "pr": <number>, "publish": true }.
   ```

   Read the draft at the checkpoint, then resume the run.
4. **Fix under plan approval.** On the pull request branch, start Copilot in plan mode:

   ```bash
   copilot --plan
   ```

   ```text
   Fix the findings in the Design Review and ui-review comments on this pull request.
   Use only tokens from web/src/styles/tokens.css. Keep the banner text. Update the
   component test, and run npm run check and npm run test:e2e.
   ```

   Approve the plan only if it:
   - uses existing tokens, for example ink (`--color-ink`) text on an accent (`--color-accent`)
     fill, or brand-strong text on canvas
   - does not add a raw hex value, lower the opacity, or change `design/` or `tokens.css`
   - does not change or skip the accessibility tests in `e2e/a11y.spec.ts`
   - does not run `--update-snapshots`

   If it misses any of these, reject the plan and say what is missing.

5. **Approve the visual baselines.** Until now, `e2e/visual.spec.ts` was skipped with "No
   approved baseline yet". With the banner fixed, the page is ready to become the baseline.
   Baselines are compared per platform and CI runs on Linux, so create them on Linux.

   - **In a Codespace** (Linux) with the pull request checked out, run:

     ```text
     Run the ui-review workflow with { "pr": <number>, "updateBaselines": true }.
     ```

     The run pauses at `approve-baselines-pr-<number>`. Resume it.
   - **Or with Docker** on your laptop, which you run yourself:

     ```bash
     docker run --rm -v "$PWD":/work -w /work mcr.microsoft.com/playwright:v1.64.1-noble \
       bash -c "npm ci && npm run build && npx playwright test e2e/visual.spec.ts --update-snapshots"
     ```

   Open every new file in `e2e/__screenshots__/` and compare it with
   `design/goat-redesign-board.png`. This is the approval: if a screenshot shows something the
   board does not, fix the page first. When they look right, commit them:

   ```bash
   git add e2e/__screenshots__ && git commit -m "Approve storefront visual baselines"
   ```

6. **Verify and ship.** Run `npm run check` locally, then push. Watch CI turn green, including
   the Storefront smoke job, which now runs the visual tests against your baselines. Design
   Review posts one new comment.
7. **Review and merge** the pull request as the owner named in your design.
8. **Close the loop in your Project.** In the "Storefront redesign" Project from Exercise 2C, ask:

   ```text
   The promo banner pull request is merged. Confirm CI is green on main, list what changed in
   the redesign to get there, and mark the goal as done. Note anything a person should follow
   up on, such as board states that have no visual test yet.
   ```

   Check that **Overview** shows the work under **Done**.

## You should now have

- [ ] `docs/AGENT-SYSTEM.md` filled in, with a named owner
- [ ] Evidence table completed with actual runs and reviews, limitations, and separate execution/deployment decisions
- [ ] The practice pull request with a Design Review comment, a `ui-review` comment, a fix made
      under an approved plan, approved Linux baselines, and a green CI run
- [ ] The "Storefront redesign" Project showing the work as done
- [ ] A working agent system around the GOAT storefront:

| Exercise | What it added |
|---|---|
| 1 | A design, development and accessibility agent team, and the design skills |
| 2 | Tokens, components and Playwright from `/fleet`, the redesigned pages from `/orchestrate` |
| 3 | Design Review, `ui-review`, and a weekly drift Automation |
| 4 | Least-privilege agents, a one-output workflow, and approval checkpoints for comments and baselines |
| 5 | A written design, and the full loop run on a real change |

## Catch up

Inside your goat-app copy, on `main`:

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up ui-updating 5
git add -A && git commit -m "Catch up to exercise 5" && git push
```

There is no reference fix for the banner, because your banner code is your own. Use the checklist
in step 2.4 to fix it, then follow steps 5 to 8.

Back to the [track overview](../README.md) or the [course overview](../../../README.md).
