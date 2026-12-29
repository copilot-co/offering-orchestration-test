# Track: Engineering Reliability

The warehouse count does not match MonaSupply's inventory. Orders are being confirmed against
quantities staff cannot find. Operations sees slow order-list requests and repeated cancellation
attempts; Finance sees restore entries without matching deductions. You will investigate the evidence,
reproduce the behavior, correct the defect, and design controls that prevent a repeat.

**Best for:** teams coordinating investigation, production evidence, reliability fixes, and prevention
across service code, tests, and operational decisions.

## Setup

Follow [Exercise 0: Setup](../../shared/exercises/00-setup.md), select this track, and apply its
scenario:

```bash
node "$TRAINING_DIR/scripts/training.mjs" setup engineering-reliability
```

The scenario pins [the latest MonaSupply release](https://github.com/copilot-co/MonaSupply-test-repo/releases),
adds the release regression and incident evidence, installs the preconfigured agent system, and
creates issues for the incident and follow-up work. The scenario copy does not change MonaSupply's
upstream repository.

## Exercises

| # | Exercise | You will produce |
|---|---|---|
| 1 | [Approaches to agent coordination](exercises/01-approaches-to-agent-coordination.md) | A validated root cause, remediation recommendation, and coordination approach for Exercise 2 |
| 2 | [Coordinating multiple agents](exercises/02-coordinating-multiple-agents.md) | An approved remediation plan, a tested fix, and observed passing checks |
| 3 | [Automating workflows](exercises/03-automating-workflows.md) | A pull request review workflow that reports untested stock transitions, and a Copilot automation that prepares a daily reliability watch |
| 4 | [Guardrails and human control](exercises/04-guardrails-and-human-control.md) | A least-privilege agent, a reviewed workflow boundary, a verified ruleset, and an owner-approved stock correction plan |
| 5 | [Design your agent system](exercises/05-design-your-agent-system.md) | A design in Copilot and an independently verified reconciliation check ready for human review |

```mermaid
flowchart LR
  setup[Setup: release and evidence] --> e1[1: compare approaches, find the cause, recommend a fix]
  e1 --> e2[2: plan, test, and fix]
  e2 --> e3[3: automate transition coverage review]
  e2 --> e4[4: restrict access and approve correction]
  e3 --> e4
  e4 --> e5[5: design and test a reconciliation check]
```

## Files and agent roles

The setup step installs `incident-investigator`, `ledger-auditor`, `remediator`, and the shared
`verifier` for independent, no-edit verification. The investigator ranks hypotheses from the incident artifacts; the auditor
reproduces stock movements; the remediator fixes only the confirmed defect. Investigating agents
report in the format defined by the shared `coordinate-investigation` skill. The agent profiles are
starting configurations to evaluate, not unquestionable authorities.

| Path | Contents |
|---|---|
| `scenario/release/` | Deliberate order-cancellation regression and release note |
| `scenario/files/` | Cycle count, sanitized request log, ledger excerpt, and API repro script |
| `scenario/issues/` | Incident requirement, reports, and follow-up work |
| `track.json` | App version, verification commands, prerequisites, and provisioning steps |

Next: [Exercise 1: Approaches to agent coordination](exercises/01-approaches-to-agent-coordination.md).
