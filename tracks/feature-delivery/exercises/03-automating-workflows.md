# Exercise 3: Automating workflows

Reviewers need a repeatable way to check that a Purchasing pull request shows evidence for each
acceptance criterion. Automate the mapping, not the business decision.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/feature-delivery/exercises/`. Run commands from the repository
> root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal (45 minutes)

Build a review workflow with one permitted output, observe its result, and discuss when a
different automation surface would fit.

## Starting state

- Exercise 2's API work is ready for review.
- Before the timed exercise, install `gh-aw` with `gh extension install github/gh-aw` and check
  `gh aw version`.
- The agentic workflow requires a repository `COPILOT_GITHUB_TOKEN` secret.

## Build and inspect the workflow (25 minutes)

Create `.github/workflows/purchasing-acceptance.md` as a GitHub Agentic Workflow. Trigger it for
pull requests labeled `purchasing` or changed files under Purchasing code and tests. The agent gets
read access. Permit only one pull request comment.

Write a prompt that asks the agent to read the requirements brief and pull request diff, then report
each criterion as **evidenced**, **not evidenced**, or **unclear**. Require links or exact paths for
tests and implementation. It must not choose the partial-receipt policy, approve, merge, edit code,
or create issues.

Compile and review the generated permissions and safe outputs:

```bash
gh aw compile purchasing-acceptance
```

## Observe the output and compare alternatives (20 minutes)

Commit the Markdown and generated lock file. If the token is available, configure it with
`gh aw secrets bootstrap` and trigger the workflow on a qualifying PR with the Exercise 2 change.
Check that the comment distinguishes evidence for the supplier-to-draft path from deferred work.
If credentials are unavailable or no comment appears in the first 10 minutes of this block, tell
your instructor and run the same review with the read-only verifier.

Use the final five minutes for discussion. Compare the PR-triggered workflow with a dynamic
workflow that runs deterministic tests before summarizing and an Automation that reviews open
purchasing issues on a schedule. Trying either optional surface is outside the timed work.

1. What triggers each one, and which trigger fits an acceptance review?
2. Which step is deterministic, and where does the agent make a judgment?
3. What output does each produce, and how does a reviewer verify it?
4. What availability does each need, and what is your fallback without it?

## You should now have

- [ ] A compiled acceptance review workflow with read-only agent access
- [ ] One observed comment, or a manual verifier review if the hosted run is blocked or pending
- [ ] A view on whether more automation is justified, and its fallback, from the discussion

Next: [Exercise 4: Guardrails and human control](04-guardrails-and-human-control.md).
