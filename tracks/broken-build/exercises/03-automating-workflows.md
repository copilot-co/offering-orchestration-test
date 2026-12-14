# Exercise 3: Automating workflows

> Deck section: **Automating workflows** (exercise slide: Agentic, Dynamic, Automation)

So far, you have started every investigation yourself. In this exercise, you build the PR #42 investigation three ways: event-driven, on demand, and scheduled. Compare who decides when it runs and what it does. These are comparison implementations, not a recommendation to deploy all three.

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

| Part | Slide | GOAT use case |
|---|---|---|
| 3A Create an agentic workflow | A GitHub Actions event launches an agent | When GOAT's CI fails on a PR, CI Doctor reads the logs and diff and posts one diagnosis comment. |
| 3B Create a dynamic workflow | Programmed steps and agent handoffs you design | Run `ci-triage` on demand: fetch logs, two agents diagnose, one verifies, then post one comment. |
| 3C Create a Copilot Automation | Configure when Copilot runs and what it does, and repeat the job | Every hour, Copilot checks GOAT's failed CI runs and comments its findings on the affected PR. |

## Starting state

- Exercise 2 is on `main` (tests and eSIM). `npm run check` passes.
- PR #42 is open and its **CI** run has failed.
- Installed: [GitHub CLI](https://cli.github.com/) and the gh-aw extension
  (`gh extension install github/gh-aw`), plus the Copilot CLI or the Copilot app.
- 3B needs dynamic workflows, which are experimental and need usage-based billing.
- 3C needs access to Copilot Automations in your account or organization.

## Choose before building

Use [Decision 1 in the common guide](../../../shared/docs/orchestration-decisions.md#decision-1-how-should-this-task-execute).
Which approach would you retain for PR #42, and which alternative would you reject?
Record the trigger, human owner, allowed inputs/output, review gate, run trace, and
cost/operations tradeoff. Copy the [capstone template](../../../shared/docs/AGENT-SYSTEM.md)
to `docs/AGENT-SYSTEM.md` now and start its evidence table.

The three parts below are comparison implementations, not three required production systems.
For 3A, keep the workflow **repo-local**. After selecting Agentic Workflow, use
[Decision 2](../../../shared/docs/orchestration-decisions.md#decision-2-if-agentic-workflow-where-does-it-live-and-how-is-it-invoked)
to compare that default with one justified deployment alternative on paper only.
Do not build central infrastructure. Central scheduled Agentic Workflows are not Copilot Automations.

## 3A: Create an agentic workflow with gh-aw

An agentic workflow is a Markdown file with YAML frontmatter. `gh aw compile` turns it into a
GitHub Actions workflow (`.lock.yml`). The frontmatter says **when** it runs and **what it may
do**. The Markdown body says **what the agent should investigate and report**.

1. On a new branch `automation/ci-doctor`, ask Copilot to draft the file:

   ```text
   Create a GitHub Agentic Workflow at .github/workflows/ci-doctor.md for GOAT.
   Trigger: workflow_run on the "CI" workflow, types completed, plus workflow_dispatch. Only run automatically when CI failed. For manual dispatch, require an explicit failed run ID and verify its PR and commit before investigating; stop if context is missing. Permissions: read-only (contents, actions, pull-requests, issues). Engine: copilot. Tools: github toolsets default and actions.
   Safe outputs: add-comment with target "*", and create-issue as a fallback.
   The body tells the agent to read the failed job logs and the PR diff, then post one comment with
   Evidence, Qualified cause (with confidence), and Next step.
   ```

   Compare with [`solutions/exercise-3/.github/workflows/ci-doctor.md`](../solutions/exercise-3/.github/workflows/ci-doctor.md).

2. Compile it:

   ```bash
   gh aw compile ci-doctor
   ```

   Read the output. Two things to notice:
   - If the prompt uses `${{ github.event.workflow_run.head_branch }}`, compilation fails. Branch
     names are controlled by whoever opens the PR, so gh-aw blocks them from the prompt. Use
     `workflow_run.id` and `head_sha` instead.
   - You may see a warning that `workflow_run` has no branch filter. Leave it for now. You tighten the workflow in Exercise 4.

3. Open `ci-doctor.lock.yml` and find the jobs. The `agent` job runs with read permissions. A
   separate `safe_outputs` job is the only one that writes, and it only performs the outputs you
   declared.
4. Add the Copilot token as a repository secret. Follow the prompts:

   ```bash
   gh aw secrets bootstrap
   ```

5. Commit **both** `ci-doctor.md` and `ci-doctor.lock.yml` (plus `.gitattributes` and
   `.github/aw/actions-lock.json`), open a pull request, and merge it into `main`.
   `workflow_run` workflows only run from the default branch.
6. Trigger it by rerunning the failed CI run on PR #42:

   ```bash
   gh pr checks 42
   gh run list --workflow CI --status failure
   # Match the failed run to the PR head SHA before rerunning it.
   gh run rerun <run-id>
   ```

7. When CI fails again, open the **Actions** tab and watch **CI Doctor** start. When it finishes,
   PR #42 has one diagnosis comment. Check it against your Exercise 1 brief.

## 3B: Create a dynamic workflow

In 3A, the agent decides how to investigate. In a dynamic workflow **you** write the steps in code
and choose where agents take over. `ci-triage` fetches evidence with ordinary code, hands it to two
agents in parallel, sends their findings to a third agent to verify, then publishes.

```mermaid
flowchart LR
  A[Collect: gh pr view, gh run view --log-failed, gh pr diff] --> B[log-investigator]
  A --> C[diff-investigator]
  B --> D[verifier]
  C --> D
  D --> E[Publish: gh pr comment]
```

1. On a new branch, ask Copilot to build it:

   ```text
   Create a dynamic workflow extension at .github/extensions/ci-triage/extension.mjs using
   defineWorkflow and joinSession from "@github/copilot-sdk/extension".
   Name: ci-triage. Args: { pr: integer }. Phases: Collect, Diagnose, Verify, Publish.
   - Collect: in a ctx.step, use gh (execFile) to read the PR, find its latest failed "CI" run,
     and fetch the failed log and the PR diff.
   - Diagnose: ctx.parallel with two ctx.agent calls (labels log-investigator and
     diff-investigator), each returning { summary, evidence[] } through a schema.
   - Verify: one ctx.agent that combines both into { cause, confidence, evidence[], nextStep }.
   - Publish: in a ctx.step, post the verdict as one comment with gh pr comment.
   Guard every ctx.agent result against null or insufficient evidence. Stop before publishing if verification cannot support a diagnosis; report the failed phase.
   ```

   Compare with [`solutions/exercise-3/.github/extensions/ci-triage/extension.mjs`](../solutions/exercise-3/.github/extensions/ci-triage/extension.mjs).

2. Check the syntax: `node --check .github/extensions/ci-triage/extension.mjs`.
3. Make sure `gh auth status` works in your terminal. The extension uses your `gh` login, because
   the CLI removes `GITHUB_TOKEN` from extension processes.
4. Start a new Copilot session in the repository so it loads the extension, then run it with your
   PR number:

   ```text
   Run the ci-triage workflow with { "pr": 42 }.
   ```

   From a terminal, you can also run
   `copilot --experimental workflow run ci-triage --args '{"pr":42}'`.
5. Watch the phases move from Collect to Publish, and the two investigators run at the same time.
   When it finishes, PR #42 has a `ci-triage` comment.
6. Commit the extension and merge it into `main`.

Discussion: which parts of `ci-triage` can never surprise you? (Collect and Publish are plain
code.) Which parts can? (The three agents.) That split is what makes it "dynamic".

## 3C: Create a Copilot Automation

An Automation is configured where Copilot runs, not in a file. You choose a trigger, the tools
Copilot may use, and a prompt. It then repeats the job on its own.

1. Open the spec: [`solutions/exercise-3/automations/hourly-ci-failure-check.md`](../solutions/exercise-3/automations/hourly-ci-failure-check.md).
2. Create the automation in the **Automations** tab of the Copilot app, or the **Agents** tab of
   your repository on GitHub:
   - **Trigger**: schedule, every hour
   - **Tools**: only the five listed in the spec
   - **Prompt**: copy it from the spec
3. Run it once by hand (**Run now**) instead of waiting an hour.
4. Open the run's session and check that it found PR #42 and posted an "Hourly CI check" comment.
5. Copy the spec to `automations/hourly-ci-failure-check.md` in your repository so the team can
   review it, and commit it.

## Compare

Before reading the table, choose which implementation goat-app should maintain if it could keep only one.
Consider latency, cost, reliability, and maintenance. How would you prevent duplicate comments for the same failed run (for example, by checking a run-ID marker before posting)?

| | Agentic workflow | Dynamic workflow | Copilot Automation |
|---|---|---|---|
| Who starts it | A GitHub event (CI failed) | A person or agent, on demand | A schedule or trigger you configure |
| Where it lives | `.github/workflows/*.md` + `.lock.yml` | `.github/extensions/*/extension.mjs` | GitHub or the Copilot app |
| Who decides the steps | The agent, within declared tools | You, in code; agents fill in steps | The agent, within selected tools |
| Where it runs | GitHub Actions | Your Copilot session | Copilot |
| Best for GOAT | React to every CI failure | Repeatable triage with a fixed shape | A regular sweep for anything missed |

## You should now have

- [ ] An execution decision and separate Agentic Workflow deployment comparison in the capstone design
- [ ] Run/session links, commit SHA, output links, and expected versus observed results for 3A, 3B and 3C
- [ ] A named Automation owner and pause/duplicate-prevention plan; redundant recurring jobs paused after comparison
- [ ] `.github/workflows/ci-doctor.md` and `ci-doctor.lock.yml` on `main`
- [ ] A CI Doctor comment on PR #42
- [ ] `.github/extensions/ci-triage/extension.mjs` on `main` and a `ci-triage` comment on PR #42
- [ ] An hourly Automation, with its spec committed under `automations/`
- [ ] PR #42 still failing. The available systems now investigate the same failure.

## Catch up

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up broken-build 3
mkdir -p automations && cp "$GOAT_EXERCISES"/tracks/broken-build/solutions/exercise-3/automations/*.md automations/
git add -A && git commit -m "Catch up to exercise 3" && git push
gh aw secrets bootstrap
```

Then create the Automation from step 3C.2.

Next: [Exercise 4: Guardrails and human control](04-guardrails-and-human-control.md)
