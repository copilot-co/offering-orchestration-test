# GOAT agent system design

Design the smallest system that can succeed. Write the operating decisions before choosing how
many agents to run.

## Outcome + inputs

- **Outcome**: what one run produces, and what "done" means
- **Inputs**: what every run is given
- **Output format**:

## Deployment model

- **GitHub AW model**: repository-local AW, central reusable AW, wrapper, event-driven routing, or scheduled orchestration
- **Other mechanisms and locations** (for example, dynamic workflows or Copilot Automations):
- **Owner and location**:
- **Allowed repositories, events, refs, and workflow versions**:
- **Input and credential contract**:
- **Why this is the simplest model that meets the need**:

## Roles + handoffs

| Role | Agent, workflow, or person | Scope | Hands off to | Definition of done |
|---|---|---|---|---|
| | | | | |

Why this many agents:

## Controls + owner

| Control | Setting |
|---|---|
| Access (read, write, run) | |
| Acceptance checks | |
| Limits | |
| Observability (run identity, outcome, duration, errors, usage) | |
| Escalation | |
| Owner (reviews results, can pause runs) | |

## Cost + capacity

- **Expected frequency and concurrency**:
- **Per-run or periodic budget, based on observed usage**:
- **Alert and exception approver**:
- **Failure, partial-run, and retry handling**:

## Execution approach

Chosen after the outcome, dependencies, and controls are clear:
