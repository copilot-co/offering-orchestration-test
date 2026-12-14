# Exercise 4: Guardrails and human control

> Deck section: **Guardrails and human control** (exercise slide: Audit, Lock down, Review)

You now have agents, two workflows, and an Automation that run on their own. Before you let them help fix PR #42, give each one only the access its job needs, and keep a person in charge of when work starts and what the system publishes.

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
| 4A Audit an agent's access | List what a custom agent can read, write, and run, then remove what it doesn't need. | Trim the Exercise 1 agents and record an audit. |
| 4B Lock down a workflow | Limit your workflow to one safe output and confirm it can't do more. | Reduce CI Doctor to one comment and prove it with staged mode and the lock file. |
| 4C Add a review checkpoint | Require plan approval before any agent session starts work. | Use plan mode for sessions, and an approval checkpoint in `ci-triage`. |

## Starting state

- Exercises 1 to 3 are on `main`: four agents, `ci-doctor`, `ci-triage`, and the hourly Automation.
- PR #42 is still failing.
- Work on a new branch: `git switch -c guardrails`.

## 4A: Audit an agent's access

1. Ask Copilot to build the audit. Use plan mode (Shift+Tab) so it does not edit anything yet:

   ```text
   Audit every custom agent in .github/agents. For each one, make a table of what it can read,
   write, and run based on its tools list, what its instructions say its job is, and which tools
   the job does not need. Then do the same for .github/workflows/ci-doctor.md (permissions, tools,
   safe-outputs) and .github/extensions/ci-triage/extension.mjs (which commands it runs and what
   it writes). Save the result to docs/agent-access-audit.md.
   ```

2. Review the tables. You should find:
   - each investigator has `edit` and `web`, although neither is required for its assigned responsibilities
   - the coordinator has `execute` and `edit` but only delegates and reports
3. Remove what each agent does not need:

   ```text
   Apply the audit. Investigators keep read, search, and execute. The coordinator keeps read, search, and agent. Add one "Guardrail:" line to each agent that defines its permitted commands and prohibits source-code changes and remote writes. Preserve the test investigator's ability to create an isolated worktree, install dependencies, and run local checks.
   ```

4. Test the change. Ask the coordinator to fix the bug:

   ```text
   /agent pr-42-coordinator
   Fix the PR #42 build failure.
   ```

   It should investigate and report. Removing `edit` restricts direct editing tools, but shell execution can still modify files. Instructions are behavioral guardrails, tool lists restrict direct access, and runtime permissions enforce execution boundaries. Do not treat instructions or removal of `edit` alone as a security boundary.
5. `execute` still means "any shell command". Restrict shell execution for the current session using permission rules.
   Deny rules always win over allow rules:

   ```bash
   copilot --agent ci-log-investigator \
     --allow-tool 'shell(gh run list:*)' --allow-tool 'shell(gh run view:*)' \
     --deny-tool 'shell(git push)' --deny-tool 'shell(gh run rerun:*)' --deny-tool 'write'
   ```

   Ask it to "rerun the failed CI run". Verify that the command is denied and no CI run starts. Do not approve a permission prompt; if the rule does not match, stop and verify the syntax for your installed CLI.

Reference: [`solutions/exercise-4/docs/agent-access-audit.md`](../solutions/exercise-4/docs/agent-access-audit.md)
and [`solutions/exercise-4/.github/agents`](../solutions/exercise-4/.github/agents).

Before continuing, audit the hourly Automation (or its reference spec): selected tools, trigger, comment destination, duplicate-report prevention, and human owner. Disable it if it is no longer needed.

## 4B: Lock down a workflow

In Exercise 3, CI Doctor could post a comment, open an issue, open issues through built-in
report outputs, and use the default GitHub toolsets. Its job needs one comment.

Before editing, capture the current safe outputs with `grep -m1 -o '{"add_comment".*}' .github/workflows/ci-doctor.lock.yml`.

1. Edit the frontmatter of `.github/workflows/ci-doctor.md`:

   ```yaml
   on:
     workflow_run:
       workflows: ["CI"]
       types: [completed]
       branches-ignore: [main]
     workflow_dispatch:
   if: ${{ github.event_name == 'workflow_dispatch' || (github.event.workflow_run.conclusion == 'failure' && github.event.workflow_run.event == 'pull_request') }}
   permissions:
     contents: read
     actions: read
     pull-requests: read
   engine: copilot
   network: defaults
   tools:
     github:
       toolsets: [repos, pull_requests, actions]
   safe-outputs:
     staged: true
     add-comment:
       max: 1
       target: "*"
     noop: false
     missing-tool: false
     missing-data: false
     report-incomplete: false
   timeout-minutes: 10
   ```

   In the body, change the fallback to "If there is no pull request for the commit, stop without
   posting anything."

   Why the four `false` lines? gh-aw adds built-in outputs (`noop`, `missing-tool`, `missing-data`,
   `report-incomplete`) that can open issues to report problems. Turning them off leaves exactly
   one output.

2. Compile and confirm what it can do:

   ```bash
   gh aw compile ci-doctor
   grep -m1 -o '{"add_comment".*}' .github/workflows/ci-doctor.lock.yml
   ```

   The output should be exactly `{"add_comment":{"max":1,"target":"*"}}`. Compare with the output you captured before editing: it also lists `create_issue`, `noop`, `missing_tool`, and more.
   Also check:
   - the `agent` job has only `read` permissions
   - with `staged: true`, the `safe_outputs` job has `permissions: {}`. It cannot write anything.

   The compiler still warns that `workflow_run` has no `branches` list. PR branches can have any
   name, so this workflow scopes runs with `branches-ignore` and the `pull_request` check in `if`
   instead.

3. Commit and push the changed agents, audit, workflow source and lock file; open and merge the guardrails PR. Then rerun the failed CI run on PR #42 (`gh run rerun <run-id>`). Open the
   CI Doctor run. In staged mode it shows a preview of the comment in the run summary and posts
   nothing.
4. Update local `main` and create a new branch. Remove `staged: true`, compile again, and compare the `safe_outputs` job. It now gets
   `issues`, `pull-requests`, and `discussions` write, which is what posting one comment needs.
   It is still the only job that can write. Discuss whether `target: "*"` sufficiently restricts the comment destination; verify the intended PR before publishing.
5. Commit and push both files, open a PR, and merge. Re-run CI on PR #42 once more and confirm exactly one new CI Doctor
   comment.

Reference: [`solutions/exercise-4/.github/workflows/ci-doctor.md`](../solutions/exercise-4/.github/workflows/ci-doctor.md).

## 4C: Add a review checkpoint

A checkpoint makes the agent pause and wait for human approval before proceeding with a protected action.

### Plan approval for agent sessions

- **Copilot CLI**: start in plan mode with `copilot --plan`, or press Shift+Tab. Copilot writes a plan and waits. Implementation does not begin until you approve the plan. Do not add `--mode autopilot` here: that way it waits for you.
- **Copilot app**: choose **Plan** as the session mode before you send the first message. Child sessions created by `/orchestrate` can also start in plan mode. Their plans then wait for your approval in the coordinating session.

Try it:

```bash
copilot --plan
```

```text
Fix the PR #42 build failure.
```

Read the plan. If it uses `subtotalCents`, `// @ts-ignore`, or anything other than reading the new
`order.total.amountCents`, reject it with feedback. You fix PR #42 under plan approval in
Exercise 5.

### An approval checkpoint in `ci-triage`

Add guardrails to the dynamic workflow:

```text
Update .github/extensions/ci-triage/extension.mjs:
1. Only allow these gh commands: pr view, pr diff, pr comment, run list, run view. Refuse any
   other command before running it.
2. Add an optional publish boolean arg. Without publish true, return the draft comment and post
   nothing.
3. With publish true, log the draft and call ctx.pause("approve-comment-pr-<pr>") before the
   step that posts it.
```

Then run it twice:

1. `Run the ci-triage workflow with { "pr": 42 }.` It returns a draft and posts nothing.
2. `Run the ci-triage workflow with { "pr": 42, "publish": true }.` The run pauses after the
   verifier. Read the draft in the run's progress. If you agree, ask Copilot to resume that run.
   It then posts the comment. Resuming replays the journaled steps, so the investigators do not run again.

Reference: [`solutions/exercise-4/.github/extensions/ci-triage/extension.mjs`](../solutions/exercise-4/.github/extensions/ci-triage/extension.mjs).

## You should now have

Add these to the capstone evidence table started in Exercise 3, using the
[evidence guide](../../../shared/docs/orchestration-decisions.md#evidence-and-review).
Label anything not executed as untested; a prose refusal alone does not demonstrate enforcement.

- [ ] The actual staged-run link and configuration revision, previewed output, and confirmation that no comment was posted
- [ ] The denied rerun attempt and evidence that no CI run started; your checkpoint review decision
- [ ] Trimmed agents and `docs/agent-access-audit.md` on `main`
- [ ] `ci-doctor` limited to one comment, with `{"add_comment":{"max":1,"target":"*"}}` in the lock file
- [ ] `ci-triage` with an allowlist, a dry-run default, and an approval checkpoint
- [ ] A habit: start sessions that change code in plan mode
- [ ] PR #42 still failing, now with guarded systems watching it

## Catch up

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up broken-build 4
git add -A && git commit -m "Catch up to exercise 4" && git push
```

Next: [Exercise 5: Design and run your agent system](05-design-your-agent-system.md)
