# Exercise 2: Coordinating multiple agents

The feature spans shared contracts, a new Purchasing API module, the Inventory ledger, and the web
app. Contracts block the builders, while a dispute about partial shipments blocks receiving. This
exercise builds the contract and the Purchasing API. The web view is an optional stretch.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/feature-delivery/exercises/`. Run commands from the repository
> root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal

| Part | You will | Evidence |
|---|---|---|
| 2A Coordinate work | Sequence contract-dependent tasks from your Exercise 1 implementation plan, one owner per shared file | A coordination plan |
| 2B Hold the ownership boundary | Check implementation proposals against the boundary you validated in Exercise 1 | A proposed Inventory interface and its owner in `handoff.md` |
| 2C Integrate delivery | Build the core API, then verify it | Passing checks and a reviewed pull request |

## Starting state

- Exercise 1's validated dependencies and implementation plan are committed in
  `docs/coordination/handoff.md`. You chose a coordination approach in the Exercise 1 discussion.
- MonaSupply v1.0.0 is the baseline. The brief and issue 05 disagree about partial receipts.
- No one has authority to decide receipt policy through an agent prompt.

## 2A: Coordinate contracts and builders

1. Start a feature branch.
2. Use the approach you chose in the Exercise 1 discussion for bounded work, assigning
   `packages/contracts/` to one `contracts-steward`. Do not let multiple agents edit that file.
3. Have the steward propose types for suppliers, purchase orders, lines, and statuses. Review the
   contract before accepting it.
4. After the contract is accepted, assign Purchasing API work to `api-builder`. Keep receipt
   actions out of scope until the policy decision.

Adapt this prompt to the implementation plan in `docs/coordination/handoff.md`:

```text
/fleet Deliver AC1-3 and AC5 from docs/requirements/supplier-purchase-orders.md.
First have contracts-steward own and propose packages/contracts/ types. Wait for human review of
that contract. Then have api-builder implement the Purchasing-owned suppliers and draft purchase
order API with service and HTTP tests. Do not add receiving or web changes yet. Inventory owns its
tables and migrations; do not write inventory_adjustments from Purchasing. Name each task's files
and handoff.
Run npm run lint, npm run typecheck, npm test, and npm run build before reporting.
```

## 2B: Hold the ownership boundary

Exercise 1 established where a receipt's purchase order reference belongs and who owns that change.
During implementation, an agent may still propose a shortcut, such as writing Inventory's table from
Purchasing or reusing `order_id`. Check each proposal against the validated dependencies in
`handoff.md`, the `module-boundaries` skill, and `apps/api/test/migrations.test.ts` before accepting
it. Decide which of these respect the boundary:

- Purchasing writes Inventory's table directly.
- Receipts store the purchase order id in `inventory_adjustments.order_id`.
- Purchasing adds a column in its own migration.
- Inventory owns the schema change and service interface.

Only the Inventory owner changes the inventory migration and stock service. If no owner is available
in the exercise, keep receiving unimplemented and add the proposed Inventory interface and its owner
to `handoff.md`. Exercise 4 plans receiving from it.

## 2C: Integrate in dependency order

Review the API changes. Confirm totals remain integer cents, status transitions reject invalid
actions, the routes use the accepted shared types, and service and HTTP tests cover each criterion.

Use `/orchestrate` in the Copilot app if available. Otherwise start separate Copilot CLI sessions in
separate worktrees in dependency order, and integrate their branches yourself. Do not parallelize
dependent contract work.

The partial shipment disagreement remains open. Do not implement AC4 or add a receive button before
a human records a policy.

## Stretch: Purchasing view

If you finish early, have `web-builder` implement the Purchasing view (AC6) against the accepted
contract and API, with a component test. Before reviewing it, copy the third-party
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
- [ ] Supplier and purchase order API work for AC1 to AC3, with service and HTTP tests
- [ ] A verifier report, reviewed pull request, and explicit hold on receiving
- [ ] Optional: a Purchasing view for AC6 with a component test, reviewed with the web design skill

Next: [Exercise 3: Automating workflows](03-automating-workflows.md).
