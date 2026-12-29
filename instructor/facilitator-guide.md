# Facilitator guide

## Offering

**Orchestrating Agents & Agentic Workflows** is a six-hour, instructor-led offering for experienced
developers. Learners already understand Copilot, custom agents, repository instructions, skills, and
delegation. The course does not reteach those foundations. The preconfigured agent system lets
learners focus on engineering decisions, evidence, coordination, verification, and human control.

Both tracks use the same [learning objectives](../shared/docs/learning-objectives.md). Choose one
track per cohort and rehearse it on the learners' surface and account type:

- [**Engineering Reliability**](engineering-reliability.md) fits incident response teams. Have
  the training API ready and focus on evidence, the failure-before-fix checkpoint, and the stock
  correction decision.
- [**Feature Delivery**](feature-delivery.md) fits teams shipping across components. Focus on the
  contract-before-API checkpoint and the receiving decision. The supplier-to-draft path has more
  implementation setup than the Reliability fix; defer list, detail, receiving, and web work.

## Timing

### Recommended: two three-hour days

Teach the slides before starting each exercise. Complete Exercise 0 before class.

#### Day 1: Coordination and delivery

| Elapsed | Activity | Minutes |
|---|---|---:|
| 0:00 to 0:10 | Welcome and introduction | 10 |
| 0:10 to 0:25 | Readiness check: fork cloned (or prepared checkout open), setup run, and issues present. Reliability: start the API with `npm run dev` and check `/api/health`. | 15 |
| 0:25 to 0:40 | Approaches to agent coordination slides | 15 |
| 0:40 to 1:15 | Exercise 1: Approaches to agent coordination | 35 |
| 1:15 to 1:25 | Break | 10 |
| 1:25 to 1:45 | Coordinating multiple agents slides and a short demo | 20 |
| 1:45 to 2:35 | Exercise 2: Coordinating multiple agents | 50 |
| 2:35 to 2:50 | Exercise 3 preflight and wrap-up: enable Actions, add the approved `COPILOT_GITHUB_TOKEN` secret, confirm `gh-aw`, and save a Copilot session summary for Day 2. | 15 |
| 2:50 to 3:00 | Buffer | 10 |
| **Total** | | **180** |

If the readiness check finishes early, move straight into the coordination slides so Exercise 1 can start sooner.

#### Day 2: Automation and control

| Elapsed | Activity | Minutes |
|---|---|---:|
| 0:00 to 0:08 | Recap: reopen the Copilot sessions or paste the summary, and confirm the Exercise 2 PR is open. If it is not ready, use the reference PR evidence. | 8 |
| 0:08 to 0:23 | Automating workflows slides | 15 |
| 0:23 to 1:18 | Exercise 3: Automating workflows. Use local Copilot Automations or the fallback for 3B; public learner repos are not eligible for cloud automations, which require private or internal repos. | 55 |
| 1:18 to 1:28 | Break | 10 |
| 1:28 to 1:38 | Guardrails and human control slides | 10 |
| 1:38 to 2:13 | Exercise 4: Guardrails and human control. Run 4C as an instructor demo. | 35 |
| 2:13 to 2:20 | Designing your agent system slides | 7 |
| 2:20 to 2:50 | Exercise 5: Design your agent system | 30 |
| 2:50 to 2:55 | Closing | 5 |
| 2:55 to 3:00 | Buffer | 5 |
| **Total** | | **180** |

Total: 360 minutes (82 presentation, 205 exercises, 38 readiness/recap/preflight, 20 breaks,
15 buffer). Day 2 is the tighter day. If Exercise 3 runs long, make Exercise 5 design-only:
do 5A and briefly verify the design against the brief, then assign 5B as follow-up.

### Condensed option: one four-hour day

Require Exercise 0 and the Exercise 3 preflight before class. Budget 65 minutes for condensed
slides (including welcome and closing), 10 for readiness, 145 for activities, 10 for a break,
and 10 for buffer. Keep Exercises 1 and 2 at full length (35 and 50 minutes) and shorten the rest:

| Exercise | Minutes | In class and follow-up |
|---|---:|---|
| 3 | 30 | Demo 3A with a prepared run (10), do 3B locally or use its fallback (15), and discuss 3C (5). Assign the hands-on 3A run as follow-up. |
| 4 | 20 | Do 4A (10) and demo 4B and 4C (5 each). Assign 4D and reflection as follow-up. |
| 5 | 10 | Do 5A (8) and briefly verify the design (2). Assign implementation and independent verification as follow-up. |

## Before class: instructor preflight

Use synthetic training repositories. Read the selected `track.json` and `scenario/README.md`,
then follow the [provisioning guide](../shared/docs/training-provisioning.md). Allow lead time for
public repository creation, attendee access, Codespaces startup, organization policy changes, and
billing/credential approvals. Complete these before class. `instructor/` and
`scenario/README.md` stay out of learner bundles.

### Instructor rehearsal checklist

- [ ] Confirm the latest MonaSupply release and both scenario jobs in **Validate**; run the manifest and
      provisioning tests (`node scripts/training.mjs validate` and `node --test scripts/*.test.mjs`).
      On the class account type, pilot one disposable learner repository through the actual
      provisioning route; check the issues, branch, learner access, and **Verify MonaSupply** check.
- [ ] Open **Request a training environment** with the track, environment, and attendee count
      (1 to 30). From the workflow comment, send each learner their `training/README.md` link.
      For Codespaces, assign one repository per learner and grant write access. For Fork or
      Docker, share one repository for learners to fork.
- [ ] Send the [setup guide](../shared/exercises/00-setup.md) and
      [Exercise 3 preflight](../shared/docs/automation-preflight.md) before class. Confirm learners
      have Node.js 24.15 or later and can install dependencies, build and test, sign in, and open their prepared checkout
      or pushed branch. Check that the selected custom agents are actually loaded. If using the
      Reliability track, start the training API and verify `/api/health` before Exercise 1.
- [ ] Rehearse the primary route and one alternate from
      [coordination by surface](../shared/docs/coordination-by-surface.md). Demonstrate how to see
      task scope, stop at a checkpoint, and move only validated context into another session.
- [ ] Rehearse 3A with gh-aw v1.4.8, the approved inference credential, and a same-repository PR
      that matches the path filters. Confirm a learner can get the workflow PR reviewed and merged
      before the run starts. Observe one COMMENT review and no issue writes. Save the source,
      compiled lock, review, and run evidence for 4B. Share a run URL only with learners who can
      access it; otherwise use the labeled sample and the reference files.
- [ ] Rehearse 3B **Create and run** in the Copilot app with the correct local checkout. Public
      learner repos cannot run cloud automations. If available, prepare a shared cloud automation
      and run history in a private rehearsal repository. If cloud access is blocked for the
      instructor too, walk through the settings and expected output without calling it a live run.
- [ ] Rehearse loading the updated 4A profile in a fresh session. In a disposable admin-enabled
      repo, demonstrate that `protect-main` is active, **Verify MonaSupply** is reported, and a PR
      cannot merge without the required review. Do not weaken existing protections to make a demo work.
      Keep learner review branches unmerged; check for auto-merge or automatic Agent Merge
      enrollment before relying on an unchanged demonstration PR.
- [ ] Rehearse the Exercise 2 cut lines in both tracks and the minute-20 handoff in Exercise 5. Prepare a
      validated Exercise 1 summary, a stable Exercise 2 diff with focused check output for the
      selected track, and a capstone diff with a focused test result. Capture them from an actual
      rehearsal or label them as samples. Never imply that the learner executed a reference run.

## In class: readiness check, not setup

Use the readiness check to confirm the prepared checkout and correct GitHub repository, working app
checks, selected surface, and Exercise 3 route. Forking or provisioning, installing packages,
creating a Codespace, authenticating tools, and getting policy or billing approvals cannot
reliably fit here. Use a ready environment, pair with someone who has one, or use the named
reference path. Do not improvise credentials, broaden permissions, or change repo visibility.

## Facilitation prompts

- Ask learners to state the business outcome before drawing dependencies.
- Ask what each agent claim is based on, and how it can be disproved.
- When findings conflict, ask which observation would distinguish them.
- Ask who owns every shared file and whether work is truly independent.
- Ask learners to name the coordination approach for each stage and the dependency that justifies
  it before they run the prompt. In Exercise 2, ask them to show where each checkpoint passed.
- Keep policy decisions with the named human owner. Agent recommendations are not authorization.
- Require commands and outputs as evidence, not statements that checks passed.
- Keep Exercises 1 and 2 outcomes, and the Exercise 4 decision and plan, in the session, apart
  from code, tests, and configuration. A Copilot summary can transfer context when needed. Lead the
  Exercise 1, Exercise 3C, and Exercise 4 reflections as discussions. Use observed session
  activity rather than written notes; usage tracking is optional in Exercise 1.
- Use the exercise cut lines below if the group falls behind. Preserve the learning objective, not
  optional feature demonstrations.

## Cut lines

- **Exercise 1:** At minute 30, stop gathering new findings. If agents stalled, use the reference
  summary and validate one decisive claim together. Keep the final five minutes for discussion.
- **Exercise 2:** Keep the failure-before-fix or contract-before-API checkpoint. Skip all stretch
  work. At minute 40, stop implementation and verify the latest stable diff. If there is no
  reviewable learner branch for Exercise 3, use the instructor's matching PR evidence or the
  reference review. Keep unfinished learner changes unmerged and mark unverified work accurately.
- **Exercise 3:** Learners start the 3A run and do 3B while it runs; make sure nobody waits on
  Actions. Give the starter definition to anyone without a file at minute 7. At minute 23, move
  to 3B even if the workflow cannot start. Use the reference run or sample if no review is ready
  when learners return. In 3B, allow one retry; use an ordinary session if the app or policy
  blocks automation. Start reflection by minute 50. Leave the Projects comparison and dynamic
  workflow extension outside the timed exercises.
- **Exercise 4:** Keep 4A's restriction, the fresh session that confirms the updated profile is
  active, and the refusal interpreted against the loaded tool list. At minute 20, move to 4D
  and preserve the owner approval and unexecuted plan. Use the reference workflow and lock in
  4B if necessary. Demo 4C and have learners verify the ruleset, branch protection, and unchanged
  `main` where they have access.
- **Exercise 5:** At minute 20, pause any remaining implementation and switch to independent
  verification and reflection. Review the latest stable diff. If there is no reviewable change,
  use the reference diff and test result to practice checking the controls. Keep decisions and
  reflection verbal or in session. Assess the learner's explanation of their coordination choice,
  dependencies, ownership, and verification and approval points, not only the tests. A justified
  single-agent approach is acceptable. Mark unfinished work as unverified, leave it unmerged, and
  use flexible time if available to finish verification.

For a stalled session, check whether it is running, waiting on permission/input, or failed before
restarting. Fix a clear blocker once, or switch to a fresh session with the last verified
checkpoint, exact output, branch, and task boundary. Recover through a session summary, observed
evidence, or the reference path, not a catch-up script. In reflection, distinguish what the
learner observed, what the group verified in a demonstration, and what remains unverified.

## Presentation handoff (82 minutes)

Cover these concepts in the deck or demo, not as additional lab steps. Product references
checked December 15, 2026; recheck preview, plan, and policy access before teaching.

| Block | Teach and demonstrate |
|---|---|
| Introduction (10 min) | Introduce the track's business problem. Keep tool installation outside class. |
| Coordination (15 min) | Choose a **single agent** for cohesive work, **parallel** agents for independent tasks, **sequential** stages when an accepted output gates the next task, and **event-triggered** execution for recurring repository work. Distinguish **agent orchestration** (who owns each task and handoff), **workflow orchestration** (what starts and controls the process), and **model orchestration** (which models handle inference). [GitHub Copilot Fusion](https://docs.github.com/en/copilot/concepts/models/copilot-fusion) is a generally available model-picker option that routes and can orchestrate models at runtime. It does not assign file owners or replace verification. Check the client and model policy. |
| Sessions and handoffs (20 min) | Show one handoff on the class surface: `/fleet` for independent subagents in app/CLI, `/orchestrate` for coordinated child sessions where available in the app, or separate sessions on GitHub.com. The [connected cloud experience](https://github.blog/changelog/2026-10-28-work-from-anywhere-with-a-new-connected-copilot-cloud-experience/) follows the same GitHub-hosted session across supported clients on paid plans, subject to policy; it does not move a local checkout or its `localhost` to another machine. |
| Workflow choice (15 min) | Use [GitHub Agentic Workflows](https://github.blog/changelog/2026-10-28-github-agentic-workflows-generally-available/) (GA) for a versioned Actions workflow with a repository trigger and declared safe outputs. Use [Copilot Automations](https://docs.github.com/en/copilot/concepts/agent-capabilities/agent-powered-workflows-and-operations/about-automations) for recurring prompt-driven work: local in an app checkout, or cloud on eligible private/internal repositories. Use [dynamic workflows](https://docs.github.com/en/copilot/concepts/agent-capabilities/agent-powered-workflows-and-operations/dynamic-workflows) (public preview) for a coded sequence of deterministic steps, agent tasks, and checkpoints. Compare trigger, environment, ownership, permissions, and evidence. |
| Human control (10 min) | Contrast a request to stop with an actual approval gate. Show an agent tool allowlist, a compiled COMMENT-only safe output, and a ruleset with required review and checks. [Agent Merge](https://github.blog/changelog/2026-12-15-agent-merge-in-the-cloud-adds-review-fixes-and-easier-rollout-at-scale/) can address selected PR blockers on eligible accounts; it is not GitHub auto-merge and does not replace rulesets or accountable approval. If time permits, mention [GitHub Copilot Evals](https://github.blog/changelog/2026-11-17-github-copilot-evals-is-now-in-public-preview/) (public preview) for repeatable checks of agent, skill, or MCP behavior, not as proof of enforcement or a replacement for app tests. No feature setup or additional exercises. |
| System design (7 min) | Walk through one bounded change. Identify who owns it, what must happen first, who verifies the result, and where a human must approve. |
| Conclusion (5 min) | Ask learners to name one coordination or verification practice they will use in their own work. |
