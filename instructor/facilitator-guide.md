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
| Exercise 1 | 25 | Meet the team, then coordinated specialists carry the problem to a recommendation or plan |
| Exercise 2 | 55 | Plan from Exercise 1's recommendation or plan, sequence dependent work, check handoffs, and verify |
| Break | 10 | |
| Exercise 3 | 35 | Observable automation output and least-privilege permissions |
| Exercise 4 | 40 | Restrict tools, require review, and reserve policy decisions for people |
| Exercise 5 | 40 | Design from outcome, refine agents, deliver, and verify independently |
| Buffer | 10 | Absorb overruns. Exercise 1's 25 minutes is a target until confirmed by a test run |
| Wrap | 10 | Transfer one coordination practice to participants' own work |
| **Total** | **240** | |

## Preflight

1. Select the track and review its `track.json` and `scenario/README.md`.
2. Verify the pinned MonaSupply v1.0.0 tag can be cloned. Run `node scripts/training.mjs validate`
   and `node --test scripts/*.test.mjs`.
3. Run the **Validate** workflow. It applies the scenario and runs the app checks for each track.
4. Confirm Node 24, GitHub CLI, Copilot CLI, and GitHub Actions availability.
5. For Exercise 3, decide whether to configure the `COPILOT_GITHUB_TOKEN` secret. Never put secrets
   in training issue text or learner repositories.
6. Confirm the organization can create public training repositories and the provisioning token has
   the required organization permissions.
7. Check access to optional features. Prepare the documented fallbacks; do not make previews a
   prerequisite.
8. Use synthetic learner repositories. `instructor/` and `scenario/README.md` are excluded from
   provisioning.
9. Time Exercise 1 end to end in the selected track with the account type learners will use. Note
   whether `/usage` shows AI credits for that account, and move minutes between Exercise 1 and the
   buffer to match the observed run.

## Facilitation prompts

- Ask learners to state the business outcome before drawing dependencies.
- Ask what each agent claim is based on, and how it can be disproved.
- When findings conflict, ask which observation would distinguish them.
- Ask who owns every shared file and whether work is truly independent.
- Keep policy decisions with the named human owner. Agent recommendations are not authorization.
- Require commands and outputs as evidence, not statements that checks passed.
- Learners write only files that another agent, session, or exercise reads: the Exercise 1 handoff
  file, decision records, and the Exercise 5 design. Run 1B and 3B as group discussions, and ask
  learners to cite their session history, `/tasks`, and `/usage` rather than notes.
- Use the exercise cut lines below if the group falls behind. Preserve the learning objective, not
  optional feature demonstrations.

## Cut lines

- **Exercise 1:** Keep the reconciliation, the handoff file, and the 1B discussion. In 1A, have the
  room review the team together in two minutes. In 1C, Engineering Reliability already uses two
  specialists in stage 1; Feature Delivery can drop `web-builder` from stage 1, since `api-builder`
  still surfaces the ledger reference conflict. Validation and the stage 3 recommendation or plan
  are never cut.
- **Exercise 2:** Keep the remediation or contract plan and the handoff checks. Reduce
  implementation to the highest-value acceptance path, but require one focused test and a verifier
  report. In Feature Delivery, skip the Purchasing view stretch.
- **Exercise 3:** Require the workflow spec and permission review. If the secret is unavailable,
  use the manual verifier fallback and do not spend class time on authentication troubleshooting.
- **Exercise 4:** Require the tool removal with an observed refusal, and the decision record. An
  administrator may verify ruleset settings after class if learners lack repository administration.
- **Exercise 5:** Complete the design and a focused vertical slice. Capture remaining work in the
  issue with an owner and evidence.

## Content carried forward

Retain the five-exercise progression, goal tables, starting state, paste-ready prompts, review
questions, checklists, manifest-driven scenario provisioning, issue form authorization, attendee
cap, deterministic repository names, and third-party skill licensing policy.

Adapt the previous launch and incident patterns to MonaSupply and align every track to common
learning objectives. Retain parallel and ordered
coordination, workflow comparison, human checkpoints, and design template. Install agents,
instructions, and skills through overlays instead of asking learners to create them.

Remove the four GOAT scenarios, instructions that ask learners to create foundational agent
configuration, obsolete `goat.mjs catch-up` references, the `open-pr-42.sh` wrapper, and facilitator
notes from learner repositories.
