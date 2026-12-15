# Exercise 3: Automating workflows

Reviewers need a repeatable way to check that a Purchasing pull request shows evidence for each
acceptance criterion. Automate the mapping, not the business decision.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/feature-delivery/exercises/`. Run commands from the repository
> root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal

| Part | You will | Evidence |
|---|---|---|
| 3A Build an agentic workflow | Review Purchasing pull requests against the brief | One visible comment mapping criteria to changed files and tests |
| 3B Compare optional surfaces | Choose whether more automation is justified | Instructor-led discussion |

## Starting state

- Exercise 2's API and web work is ready for review.
- Install `gh-aw` with `gh extension install github/gh-aw`; check `gh aw version`.
- The agentic workflow requires a repository `COPILOT_GITHUB_TOKEN` secret.

## 3A: Automate acceptance evidence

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

If the token is available, bootstrap it and open a small purchasing pull request to observe the
comment. If it is unavailable, tell your instructor and run the same criteria review with the
read-only verifier agent.

## 3B: Compare optional features

If dynamic workflows are available, use them to run deterministic tests before the agent summarizes
the result. This capability may be experimental and may require usage-based billing. If not
available, use one `/fleet` task to run checks, inspect the criteria, and report gaps.

If Copilot Automations are available, consider a scheduled read-only review of open purchasing
issues. Otherwise, use a schedule trigger on the agentic workflow only if it serves a real need.

Your instructor leads a short discussion. There is nothing to write. Compare the agentic workflow
with the dynamic workflow and Automation you tried or read about:

1. What triggers each one, and which trigger fits an acceptance review?
2. Which step is deterministic, and where does the agent make a judgment?
3. What output does each produce, and how does a reviewer verify it?
4. What availability does each need, and what is your fallback without it?

## You should now have

- [ ] A compiled acceptance review workflow with read-only agent access
- [ ] One observed comment, or the manual verifier review if the token is unavailable
- [ ] A view on whether more automation is justified, and its fallback, from the discussion

Next: [Exercise 4: Guardrails and human control](04-guardrails-and-human-control.md).
