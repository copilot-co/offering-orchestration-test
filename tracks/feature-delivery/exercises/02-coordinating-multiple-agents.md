# Exercise 2: Coordinating multiple agents

The feature spans shared contracts, a new Purchasing API module, the Inventory ledger, and the web
app. Contracts block the builders, while a dispute about partial shipments blocks receiving. This
exercise builds just enough of the Purchasing API to create a supplier and a draft purchase order.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/feature-delivery/exercises/`. Run commands from the repository
> root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal (35 minutes)

Approve a shared contract, deliver the supplier-to-draft path, and verify it without writing to
Inventory. The full Purchasing brief is not the in-class build scope.

## Starting state

- Continue in your Exercise 1 session with the validated dependencies and scoped plan, or bring a
  Copilot-generated summary with the dependency order, owners, rejected proposal, and deferred work.
- MonaSupply v1.0.0 is the baseline. The brief and issue 05 disagree about partial receipts.
- No one has authority to decide receipt policy through an agent prompt.

## Plan the work and approve the contract (6 minutes)

Dependent work: `contracts-steward` owns `packages/contracts/` and `api-builder` waits for your
approval of the contract. Independent work: once you accept the API, two test tasks can run in
parallel, each with a separate file and no production edits. `verifier` checks the integrated
change before you open the pull request.

Use your [Exercise 1 surface](01-approaches-to-agent-coordination.md#choose-a-copilot-surface).
In CLI or app, work on a feature branch and use plan mode for the prompt below. On the web,
[ask for a plan without edits](https://docs.github.com/en/copilot/how-tos/copilot-on-github/use-copilot-agents/research-plan-iterate)
in your main session, then start with the contract task. When sessions use separate branches,
review and integrate only approved changes into one feature branch. Give dependent sessions that
branch as their base, pushed first if they run remotely.

```text
Using the verified dependencies and scoped plan from Exercise 1, confirm the work order for
supplier creation and draft purchase order creation. Do not edit files. Name the owner, files,
dependency, and completion check for each task. Keep the two focused test tasks separate and
include independent verification. Propose shared types for suppliers, purchase orders, lines,
and statuses with contracts-steward. Leave Inventory writes, receiving, and web work out.
```

Approve the task split and proposed types before authorizing the steward to edit. Review the
resulting contract diff before handing it to the API builder.

## Build the API path (21 minutes)

Only after you approve the contract, give `api-builder` its location and this task:

```text
Use the accepted contract and the validated dependencies from Exercise 1. Implement only supplier
creation and draft purchase order creation (parts of AC1 and AC2). Apply the brief's validation and
integer-cents rules. Purchasing owns its migrations and tables (AC5). Do not write to Inventory or
build list/detail, status transitions, receiving, or web actions. Report the changed files and routes
in the session so I can brief the test tasks.
```

Review the API changes before releasing the two test tasks. Pass the approved routes and contract
to both: one `api-builder` task owns the service test for draft validation or totals, and another
owns the HTTP test that creates a supplier and then a draft. Use `/fleet` in CLI or app, or start
separate sessions from the same approved API branch. Watch which agent takes each test, check
that neither touches production code, and review both results before integrating them.

## Verify and review (8 minutes)

Give `verifier` the integrated branch and test paths. Ask it to run lint, typecheck, tests
(including the migration-boundary tests), and build; review the observed output. If checks cannot
run in the cloud, run them with `verifier` in the prepared checkout on the same revision.
Review the diff for accepted shared types, integer cents, and Purchasing's ownership boundary.
Reject reusing `inventory_adjustments.order_id` or writing directly to Inventory. Open the PR for
Exercise 3; do not wait on hosted checks to start that exercise.

The partial shipment disagreement remains open. Do not implement AC4 or add a receive button before
the purchasing owner approves a policy in the Copilot session. When Exercise 4 asks for the
proposed Inventory interface, use the interface and owner from your Exercise 1 session or its
summary instead of a repository file.

## Stretch: Purchasing view

Outside the timed exercise, complete the additional API endpoints the view needs before asking
`web-builder` to implement AC6 with a component test. Before reviewing it, copy the third-party
`web-design-guidelines` skill into `.github/skills/web-design-guidelines/`, including its license:

```bash
mkdir -p .github/skills/web-design-guidelines
cp -R "$TRAINING_DIR/shared/skills/web-design-guidelines/." .github/skills/web-design-guidelines/
```

Use it to review accessibility and responsive behavior. Treat it as review guidance, not a
replacement for component tests or the business acceptance criteria. Confirm the view uses the API
client and accepted shared types.

## You should now have

- [ ] A contract-first plan with one owner for shared types
- [ ] An accepted contract, with Inventory ownership preserved and receiving deferred
- [ ] Supplier creation and draft purchase order creation, with focused service and HTTP tests
- [ ] Observed verification results and a reviewed pull request
- [ ] Optional: a Purchasing view for AC6 with a component test, reviewed with the web design skill

Next: [Exercise 3: Automating workflows](03-automating-workflows.md).
