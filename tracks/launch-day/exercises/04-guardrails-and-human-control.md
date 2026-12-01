# Exercise 4: Guardrails and human control

> Deck section: **Guardrails and human control** (exercise slide: Audit, Lock down, Review)

You now have agents, two workflows, and an Automation that run on their own. Before you let them
ship the launch, give each one only the access its job needs, and keep a person in charge of what
reaches `main`.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario is already set up and this guide is in
> `training/exercises/`. Use these commands instead of the `$GOAT_EXERCISES` ones:
>
> | In this guide | In a provisioned repo |
> |---|---|
> | `node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up launch-day N` | `bash training/scripts/catch-up.sh N` |
> | `$GOAT_EXERCISES/tracks/launch-day/solutions/exercise-N/<path>` | `git fetch origin solutions && git archive FETCH_HEAD exercise-N/<path> \| tar -x --strip-components=1` |
> 
> Reference files linked below are on the `solutions` branch, under `exercise-N/`.
<!-- provisioned-note -->

## Goal

| Part | Slide text | You will |
|---|---|---|
| 4A Audit an agent's access | List what a custom agent can read, write, and run, then remove what it doesn't need. | Trim the Exercise 1 agents, keep the ui-specialist out of `src/` and the backend-specialist out of the storefront, and record an audit. |
| 4B Lock down a workflow | Limit your workflow to one safe output and confirm it can't do more. | Reduce Launch check to one comment and prove it with staged mode and the lock file. |
| 4C Add a review checkpoint | Require plan approval before any agent session starts work. | Plan mode for sessions, an approval checkpoint in `launch-readiness`, and a ruleset that requires one review on `main`. |
| 4D Make the deployment supportable | Define the ownership and operating evidence before scaling. | Record the allowed target, invocation contract, usage, and failure handling. |

## Starting state

- Exercises 1 to 3 are on `main`: four agents, `launch-check`, `launch-readiness`, and the daily
  Automation.
- AC7 (the purchase limit) is still a gap. Leave it for Exercise 5.
- Work on a new branch: `git switch -c guardrails`.

## 4A: Audit an agent's access

1. Ask Copilot to build the audit. Use plan mode (Shift+Tab) so it does not edit anything yet:

   ```text
   Audit every custom agent in .github/agents. For each one, make a table of what it can read,
   write, and run based on its tools list, what its instructions say its job is, and which tools
   the job does not need. Then do the same for .github/workflows/launch-check.md (permissions,
   tools, safe-outputs) and .github/extensions/launch-readiness/extension.mjs (which commands it
   runs and what it writes). Save the result to docs/agent-access-audit.md.
   ```

2. Review the tables. You should find:
   - every specialist has `web`, and none of them needs it
   - the api-specialist has `execute` but only reads routes and edits docs
   - the coordinator has `execute` and `edit` but only delegates and reports
   - `edit` lets every specialist change any file, including another area's files
3. Remove what each agent does not need:

   ```text
   Apply the audit. api-specialist keeps read, search, and edit. backend-specialist and
   ui-specialist keep read, search, edit, and execute. launch-coordinator keeps read, search, and
   agent. Add one "Guardrail:" line to each agent that names the only paths it may edit and the
   only commands it may run. The ui-specialist edits only web/. The backend-specialist edits only
   src/ and tests/, never web/ or public/. No agent pushes.
   ```

4. The `tools` list cannot name paths, so enforce the boundaries per session with deny rules.
   Deny rules always win over allow rules. Use absolute paths: a relative rule such as
   `write(src/**)` matches by trailing path components, so it would also match `web/src/`.

   ```bash
   copilot --agent ui-specialist \
     --deny-tool "write($PWD/src/**)" --deny-tool "write($PWD/tests/**)" \
     --deny-tool 'shell(git push)'
   ```

   Ask it: "Add a launchBadge field to the Phone type in src/catalog/phones.ts." It should be
   refused. Then ask it to change the subhead style in `web/src/components/X2LaunchPage.tsx`. It
   should be allowed.

   ```bash
   copilot --agent backend-specialist \
     --deny-tool "write($PWD/web/**)" --deny-tool "write($PWD/public/**)" \
     --deny-tool 'shell(git push)'
   ```

   Ask it to change the offer line in `web/src/components/X2LaunchPage.tsx`. It should be refused.
   Record the three results in the audit.

5. Note the residual risk in the audit: a rule with a path does not apply to shell commands. An
   agent with `execute` could still change a file through a shell command. Keep shell approvals
   narrow, and let pull request review (4C) catch anything outside the agent's area.

Reference: [`solutions/exercise-4/docs/agent-access-audit.md`](../solutions/exercise-4/docs/agent-access-audit.md)
and [`solutions/exercise-4/.github/agents`](../solutions/exercise-4/.github/agents).

## 4B: Lock down a workflow

In Exercise 3, Launch check could post a comment, add a label, open issues through built-in
report outputs, and use the default GitHub toolsets. Its job needs one comment. A person decides
when a pull request is `launch-ready`.

1. Edit the frontmatter of `.github/workflows/launch-check.md`:

   ```yaml
   on:
     pull_request:
       types: [labeled, synchronize, reopened]
       branches: [main]
   if: ${{ (github.event.action == 'labeled' && github.event.label.name == 'launch') || (github.event.action != 'labeled' && contains(github.event.pull_request.labels.*.name, 'launch')) }}
   permissions:
     contents: read
     actions: read
     pull-requests: read
   network: defaults
   engine: copilot
   tools:
     github:
       toolsets: [repos, pull_requests, actions]
   safe-outputs:
     staged: true
     add-comment:
       max: 1
     noop: false
     missing-tool: false
     missing-data: false
     report-incomplete: false
   timeout-minutes: 10
   ```

   In the body, replace the label instruction with "Do not add labels. A person adds
   `launch-ready` after reading the comment."

   Why the four `false` lines? gh-aw adds built-in outputs (`noop`, `missing-tool`, `missing-data`,
   `report-incomplete`) that can open issues to report problems. Turning them off leaves exactly
   one output.

2. Compile and confirm what it can do:

   ```bash
   gh aw compile launch-check
   grep -m1 -o '{"add_comment".*}' .github/workflows/launch-check.lock.yml
   ```

   The output should be exactly `{"add_comment":{"max":1}}`. Run the same command before your
   change to compare: it also lists `add_labels`, `noop`, `missing_tool`, and more. Also check:
   - the `agent` job has only `read` permissions
   - with `staged: true`, the `safe_outputs` job has `permissions: {}`. It cannot write anything.

3. Push the branch, open a pull request, and add the `launch` label. Open the Launch check run.
   In staged mode it shows a preview of the comment in the run summary and posts nothing.
4. Remove `staged: true`, compile again, and compare the `safe_outputs` job. It now gets
   `issues`, `pull-requests`, and `discussions` write, which is what posting one comment needs.
   It is still the only job that can write.
5. Commit both files and push. Launch check runs again on the new commit and posts exactly one
   comment, with no label.

Reference: [`solutions/exercise-4/.github/workflows/launch-check.md`](../solutions/exercise-4/.github/workflows/launch-check.md).

## 4C: Add a review checkpoint

A checkpoint makes the agent stop and wait for a person. For the launch you add three: before a
session changes code, before `launch-readiness` pushes, and before anything merges to `main`.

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
Add the launch week purchase limit from docs/launch/x2-launch-brief.md (AC7).
```

Read the plan, then reject it for now. You build AC7 under plan approval in Exercise 5.

### An approval checkpoint in `launch-readiness`

Add guardrails to the dynamic workflow:

```text
Update .github/extensions/launch-readiness/extension.mjs:
1. Only allow these commands: npm run check, git branch --show-current, git switch, git add,
   git commit, git push, gh pr create. Refuse any other command before running it.
2. Add an optional openPr boolean arg. Without openPr true, write the report and stop: no
   branch, no push, no pull request.
3. With openPr true, log the verdict and call ctx.pause("approve-readiness-pr-<time>") before the
   step that creates the branch and opens the pull request.
```

Then run it twice:

1. `Run the launch-readiness workflow.` It writes `docs/launch/readiness-report.md` and pushes
   nothing. Read the report, then delete it: `rm docs/launch/readiness-report.md`.
2. `Run the launch-readiness workflow with { "openPr": true }.` The run pauses after the report.
   Read it in the run's progress. If you agree, ask Copilot to resume that run. It then pushes a
   branch and opens the report pull request. Resuming replays the journaled steps, so the checks
   and specialists do not run again. Close that pull request without merging. The real one comes
   in Exercise 5.

Reference: [`solutions/exercise-4/.github/extensions/launch-readiness/extension.mjs`](../solutions/exercise-4/.github/extensions/launch-readiness/extension.mjs).

### A ruleset that requires one review on `main`

A ruleset is a repository setting, not a file. It makes the checkpoint apply to everyone,
including agents that use your token.

In the UI: **Settings** > **Rules** > **Rulesets** > **New ruleset** > **New branch ruleset**.

- **Ruleset name**: `protect-main`. **Enforcement status**: Active.
- **Target branches**: **Add target** > **Include default branch**.
- Turn on **Require a pull request before merging**, with **Required approvals** set to 1,
  **Dismiss stale pull request approvals when new commits are pushed**, and
  **Require approval of the most recent reviewable push**.
- Turn on **Require status checks to pass** and add the **Build** check.
- Turn on **Block force pushes**.

Or with `gh`, replacing `<you>`:

```bash
gh api repos/<you>/goat/rulesets --method POST --input - <<'EOF'
{
  "name": "protect-main",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    { "type": "pull_request", "parameters": {
        "required_approving_review_count": 1,
        "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": false,
        "require_last_push_approval": true,
        "required_review_thread_resolution": false } },
    { "type": "required_status_checks", "parameters": {
        "strict_required_status_checks_policy": false,
        "required_status_checks": [{ "context": "Build" }] } },
    { "type": "non_fast_forward" }
  ]
}
EOF
```

Check it with `gh api repos/<you>/goat/rulesets`.

Working alone? You cannot approve your own pull request. Ask a partner to review, or add a bypass
for repository admins that only applies through pull requests: add
`"bypass_actors": [{ "actor_id": 5, "actor_type": "RepositoryRole", "bypass_mode": "pull_request" }]`
to the JSON (or **Add bypass** > **Repository admin** > **For pull requests only** in the UI).
Rulesets on private repositories need GitHub Pro, Team, or Enterprise.

Merge the `guardrails` pull request under the new ruleset.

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

- [ ] Trimmed agents and `docs/agent-access-audit.md` on `main`, with the path boundary results
- [ ] `launch-check` limited to one comment, with `{"add_comment":{"max":1}}` in the lock file
- [ ] `launch-readiness` with an allowlist, a dry-run default, and an approval checkpoint
- [ ] A `protect-main` ruleset: one approving review and a green Build before any merge
- [ ] `docs/workflow-deployment-decision.md` names the allowed target, invocation contract, owner, run evidence, usage limit, and failure handling
- [ ] A habit: start sessions that change code in plan mode

## Catch up

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up launch-day 4
git add -A && git commit -m "Catch up to exercise 4" && git push
```

Then create the ruleset from 4C. It is not part of catch-up.

Next: [Exercise 5: Design and run your agent system](05-design-your-agent-system.md)
