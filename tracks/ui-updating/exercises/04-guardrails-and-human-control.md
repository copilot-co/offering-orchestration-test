# Exercise 4: Guardrails and human control

> Deck section: **Guardrails and human control** (exercise slide: Audit, Lock down, Review)

You now have five agents, two workflows, and an Automation that work on the storefront. Before you
let them fix the promo banner, give each one only the access its job needs, and keep a person in
charge of when work starts, what gets posted, and which screenshots become the new baseline.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario is already set up and this guide is in
> `training/exercises/`. Use these commands instead of the `$GOAT_EXERCISES` ones:
>
> | In this guide | In a provisioned repo |
> |---|---|
> | `node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up ui-updating N` | `bash training/scripts/catch-up.sh N` |
> | `$GOAT_EXERCISES/tracks/ui-updating/solutions/exercise-N/<path>` | `git fetch origin solutions && git archive FETCH_HEAD exercise-N/<path> \| tar -x --strip-components=1` |
> 
> Reference files linked below are on the `solutions` branch, under `exercise-N/`.
<!-- provisioned-note -->

## Goal

| Part | Slide text | You will |
|---|---|---|
| 4A Audit an agent's access | List what a custom agent can read, write, and run, then remove what it doesn't need. | Make the designer read-only, limit the test engineer to test commands, and record an audit. |
| 4B Lock down a workflow | Limit your workflow to one safe output and confirm it can't do more. | Reduce Design Review to one comment and prove it with staged mode and the lock file. |
| 4C Add a review checkpoint | Require plan approval before any agent session starts work. | Use plan mode for sessions, and approval checkpoints in `ui-review` for comments and visual baselines. |
| 4D Make the deployment supportable | Define the ownership and operating evidence before scaling. | Record the allowed target, invocation contract, usage, and failure handling. |

## Starting state

- Exercises 1 to 3 are on `main`: five agents, `design-review`, `ui-review`, and the weekly
  Automation.
- The practice pull request "Add promo banner" is still open, with the accent text contrast
  problem.
- Work on a new branch: `git switch -c guardrails`.

## 4A: Audit an agent's access

1. Ask Copilot to build the audit. Use plan mode (Shift+Tab) so it does not edit anything yet:

   ```text
   Audit every custom agent in .github/agents. For each one, make a table of what it can read,
   write, and run based on its tools list, what its instructions say its job is, and which tools
   the job does not need. Then do the same for .github/workflows/design-review.md (permissions,
   tools, network, safe-outputs) and .github/extensions/ui-review/extension.mjs (which commands
   it runs and what it writes). Save the result to docs/agent-access-audit.md.
   ```

2. Review the tables. You should find:
   - `ui-designer` has `execute`, `edit` and `web`, but its job is to read an image and write a spec
   - `ui-ux-reviewer` has `execute`, but it only needs the Playwright results it is given
   - `accessibility-reviewer` has `edit`, but it reports and never fixes
   - `frontend-test-engineer` can run any command, including `--update-snapshots`
3. Remove what each agent does not need:

   ```text
   Apply the audit. ui-designer and ui-ux-reviewer keep only read and search. The
   accessibility-reviewer keeps read, search, and execute. The frontend-developer and
   frontend-test-engineer keep read, search, edit, and execute. Remove web from all of them.
   Add one "Guardrail:" line to each agent that names the only commands it may run and what it
   must never change. The test engineer may edit only test files and run only npm test,
   npm run typecheck, npm run test:e2e and npx playwright test, never with --update-snapshots.
   ```

4. Test the designer. It should describe the board but refuse to change code:

   ```text
   /agent ui-designer
   Fix the promo banner contrast in web/src/components/PromoBanner.tsx.
   ```

   It has no `edit` tool, so it should write a spec of the fix and hand it back.
5. `execute` still means "any shell command". Narrow it for one session with permission rules.
   Deny rules always win over allow rules:

   ```bash
   copilot --agent frontend-test-engineer \
     --allow-tool 'shell(npm test)' --allow-tool 'shell(npm run typecheck)' \
     --allow-tool 'shell(npm run test:e2e)' --allow-tool 'shell(npx playwright test:*)' \
     --deny-tool 'shell(npx playwright test --update-snapshots:*)' \
     --deny-tool 'shell(git push)'
   ```

   Ask it to "update the visual baselines". It should be refused. Then ask it to "run the
   component tests". That should work.

Reference: [`solutions/exercise-4/docs/agent-access-audit.md`](../solutions/exercise-4/docs/agent-access-audit.md)
and [`solutions/exercise-4/.github/agents`](../solutions/exercise-4/.github/agents).

## 4B: Lock down a workflow

In Exercise 3, Design Review could post a comment and use the built-in report outputs, and the
`noop` output can open an issue. Its job needs one comment.

1. Edit the `safe-outputs` and `timeout-minutes` lines of `.github/workflows/design-review.md`:

   ```yaml
   safe-outputs:
     staged: true
     add-comment:
       max: 1
     noop: false
     missing-tool: false
     missing-data: false
     report-incomplete: false
   timeout-minutes: 15
   ```

   At the end of the body, add: "If the storefront did not start or Playwright could not open it,
   stop without posting anything."

   Why the four `false` lines? gh-aw adds built-in outputs (`noop`, `missing-tool`, `missing-data`,
   `report-incomplete`) that can open issues to report problems. Turning them off leaves exactly
   one output.

2. Compile and confirm what it can do:

   ```bash
   gh aw compile design-review
   grep -m1 -o '{"add_comment".*}' .github/workflows/design-review.lock.yml
   ```

   The output should be exactly `{"add_comment":{"max":1}}`. Run the same command on the Exercise
   3 version to compare: it also lists `noop` with `report-as-issue`, `missing_tool`,
   `report_incomplete`, and more. Also check:
   - the `agent` job has only `read` permissions
   - with `staged: true`, the `safe_outputs` job has `permissions: {}`. It cannot write anything.
   - the Playwright tool and the `curl` rule did not change. Locking down outputs does not take
     away what the agent needs to look at the page.

3. Merge the branch, then push an empty commit to the practice pull request to trigger the
   workflow:

   ```bash
   git switch ui/promo-banner && git merge main && git commit --allow-empty -m "Re-run design review" && git push
   ```

   Open the Design Review run. In staged mode it shows a preview of the comment in the run summary
   and posts nothing.
4. Remove `staged: true`, compile again, and compare the `safe_outputs` job. It now gets
   `issues`, `pull-requests`, and `discussions` write, which is what posting one comment needs.
   It is still the only job that can write.
5. Commit both files and merge. Push to the practice pull request once more and confirm exactly
   one new Design Review comment.

Reference: [`solutions/exercise-4/.github/workflows/design-review.md`](../solutions/exercise-4/.github/workflows/design-review.md).

## 4C: Add a review checkpoint

A checkpoint makes the agent stop and wait for a person before it starts work.

### Plan approval for agent sessions

- **Copilot CLI**: start in plan mode with `copilot --plan`, or press Shift+Tab. Copilot writes a
  plan and waits. Nothing changes until you accept it. Do not add `--mode autopilot` here: that
  combination approves the plan for you.
- **Copilot app**: choose **Plan** as the session mode before you send the first message. Child
  sessions created by `/orchestrate` can also start in plan mode. Their plans then wait for your
  approval in the coordinating session.

Try it:

```bash
copilot --plan
```

```text
Fix the promo banner contrast on the practice pull request.
```

Read the plan. If it picks a new hex color, lightens the text with opacity, or changes the board,
reject it with feedback. A good plan uses existing tokens, such as ink text on an accent fill
(about 10:1), and adds a test. You fix the banner under plan approval in Exercise 5.

### Approval checkpoints in `ui-review`

Add guardrails to the dynamic workflow:

```text
Update .github/extensions/ui-review/extension.mjs:
1. Only allow these commands: gh pr view, gh pr diff, gh pr comment, git branch --show-current,
   npm run build, npx playwright test. Refuse any other command before running it.
2. Add an optional publish boolean arg. Without publish true, return the draft comment and post
   nothing.
3. With publish true, log the draft and call ctx.pause("approve-comment-pr-<pr>") before the
   step that posts it.
4. Add an optional updateBaselines boolean arg and a Baselines phase. Only on Linux, log what will
   run, call ctx.pause("approve-baselines-pr-<pr>"), then run
   npx playwright test e2e/visual.spec.ts --update-snapshots. Never update baselines otherwise.
```

Then run it with the practice pull request checked out:

1. `Run the ui-review workflow with { "pr": <number> }.` It returns a draft and posts nothing.
2. `Run the ui-review workflow with { "pr": <number>, "publish": true }.` The run pauses after the
   Merge phase. Read the draft in the run's progress. If you agree, ask Copilot to resume that
   run. It then posts the comment. Resuming replays the journaled steps, so the reviewers do not
   run again.
3. On your laptop, try `{ "pr": <number>, "updateBaselines": true }`. On macOS or Windows it stops
   with "Update visual baselines on Linux". Baselines are compared per platform, and CI runs on
   Linux, so you approve them there in Exercise 5.

Why a separate checkpoint for baselines? Updating a screenshot makes the current look the new
truth. If the page is wrong, the visual test passes from then on. A person should look at the new
screenshots and compare them with the board before they become the baseline.

Reference: [`solutions/exercise-4/.github/extensions/ui-review/extension.mjs`](../solutions/exercise-4/.github/extensions/ui-review/extension.mjs).

## 4D: Make the deployment supportable

The current exercise runs against one GOAT repository. Do not add central dispatch or
cross-repository infrastructure. Read [Choosing an agentic workflow orchestration
model](../../../shared/docs/workflow-orchestration.md) and update
`docs/workflow-deployment-decision.md`:

- Set the allowed repository, events, refs, and workflow versions explicitly. State how caller
  inputs are validated and which credentials are needed; never put credential values in the file.
- Name who maintains the workflow and configuration, reviews policy changes, and can pause runs.
- Record which run metadata you would inspect: workflow version, repository, actor, ref, trigger,
  timestamps, duration, outcome, errors, and AI credit usage where available.
- Record the expected schedule and concurrency. Measure usage in a pilot before setting a budget;
  name who reviews alerts and approves exceptions.
- Describe what happens on failure, partial completion, or a duplicate invocation. Verify one
  successful run and one rejected input or disabled-output case. For any future cross-repository
  model, test that an unauthorized repository, event, or ref is rejected.

For any future cross-repository version, write the exact repository allowlist and input and
credential contract before proposing a wrapper or central service.

## You should now have

- [ ] Trimmed agents and `docs/agent-access-audit.md` on `main`; `ui-designer` with only read and
      search
- [ ] `design-review` limited to one comment, with `{"add_comment":{"max":1}}` in the lock file
- [ ] `ui-review` with an allowlist, a dry-run default, a comment checkpoint, and a baseline
      checkpoint
- [ ] `docs/workflow-deployment-decision.md` names the allowed target, invocation contract, owner, run evidence, usage limit, and failure handling
- [ ] A habit: start sessions that change code in plan mode
- [ ] The practice pull request still open, now with guarded systems watching it

## Catch up

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up ui-updating 4
git add -A && git commit -m "Catch up to exercise 4" && git push
```

Next: [Exercise 5: Design and run your agent system](05-design-your-agent-system.md)
