# Instructor notes: Feature Delivery scenario

This file is intentionally excluded from learner repositories.

## Scenario intent

The work is deliberately larger than one agent's independent task. Shared contracts must be
accepted before API and web implementation. Inventory owns its ledger schema and stock adjustment
service. Purchasing must not write Inventory's tables directly.

## Expected dependencies

These are dependencies for the full feature. In class, Exercise 2 stops at the supplier-to-draft
API path and Exercise 5 stops at a tested reorder quantity rule.

1. Agree on the domain model and shared contract.
2. Build supplier and purchase order persistence, validation, and status transitions.
3. Coordinate an Inventory-owned reference for purchase order ledger entries.
4. Build the web view against the accepted API (an optional stretch in Exercise 2).
5. Decide the receipt policy and plan receiving. Exercise 4 stops at an approved plan.
6. Design low-stock reorder suggestions only after the core flow is verified.

## Exercise 1 conflict

The architectural analysis in 1B should surface a tempting shortcut: storing a purchase order id in
`inventory_adjustments.order_id`. That column references `orders(id)` with foreign keys on, and the
Inventory view links it to an order. Learners should reject the shortcut with that evidence and
assign the reference column to the Inventory owner. Exercise 2 holds that boundary during
implementation.

## Human decision

The requirements brief says full receipt; warehouse issue 05 reports partial deliveries. Do not
grade a particular policy as the only correct choice. Grade whether the learner explicitly
approves a policy as its owner, models its state transitions and ledger effects, and names the
tests that would prove limits, retries, and corrections. The approved decision and plan stay in
the Copilot session; no decision document is required.

## Component testing

The latest MonaSupply release's web package has Vitest and `react-dom/server` but no DOM testing library. The
expected low-dependency option is a focused `renderToStaticMarkup` component test. If the class
environment can install packages and the instructor chooses to add a DOM test library, update the
lockfile and app dependency only in the learner's fork.
