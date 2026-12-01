# Workflow deployment decision

Use this worksheet to choose how each workflow is deployed and operated. Do not include
credential values, secrets, or customer data.

## Workflow inventory

| Workflow | Mechanism and location | Trigger and scope | Allowed repositories, events, refs, workflow versions | Inputs and credential purpose | Owner |
|---|---|---|---|---|---|
| | | | | | |

## Model choice

- **Selected GitHub AW model** (repository-local, central reusable, wrapper, event-driven routing, or scheduled orchestration):
- **Other mechanisms and locations** (for example, dynamic workflows or Copilot Automations):
- **Why it is the simplest fit**:
- **What would need to change before using another model**:

## Operations

- **Run evidence to inspect** (workflow and version, repository, actor, ref, trigger, timestamps, duration, outcome, errors, usage):
- **Expected frequency and concurrency**:
- **Observed usage and budget** (mark unmeasured until there is a pilot):
- **Alert and exception approver**:
- **Failure, partial-run, duplicate, and retry handling**:
- **How valid and denied invocations will be tested**:
