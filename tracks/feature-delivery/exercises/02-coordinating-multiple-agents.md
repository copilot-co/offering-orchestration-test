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

- Exercise 1's validated dependencies and implementation plan are committed in
  `docs/coordination/handoff.md`. You chose a coordination approach in the Exercise 1 discussion.
- MonaSupply v1.0.0 is the baseline. The brief and issue 05 disagree about partial receipts.
- No one has authority to decide receipt policy through an agent prompt.

## Approve the contract (6 minutes)

1. Start a feature branch.
2. Use the approach you chose in the Exercise 1 discussion for bounded work, assigning
   `packages/contracts/` to one `contracts-steward`. Do not let multiple agents edit that file.
3. Have the steward propose types for suppliers, purchase orders, lines, and statuses. Review the
   contract before accepting it.

## Build the API path (21 minutes)

Only after you approve the contract, give `api-builder` this task using the Exercise 1 handoff:

```text
@api-builder Use the accepted contract and docs/coordination/handoff.md. Implement only supplier
creation and draft purchase order creation (parts of AC1 and AC2). Apply the brief's validation and
integer-cents rules. Purchasing owns its migrations and tables (AC5). Do not write to Inventory or
build list/detail, status transitions, receiving, or web actions. Report the changed files and routes
for test handoff.
```

Once the API is ready, use `/fleet` for two focused tests in parallel: a service test for draft
validation or totals, and an HTTP test that creates a supplier and then a draft. Assign a different
file to each task; neither task edits production code.

## Verify and review (8 minutes)

Ask `@verifier` to run lint, typecheck, tests (including the migration-boundary tests), and build.
Review the diff for accepted shared types, integer cents, and Purchasing's ownership boundary.
Ensure the proposed Inventory service interface and its owner are in `handoff.md` for Exercise 4.
Reject reusing `inventory_adjustments.order_id` or writing directly to Inventory. Open the PR for
Exercise 3; do not wait on hosted checks to start that exercise.

Use `/orchestrate` in the Copilot app if available. Otherwise start separate Copilot CLI sessions in
separate worktrees in dependency order, and integrate their branches yourself. Do not parallelize
dependent contract work.

The partial shipment disagreement remains open. Do not implement AC4 or add a receive button before
a human records a policy.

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
- [ ] A proposed Inventory interface with its owner in `handoff.md`, respecting Inventory ownership
- [ ] Supplier creation and draft purchase order creation, with focused service and HTTP tests
- [ ] A verifier report, reviewed pull request, and explicit hold on receiving
- [ ] Optional: a Purchasing view for AC6 with a component test, reviewed with the web design skill

Next: [Exercise 3: Automating workflows](03-automating-workflows.md).
