# Exercise 1: Approaches to agent coordination

Purchasing staff need purchase orders that connect supplier deliveries to stock changes. Before
anyone builds the feature, the team needs to know what it would change in MonaSupply, who owns each
change, and which decisions block which work. Work it out with two approaches: first one agent
analyzing the business requirements, then a coordinated team of specialists taking the analysis
through architecture, dependencies, and an implementation plan. Then decide when each approach is
worth it. You will not implement anything here. Exercise 2 builds from the plan you validate.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/feature-delivery/exercises/`. Run commands from the repository
> root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal

| Part | Time | You will | Evidence |
|---|---:|---|---|
| 1A Meet your team | 5 min | Inspect roles, tools, inputs, outputs, and the shared reporting contract | `team-review.md` with gaps and overlaps |
| 1B Single agent | 6 min | Analyze the business requirements and identify affected components | `single-agent-finding.md` |
| 1C Coordinated agents | 11 min | Coordinate architectural analysis, dependency identification, and implementation planning | `multi-agent-finding.md` with a validated implementation plan |
| Reflection | 3 min | Compare the approaches | `decision-record.md` with a coordination choice for Exercise 2 |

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
Summarize the custom agents in .github/agents/ and the coordinate-investigation skill as one table:
agent, responsibility, tools, expected inputs, expected output, and what it must not do. Then list
gaps, overlapping responsibilities, and tool grants broader than the stated responsibility. Cite
file lines. Do not edit files.
```

Record in `docs/coordination/team-review.md`:

| Agent | Responsibility | Tools and boundaries | Inputs | Output | Gap or overlap |
|---|---|---|---|---|---|
| | | | | | |

Answer these questions in a sentence each:

- Three agents are builders. What keeps them read-only during analysis and planning?
- Who owns `packages/contracts/`? Which agent, if any, owns Inventory's tables and service?
- Who decides the receiving policy, and which agents are told not to?
- Where does a tool grant exceed what the role needs?

Refine a profile only if a deficiency would block this analysis, and note the reason in
`team-review.md`. Record tool-access problems but leave them for Exercise 4.

## 1B: Single agent: analyze the requirements

Start a new Copilot CLI session with no custom agent selected. Record the start time, then paste:

```text
Work alone. Do not delegate to subagents or custom agents.

Purchasing wants supplier purchase orders in MonaSupply. Analyze the business requirements in
docs/requirements/supplier-purchase-orders.md and the purchasing issues, and identify which
MonaSupply components they affect. Use README.md for the architecture and module ownership. Do not
edit files or choose the receiving policy.

Return: each acceptance criterion restated as observable evidence; conflicts between the brief and
the issues; for each criterion, the affected components (module, shared contracts, web view) and
their owners; decisions that need a person; claims marked observed, inferred, or unverified with
evidence; and a numbered list of unanswered questions about architecture, dependencies, or order of
work, with what would answer each.
```

When it finishes, record the end time and run `/usage`. Save the response, both times, and the usage
figures in `docs/coordination/single-agent-finding.md`. Then add your own notes:

- Which components did it name at the module level without checking the code?
- Which questions need someone who knows a specific part of the code, such as contracts, the API
  schema, or the web views?

Exit the session so the next part starts with fresh usage totals.

## 1C: Coordinated agents: from architecture to a plan

Your team now takes the components and unanswered questions from 1B through three stages. Start a
new Copilot CLI session and record the start time.

### Plan the stages

In `docs/coordination/multi-agent-finding.md`, map the work before delegating. Assign each 1B
question to a task.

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
| One agent, step by step | Each step needs the previous result, or the work is small |
| Parallel subagents in one session (`/fleet` naming custom agents) | Tasks use different evidence and are reconciled in one place |
| Separate sessions (`copilot --agent=<name>` per task, or `/orchestrate` in the Copilot app) | Tasks need their own branch, long-lived context, or a different owner |

### Stage 1: Analyze the architecture

For parallel subagents, adapt this prompt to your plan:

```text
/fleet Analyze how MonaSupply's architecture must change for supplier purchase orders, as described
in docs/requirements/supplier-purchase-orders.md. Start from the components and unanswered questions
in docs/coordination/single-agent-finding.md. Use the coordinate-investigation skill. No task edits
files.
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
rejected proposals and why, and who validated them. Mark which 1B questions are now answered.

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

## Reflection

Write `docs/coordination/decision-record.md`:

| Criterion | Single agent (1B) | Coordinated agents (1C) |
|---|---|---|
| Quality and completeness of findings | | |
| 1B questions answered, and how | | |
| Execution time, start to result | | |
| Coordination overhead: planning, prompts, follow-ups, reconciliation | | |
| Resource consumption from `/usage` | | |
| Confidence in the final plan, and why | | |

`/usage` reports tokens per model, and AI credits on accounts with token-based billing. If a figure
is not shown for your account, write "not observable" rather than estimating it.

Then answer:

1. For this feature, when would one agent have been sufficient?
2. Where did multiple agents add value that justified their overhead, if anywhere?
3. Which approach will you use to build the feature in Exercise 2, and why? Consider the contract
   dependency, file ownership, and the decisions that are still open.

Commit `docs/coordination/`. Exercise 2 starts from these files.

## You should now have

- [ ] A team review naming gaps, overlaps, and the people who own blocking decisions
- [ ] A single-agent finding with affected components, unanswered questions, time, and usage
- [ ] A staged plan, reconciliation table, targeted follow-up, and validated dependencies
- [ ] An implementation plan checked against every acceptance criterion
- [ ] A decision record comparing the approaches and choosing one for Exercise 2

Next: [Exercise 2: Coordinating multiple agents](02-coordinating-multiple-agents.md).
