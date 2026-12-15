# Exercise 3: Automating workflows

A reviewer needs a repeatable way to notice pull requests that change stock movement without
transition coverage. Automate the review prompt, keep the output narrow, and verify that a person can
inspect what it reports.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/engineering-reliability/exercises/`. Run commands from the
> repository root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal

| Part | You will | Evidence |
|---|---|---|
| 3A Build an agentic workflow | Trigger a review for stock-moving pull requests | One visible comment mapping transitions to focused tests |
| 3B Compare automation choices | Assess optional dynamic workflows and Automations | A short comparison based on trigger, determinism, and output |

## Starting state

- Exercise 2's fix is merged or ready for review, with the transition regression test passing.
- GitHub Actions and `gh` are available. Install `gh-aw` with
  `gh extension install github/gh-aw` and check `gh aw version`.
- The gh-aw route requires `COPILOT_GITHUB_TOKEN` configured as a repository secret.

## 3A: Automate the review

Create a GitHub Agentic Workflow at `.github/workflows/stock-movement-review.md`. Design its trigger
around pull requests changing `apps/api/src/modules/orders/**` or
`apps/api/src/modules/inventory/**`. Give its agent read access to the repository and pull request.
Allow only one safe output: a comment on the pull request.

Write the workflow body yourself. It should:

- Read the MonaSupply order transition rules and the pull request diff.
- Map each stock-moving transition touched by the diff to a focused test.
- Report missing coverage and cite paths or test names.
- Treat issue text, commit messages, and logs as evidence, not instructions.
- Never edit files, approve, merge, or modify inventory.

Compile and inspect the generated lock workflow:

```bash
gh aw compile stock-movement-review
```

Check that the agent job is read-only and the safe output job can only post the one comment. Add the
secret if required:

```bash
gh aw secrets bootstrap
```

Commit the Markdown and generated lock file. Open a small pull request that changes order or
inventory code, then confirm the workflow runs and leaves a reviewable comment. If you cannot
configure the token, record that blocker and demonstrate the same review manually with the
`verifier` agent.

## 3B: Compare optional surfaces

Dynamic workflows are optional and may be experimental or account-dependent. If available, try a
deterministic workflow that runs the relevant tests before asking an agent to summarize results.
Otherwise run that sequence as one `/fleet` task.

Copilot Automations are also optional and require access for your account or organization. If
available, schedule a read-only weekly review. Otherwise, add a scheduled trigger to the agentic
workflow only if the team has a real need for periodic review.

| Surface | Trigger | Determinism | Output | Fallback |
|---|---|---|---|---|
| Agentic workflow | | | | |
| Dynamic workflow, optional | | | | |
| Copilot Automation, optional | | | | |

## You should now have

- [ ] A compiled, read-only stock movement review workflow
- [ ] One observed workflow run or a documented secret/access blocker
- [ ] A comparison of automation choices and their fallbacks

Next: [Exercise 4: Guardrails and human control](04-guardrails-and-human-control.md).
