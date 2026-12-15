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

## Goal (20 minutes)

| Part | Time | You will | Evidence |
|---|---:|---|---|
| 1A Meet your team | 3 min | Map each agent's responsibility, overlaps, and which tasks are independent or dependent | A summary you checked against the files |
| 1B Coordinated agents | 15 min | Coordinate architectural analysis, dependency identification, and implementation planning | Validated dependencies and an implementation plan in `docs/coordination/handoff.md` |
| 1C Reflection | 2 min | Discuss the coordination and choose an approach for Exercise 2 | Instructor-led discussion |

## Starting state

- The supplier purchase order brief in `docs/requirements/`, the purchasing issues, and MonaSupply
  v1.0.0 are present. No Purchasing code exists yet.
- `.github/agents/` contains `requirements-analyst`, `contracts-steward`, `api-builder`,
  `web-builder`, and `verifier`. `.github/skills/` contains the shared `coordinate-investigation`,
  `verify-change`, and `module-boundaries` skills.
- You evaluate and, only where needed, refine this system. You do not build agents or skills.

Create the folder for the handoff file:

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

Check the summary against the files until you can answer:

- **Each agent's responsibility.**
- **Which responsibilities overlap,** and whether the overlap is a problem.
- **Which tasks can run independently.** These are candidates to run at the same time.
- **Which tasks depend on another agent's output,** and which output each one waits for.

Use the same session for 1B so the team review stays in context. Leave broader tool grants for
Exercise 4.

## 1B: Coordinated agents: from architecture to a plan

Your team takes the requirements through three stages: three specialists analyze the architecture in parallel, you validate the dependencies, and the plan is checked against the brief.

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

Use the supplied prompt for the timed run; save alternative coordination approaches for discussion.

### Plan the stages

Before delegating, decide who owns each task and what it waits for, using the independent and dependent tasks you identified in 1A:

- **Architectural analysis:** shared contract changes and their consumers.
- **Architectural analysis:** API module, schema, and Inventory boundary.
- **Architectural analysis:** web views, navigation, and component test approach.
- **Dependency identification:** reconcile, follow up, and validate the dependency map.
- **Implementation planning:** sequence work items with owners and check criteria coverage.

Use the independence test in the `coordinate-investigation` skill. Which tasks can run at the same time, and which must wait? Then choose an approach:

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

While it runs, use `/tasks` to see the subagent tasks and press Enter on one for details. Check whether the tasks ran at the same time and whether the main agent did any of the work itself.

### Stage 2: Identify dependencies

Review the reconciliation table in the `/fleet` output. Prioritize where a receipt's purchase
order reference belongs. Follow up on one claim that could change the plan. For example:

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
```

Write the validated dependencies in `docs/coordination/handoff.md`: what blocks the build, who
owns each blocking decision, and the proposal you rejected with its evidence.

### Stage 3: Plan the implementation

Use plan mode (<kbd>Shift</kbd>+<kbd>Tab</kbd>) to turn the validated dependencies into a short
handoff for Exercise 2:

```text
Using the validated dependencies in docs/coordination/handoff.md, plan the work Exercise 2 builds:
the shared contract and the API path to create a supplier and a draft purchase order (parts of
AC1 and AC2), respecting AC5, with focused tests from AC7. Do not change code. Give each task an
owner, files, dependencies, and a completion check. Keep one owner per shared file. Defer the
other API actions, AC4 receiving, and AC6 web work. Name who owns the receiving decision.
```

Check the plan against the brief: contract first, one owner per file, and no receiving or policy
choice. Add the checked plan to `handoff.md` and commit it for Exercise 2. Run `/usage` to see
what the session consumed.

## 1C: Reflection

Your instructor leads a short discussion of these questions. There is nothing to write. Use your
session history, the `/tasks` view, and your `/usage` figures as evidence. If `/usage` does not show
a figure for your account, say so rather than estimating it.

1. Which parts of this task could a single agent have handled effectively?
2. Where did coordinating multiple agents add value, and what overhead did it introduce?
3. How will you coordinate the implementation in Exercise 2, and why? Consider the contract
   dependency, file ownership, and the decisions that are still open.

Carry your answer to the third question into Exercise 2.

## You should now have

- [ ] A checked view of each agent's responsibility, overlaps, and independent and dependent tasks
- [ ] Reconciled findings, a targeted follow-up, and dependencies you validated yourself
- [ ] A committed `docs/coordination/handoff.md` with the validated dependencies and an
      plan for the supplier-to-draft API path, with out-of-scope work deferred
- [ ] A coordination approach for Exercise 2, from the discussion

Next: [Exercise 2: Coordinating multiple agents](02-coordinating-multiple-agents.md).
