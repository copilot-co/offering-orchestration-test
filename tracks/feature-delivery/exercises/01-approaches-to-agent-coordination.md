# Exercise 1: Approaches to agent coordination

Purchasing staff need purchase orders that connect supplier deliveries to stock changes. Before
anyone builds the feature, the team needs to know what it would change in MonaSupply, who owns each
change, and which decisions block which work. A coordinated team of specialists takes the analysis
through architecture, dependencies, and an implementation plan. Then you decide how to coordinate the
build. You will not implement anything here. Exercise 2 builds from the plan you validate.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/feature-delivery/exercises/`. Run commands from the repository
> root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal

| Part | Time | You will | Evidence |
|---|---:|---|---|
| 1A Meet your team | 6 min | Map each agent's responsibility, overlaps, and which tasks are independent or dependent | `team-review.md` |
| 1C Coordinated agents | 15 min | Coordinate architectural analysis, dependency identification, and implementation planning | `multi-agent-finding.md` with a validated implementation plan |
| 1B Reflection | 4 min | Assess the coordination and choose an approach for Exercise 2 | `decision-record.md` |

## Starting state

- The supplier purchase order brief in `docs/requirements/`, the purchasing issues, and MonaSupply
  v1.0.0 are present. No Purchasing code exists yet.
- `.github/agents/` contains `requirements-analyst`, `contracts-steward`, `api-builder`,
  `web-builder`, and `verifier`. `.github/skills/` contains the shared `coordinate-investigation`,
  `verify-change`, and `module-boundaries` skills.
- You evaluate and, only where needed, refine this system. You do not build agents or skills.

Create the folder for your notes:

```bash
mkdir -p docs/coordination
```

## 1A: Meet your team

Read `.github/agents/*.agent.md` and `.github/skills/coordinate-investigation/SKILL.md`. To save time,
you may ask Copilot for a first pass, then check it against the files:

```text
Summarize the custom agents in .github/agents/ and the coordinate-investigation skill. For each
agent, give its responsibility and any responsibilities it shares with another agent. Then, for
taking the supplier purchase order requirements through to an implementation plan, list which tasks
can run independently and which depend on another agent's output. Cite file lines. Do not edit
files.
```

Record in `docs/coordination/team-review.md`:

- **Each agent's responsibility.** One line per agent.
- **Which responsibilities overlap.** Name the agents and whether the overlap is a problem.
- **Which tasks can run independently.** These are candidates to run at the same time.
- **Which tasks depend on another agent's output.** Name the output each one waits for.

Refine a profile only if a deficiency would block this analysis, and note the reason in
`team-review.md`. If you notice a tool grant broader than an agent's role, note it and leave it for
Exercise 4.

## 1C: Coordinated agents: from architecture to a plan

Your team takes the requirements through three stages: three specialists analyze the architecture in
parallel, you validate the dependencies, and the plan is checked against the brief.

```mermaid
flowchart TD
    A[Feature requirements] --> B[Contracts]
    A --> C[API]
    A --> D[Web]
    B --> E[Validate dependencies]
    C --> E
    D --> E
    E --> F[Implementation plan]
```

Start a new Copilot CLI session and record the start time.

### Plan the stages

In `docs/coordination/multi-agent-finding.md`, map the work before delegating. Use the independent
and dependent tasks you listed in 1A.

| Stage | Task | Owner | Inputs | Depends on | Output |
|---|---|---|---|---|---|
| Architectural analysis | Shared contract changes and their consumers | | | | |
| Architectural analysis | API module, schema, and Inventory boundary | | | | |
| Architectural analysis | Web views, navigation, and component test approach | | | | |
| Dependency identification | Reconcile, follow up, and validate the dependency map | | | | |
| Implementation planning | Sequence work items with owners and check criteria coverage | | | | |

Use the independence test in the `coordinate-investigation` skill. Which tasks can run at the same
time, and which must wait? Then choose an approach and write one sentence explaining why:

| Approach | Use it when |
|---|---|
| Parallel subagents in one session (`/fleet` naming custom agents) | Tasks use different evidence and are reconciled in one place |
| Separate sessions (`copilot --agent=<name>` per task, or `/orchestrate` in the Copilot app) | Tasks need their own branch, long-lived context, or a different owner |

### Stage 1: Analyze the architecture

For parallel subagents, adapt this prompt to your plan:

```text
/fleet Analyze how MonaSupply's architecture must change for supplier purchase orders, as described
in docs/requirements/supplier-purchase-orders.md and the purchasing issues. Use README.md for the
architecture and module ownership, and the coordinate-investigation skill. No task edits files or
chooses the receiving policy.
Task 1, @contracts-steward: identify the packages/contracts/ types to add or change and every API and
web consumer of each changed type.
Task 2, @api-builder: identify the Purchasing module, its migrations, the moduleSchemas order in
apps/api/src/db.ts, and the Inventory schema and service changes needed for a receipt to record a
purchase order reference.
Task 3, @web-builder: identify new and existing views affected, navigation, API client changes, how
existing views display inventory adjustments, and a component test approach using the existing setup.
Return each report separately, then one reconciliation table of agreements, contradictions,
unsupported claims, and work that no agent owns.
```

While it runs, use `/tasks` to see the subagent tasks and press Enter on one for details. Note
whether the tasks ran at the same time and whether the main agent did any of the work itself.

### Stage 2: Identify dependencies

Copy the reconciliation into `multi-agent-finding.md`:

| Claim | Source agent | Status | Evidence | Agrees, conflicts, or unsupported | Deciding observation |
|---|---|---|---|---|---|
| | | | | | |

A plausible design is not evidence. Check each proposal against the code it depends on, especially
any proposal about where a receipt's purchase order reference is stored. For each conflict or
unsupported claim, send one targeted follow-up to the agent best placed to answer it. For example:

```text
Ask @api-builder: can a receipt store a purchase order id in inventory_adjustments.order_id? Cite
the migration line, the foreign key setting in apps/api/src/db.ts, and how
apps/web/src/Inventory.tsx displays orderId. Do not edit files.
```

Validate the decisive evidence yourself or with `@verifier`, not with the agent that produced it:

```bash
grep -n "REFERENCES orders" apps/api/src/modules/inventory/migrations.ts
grep -n "foreign_keys\|moduleSchemas: ModuleSchema" apps/api/src/db.ts
grep -n "orderId" apps/web/src/Inventory.tsx apps/api/src/modules/inventory/contract.ts
npm run build --workspace @monasupply/contracts
npm test --workspace @monasupply/api -- migrations.test.ts
```

Record the validated dependencies: which work blocks which, which decisions block which work, the
rejected proposals and why, and who validated them.

### Stage 3: Plan the implementation

This stage depends on the validated dependencies. Press <kbd>Shift</kbd>+<kbd>Tab</kbd> to switch to
plan mode and ask:

```text
Using the validated dependencies in docs/coordination/multi-agent-finding.md, plan the
implementation of AC1 to AC7. Do not change code. For each work item give the owner, the files it
changes, what it depends on, which items can run in parallel, and its evidence of completion. Keep
one owner per shared file. Hold any work that depends on an open human decision and name that
decision and its owner.
```

Then ask `@requirements-analyst` to check the plan against the brief:

```text
@requirements-analyst Check the implementation plan against AC1 to AC7 and the purchasing issues.
Report any criterion with no work item, any work item that depends on an undecided policy, and any
item that makes a policy choice. Use the coordinate-investigation skill. Do not edit files.
```

Resolve the gaps it reports. Copy the final plan into `multi-agent-finding.md`:

| Acceptance criterion | Work item | Owner | Files | Depends on | Parallel with | Evidence of completion |
|---|---|---|---|---|---|---|
| | | | | | | |

Below it, list the blocking decisions with the person who owns each, and open questions. Record the
end time and run `/usage`.

## 1B: Reflection

Answer these questions in `docs/coordination/decision-record.md`. Use your start and end times,
`/usage` figures, prompts, and follow-ups as evidence. If `/usage` does not show a figure for your
account, write "not observable" rather than estimating it.

1. Which parts of this task could a single agent have handled effectively?
2. Where did coordinating multiple agents add value, and what overhead did it introduce?
3. How will you coordinate the implementation in Exercise 2, and why? Consider the contract
   dependency, file ownership, and the decisions that are still open.

Commit `docs/coordination/`. Exercise 2 starts from these files.

## You should now have

- [ ] A team review of responsibilities, overlaps, and independent and dependent tasks
- [ ] A staged plan, reconciliation table, targeted follow-up, and validated dependencies
- [ ] An implementation plan checked against every acceptance criterion
- [ ] A decision record answering the three reflection questions

Next: [Exercise 2: Coordinating multiple agents](02-coordinating-multiple-agents.md).
