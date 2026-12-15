# Exercise 1: Approaches to agent coordination

Purchasing staff need purchase orders that connect supplier deliveries to stock changes. Before
anyone builds the feature, the team needs to know what it would change in MonaSupply, who owns each
change, and which decisions block which work. Investigate that impact twice, once with a single
agent and once with the provided specialist team, then decide when each approach is worth it. You
will not implement anything here. Exercise 2 builds from the impact map you validate.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/feature-delivery/exercises/`. Run commands from the repository
> root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal

| Part | Time | You will | Evidence |
|---|---:|---|---|
| 1A Evaluate your agent team | 5 min | Inspect roles, tools, inputs, outputs, and the shared reporting contract | `team-review.md` with gaps and overlaps |
| 1B Single-agent approach | 6 min | Assess the feature's impact with one agent | `single-agent-finding.md` with evidence, open questions, and limits |
| 1C Multi-agent approach | 10 min | Plan, run, reconcile, follow up, and validate with specialists | `multi-agent-finding.md` with a validated impact map |
| Reflection | 4 min | Compare the approaches | `decision-record.md` with a coordination choice for Exercise 2 |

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

## 1A: Evaluate your agent team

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

- Three agents are builders. What keeps them read-only during an impact assessment?
- Who owns `packages/contracts/`? Which agent, if any, owns Inventory's tables and service?
- Who decides the receiving policy, and which agents are told not to?
- Where does a tool grant exceed what the role needs?

Refine a profile only if a deficiency would block this assessment, and note the reason in
`team-review.md`. Record tool-access problems but leave them for Exercise 4.

## 1B: Single-agent approach

Start a new Copilot CLI session with no custom agent selected. Record the start time, then paste:

```text
Work alone. Do not delegate to subagents or custom agents.

Investigation: Purchasing wants supplier purchase orders in MonaSupply, as described in
docs/requirements/supplier-purchase-orders.md and the purchasing issues. Before anyone builds it,
determine what it would change in this repository and in what order.

Use the brief, README.md, the module migrations, apps/api/src/db.ts, the Inventory service contract,
packages/contracts/, and the web views. Do not edit files or choose the receiving policy.

Return: for each acceptance criterion, the modules and files affected and the owner of each;
dependencies between the work items and which can proceed in parallel; how a receipt could record a
purchase order reference on inventory adjustments and what blocks each option; decisions that need
a person; a table of claims marked observed, inferred, or unverified, with file and line evidence;
open questions; and the limitations of this investigation.
```

When it finishes, record the end time and run `/usage`. Save the response, both times, and the usage
figures in `docs/coordination/single-agent-finding.md`. Add one line on what this approach could not
do well. Exit the session so the next part starts with fresh usage totals.

## 1C: Multi-agent approach

Start a new Copilot CLI session and record the start time. Work through these steps in order.

### Plan the work

In `docs/coordination/multi-agent-finding.md`, map the assessment before delegating:

| Task | Owner | Inputs | Independent or depends on | Hands off to | Output |
|---|---|---|---|---|---|
| Turn acceptance criteria into evidence and decisions | | | | | |
| Shared contract changes and their consumers | | | | | |
| API, schema, and Inventory boundary impact | | | | | |
| Web impact and component test approach | | | | | |
| Reconcile the reports | | | | | |
| Targeted follow-up, if needed | | | | | |
| Validate the consolidated impact map | | | | | |

Use the independence test in the `coordinate-investigation` skill. Then choose one approach and
write one sentence explaining why:

| Approach | Use it when |
|---|---|
| One agent, step by step | Each step needs the previous result, or the work is small |
| Parallel subagents in one session (`/fleet` naming custom agents) | Read-only tasks use different evidence and are reconciled in one place |
| Separate sessions (`copilot --agent=<name>` per task, or `/orchestrate` in the Copilot app) | Tasks need their own branch, long-lived context, or a different owner |

### Run and observe

For parallel subagents, adapt this prompt to your plan:

```text
/fleet Assess what supplier purchase orders, as described in
docs/requirements/supplier-purchase-orders.md, would change in MonaSupply. Use the
coordinate-investigation skill. This is an impact assessment: no task edits files.
Task 1, @requirements-analyst: turn AC1 to AC7 into observable evidence, and list conflicts between
the brief and the purchasing issues and the decisions that need a person.
Task 2, @contracts-steward: identify the packages/contracts/ types to add or change and every API and
web consumer of each changed type.
Task 3, @api-builder: identify the Purchasing module, its migrations, the moduleSchemas order, and
the Inventory schema and service changes needed for a receipt to record a purchase order reference.
Task 4, @web-builder: identify new and existing views affected, navigation, API client changes, how
existing views display inventory adjustments, and a component test approach using the existing setup.
The tasks are independent. Return each report separately, then one reconciliation table of
agreements, contradictions, unsupported claims, and work that no agent owns.
```

If you chose separate sessions, run `copilot --agent=<name>` for each specialist in its own terminal
with the matching task text.

While it runs, use `/tasks` to see the subagent tasks and press Enter on one for details. Note
whether the tasks ran at the same time and whether the main agent did any of the work itself.

### Reconcile and follow up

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

### Validate

Validate the decisive evidence yourself or with `@verifier`, not with the agent that produced it:

```bash
grep -n "REFERENCES orders" apps/api/src/modules/inventory/migrations.ts
grep -n "foreign_keys" apps/api/src/db.ts
grep -n "orderId" apps/web/src/Inventory.tsx apps/api/src/modules/inventory/contract.ts
npm run build --workspace @monasupply/contracts
npm test --workspace @monasupply/api -- migrations.test.ts
```

Confirm that every acceptance criterion has an owner, and that each work item depends only on items
that can finish before it.

Finish `multi-agent-finding.md` with the consolidated impact map:

| Acceptance criterion | Work item | Owner | Files | Depends on | Evidence of completion |
|---|---|---|---|---|---|
| | | | | | |

Below it, list the blocking decisions with the person who owns each, the rejected proposals and why,
open questions, and who validated the map. Record the end time and run `/usage`.

## Reflection

Write `docs/coordination/decision-record.md`:

| Criterion | Single agent | Multi-agent |
|---|---|---|
| Quality and completeness of findings | | |
| Execution time, start to validated result | | |
| Coordination overhead: prompts, follow-ups, reconciliation | | |
| Resource consumption from `/usage` | | |
| Confidence in the final recommendation, and why | | |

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
- [ ] A single-agent finding with evidence status, open questions, limitations, time, and usage
- [ ] A work plan, reconciliation table, targeted follow-up, and validated impact map
- [ ] A decision record comparing the approaches and choosing one for Exercise 2

Next: [Exercise 2: Coordinating multiple agents](02-coordinating-multiple-agents.md).
