# GOAT agent system design

Design the smallest system that can succeed. Write the operating decisions before choosing how
many agents to run.

## Outcome + inputs

- **Outcome**: what one run produces, and what "done" means
- **Inputs**: what every run is given
- **Output format**:

## Roles + handoffs

| Role | Agent, workflow, or person | Scope | Hands off to | Definition of done |
|---|---|---|---|---|
| | | | | |

For each handoff, specify the goal, exact inputs and revision, boundaries, expected output,
and success check. Identify local/session or cloud execution and who reviews the result.

Why this many agents:

## Controls + owner

| Control | Setting |
|---|---|
| Access (read, write, run) | |
| Acceptance checks | |
| Limits | |
| Escalation | |
| Owner (reviews results, can pause runs) | |

## Execution approach

Chosen after the outcome, dependencies, and controls are clear:

- **Single-agent baseline and what extra coordination earned**:
- **Approach to retain** (single/delegated agents, Dynamic Workflow, Agentic Workflow, or
  Copilot Automation) and why:
- **Alternative rejected**, using evidence rather than feature count:
- **Comparison-only components to remove or pause**:

## Operating contract

Complete one row per retained component. A schedule alone does not identify the execution approach.

| Component and approach | Trigger | Human owner | Allowed targets and least privilege | Review gate | Run trace and output | Cost and operations limits |
|---|---|---|---|---|---|---|
| | | | | | | | |

For each recurring component, include frequency, concurrency/fan-out, duplicate prevention,
retry/stop behavior and how its owner pauses it. For Copilot Automations, include selected tools,
the saved assignment and the observed run session, not only the committed spec.

## Agentic Workflow deployment (only if selected)

- **Lab default**: repo-local.
- **One justified alternative**, or why none is needed (central reusable, local dispatch wrapper,
  central dispatch wrapper, event routing, or cross-repo scheduling):
- **Comparison**: trigger, owner, allowed repositories/workflows/refs, least privilege,
  review gate, source-event-to-run trace, and cost/operations:
- **Unapproved-target behavior**: where rejection happens before dispatch; mark design-only
  controls proposed, not tested:

This is a design comparison, not a requirement to build central infrastructure. Central
Actions scheduling of Agentic Workflows is not Copilot Automations.

## Learner evidence

Replace placeholders with your own notes, links, run IDs and revisions. Mark missing access or
reference-only catch-up as not demonstrated. Do not include secrets or personal data.

| Lab | Decision or skill demonstrated | Evidence from your run | Observation and limitations |
|---|---|---|---|
| 1 | Single-agent baseline, custom agents and reusable skill, justified delegation | | |
| 2 | Bounded context handoff, execution location and reviewed work | | |
| 3 | Execution choice, workflow run, and recurring Copilot assignment | | |
| 4 | Least privilege, staged safe output or denial, human review gate | | |
| 5 | End-to-end result, reviewed change and final checks | | |

## Evaluation and acceptance

- **Expected versus observed output**, tied to the run and commit:
- **Safe-output/denial evidence** and confirmation that the prohibited write/action did not occur:
- **Review decision and reviewer** (only record approval actually received):
- **Remaining failures, untested controls, and next verification**:
- **Human owner acceptance**: pending until supplied by the owner.
- **SME review, if required**: pending until supplied by the reviewer.

Lab completion shows demonstrated skills in this training scenario. It does not prove production
readiness or business impact.
