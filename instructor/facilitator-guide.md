# Facilitator guide

## Offering

**Orchestrating Agents & Agentic Workflows** is a four-hour, instructor-led session for experienced
developers. Learners already understand Copilot, custom agents, repository instructions, skills, and
delegation. The course does not reteach those foundations. The preconfigured agent system lets
learners focus on engineering decisions, evidence, coordination, verification, and human control.

Both tracks use the same objectives and exercise progression. Choose one scenario for the session:

- **Engineering Reliability:** an inventory discrepancy after an order lifecycle release.
- **Feature Delivery:** supplier purchase orders with dependencies across contracts, API, Inventory,
  and web.

## Timing

| Segment | Minutes | Facilitation focus |
|---|---:|---|
| Welcome and setup check | 15 | Confirm app checks, selected track, agent profiles, and access |
| Exercise 1 | 20 | Validate one decisive finding and carry it into Exercise 2 in session |
| Exercise 2 | 35 | Build and verify the cancellation fix or the supplier-to-draft API path |
| Break | 10 | |
| Exercise 3 | 45 | 3A agentic review workflow (25), 3B Copilot automation (15) done while the 3A run is in Actions, 3C reflection and comparison (5); includes 7 minutes of catch-up |
| Exercise 4 | 30 | 4A agent tools (7), 4B workflow guardrails (5), 4C ruleset (5), 4D human control (10), reflection (3) |
| Exercise 5 | 20 | 5A design (5), 5B execute (10), 5C independently verify and reflect (5) |
| Wrap | 10 | Transfer one coordination practice to participants' own work |
| **Scheduled core** | **185** | Includes 150 minutes of exercises |
| Flexible time | 55 | Within the four-hour booking; use for breaks, CI, or optional extensions |
| **Total booking** | **240** | |

## Preflight

1. Select the track and review its `track.json` and `scenario/README.md`.
2. Verify the pinned MonaSupply v1.0.0 tag can be cloned. Run `node scripts/training.mjs validate`
   and `node --test scripts/*.test.mjs`.
3. Run the **Validate** workflow. It applies the scenario and runs the app checks for each track.
4. Confirm Node 24, GitHub CLI, Copilot CLI for later exercises, and GitHub Actions availability.
   For Exercises 1, 2, and 5, check learners' chosen surface: CLI, app, or web with cloud agent enabled
   on the learner repository and the scenario branch pushed. Review
   `shared/docs/coordination-by-surface.md`. `/orchestrate` is available only in the Copilot app;
   `/fleet` in the CLI and app; GitHub.com learners coordinate separate sessions with handoff briefs.
5. Before Exercise 3, separate your preparation from the learners'.
   - **Learners** complete `shared/docs/automation-preflight.md` before the session: `gh aw
     version`, `gh aw init`, `gh aw doctor`, Copilot inference for workflows,
     `gh repo set-default`, a check that **Automations** appears in the Copilot app, and a decision
     between a local and a cloud automation. Send it with the joining instructions. Nothing in it
     should be installed during the timed exercise.
   - **You** decide with the account owner whether workflows use organization-billed
     `copilot-requests: write` (organization-owned repositories only) or a `COPILOT_GITHUB_TOKEN`
     secret. Never put credentials in training issue text or commit them. Pin or record the gh-aw
     version you rehearse with (`gh aw version`; v1.4.8 at the last check).
   - **Copilot Automations:** cloud automations need a private or internal repository, so they
     are unavailable in public provisioned repositories and forks. Expect learners to use local
     automations in the Copilot app. Confirm your organization allows Copilot cloud agent and
     automations for the rehearsal repository, and that run-now works there.
   - **Fallbacks:** a private rehearsal repository with a completed run of the track's workflow
     (share the run URL for `gh aw audit`) and a shared cloud automation running the track's 3B
     prompt with run history. The learner guides also contain a labeled reference output for 3A.
   - GitHub Projects automation is an optional comparison. Prepare a project only if you plan to
     demonstrate it. Confirm dynamic workflow access only if you plan to mention the optional
     extension.
6. Confirm the organization can create public training repositories and the provisioning token has
   the required organization permissions.
7. Check access to optional features. Prepare the documented fallbacks; do not make previews a
   prerequisite. For Exercise 4C, prepare a repository where you can create and inspect
   `protect-main` for learners who lack admin access.
8. Use synthetic learner repositories. `instructor/` and `scenario/README.md` are excluded from
   provisioning.
9. Rehearse the timed checkpoints with the selected track and account type. Have an Exercise 5
   reference diff and focused test result ready for the selected track. Use flexible time for
   environment delays rather than adding work to the core exercises. For Engineering Reliability,
   start the app and confirm API health before the Exercise 1 clock starts.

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

- **Exercise 1:** Review agent roles as a group. Follow up on one claim that could change the
  recommendation or plan, then confirm the result in the session. Keep the final discussion to two minutes.
- **Exercise 2:** Keep the failure-before-fix or contract-before-API checkpoint. Skip all stretch
  work. Start verification before the end of the block; use flexible time for pending CI.
- **Exercise 3:** Learners start the 3A run and do 3B while it runs; make sure nobody waits on
  Actions. Give the starter definition to anyone without a file at minute 7. Keep the 3A definition
  review, compile, and one evaluated review. Use the reference run or the guide's reference output
  if credentials are unavailable or no review has appeared when the learner returns from 3B. In 3B,
  keep one created and evaluated automation run; switch to the manual-run fallback and your shared
  automation demonstration if the app or policy blocks it. Skip the Projects comparison first. Never
  cut 3A to fit the optional dynamic workflows extension.
- **Exercise 4:** Keep 4A's restriction, the fresh session that confirms the updated profile is
  active, and the refusal interpreted against the loaded tool list. Keep 4D's owner approval and
  unexecuted plan. Run 4B as a group walkthrough of one workflow, and 4C as an instructor
  demonstration if learners lack admin access. Both tracks stop at a reviewed plan.
- **Exercise 5:** At minute 15, pause any remaining implementation and switch to independent
  verification and reflection. Review the latest stable diff. If there is no reviewable change,
  use the reference diff and test result to practice checking the controls. Keep decisions and
  reflection verbal or in session. Assess the learner's explanation of their coordination choice,
  dependencies, ownership, and verification and approval points, not only the tests. A justified
  single-agent approach is acceptable. Mark unfinished work as unverified, leave it unmerged, and
  use flexible time if available to finish verification.

## Content carried forward

Retain the five-exercise progression, goal tables, starting state, paste-ready prompts, review
questions, checklists, manifest-driven scenario provisioning, issue form authorization, attendee
cap, deterministic repository names, and third-party skill licensing policy.

Adapt the previous launch and incident patterns to MonaSupply and align every track to common
learning objectives. Retain parallel and ordered
coordination, workflow comparison, human checkpoints, and the optional design template. Install
agents, instructions, and skills through overlays instead of asking learners to create them.

Remove the four GOAT scenarios, instructions that ask learners to create foundational agent
configuration, obsolete `goat.mjs catch-up` references, the `open-pr-42.sh` wrapper, and facilitator
notes from learner repositories.
