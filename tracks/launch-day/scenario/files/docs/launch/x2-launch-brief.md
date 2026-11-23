# Launch brief: GOAT X2 and GOAT eSIM Unlimited

GOAT launches the GOAT X2 phone and a new eSIM-only plan, GOAT eSIM Unlimited. This brief is the
source of truth for the launch. If code and this brief disagree, the brief wins until a person
updates it.

Tracking issue: **Launch GOAT X2**. Each area below has its own sub-issue.

## Phones

| SKU | Name | Storage | Price (cents) | 5G | eSIM |
|---|---|---|---|---|---|
| `GOAT-X2-128` | GOAT X2 | 128 GB | 99900 | yes | yes |
| `GOAT-X2-256` | GOAT X2 | 256 GB | 109900 | yes | yes |

Prices are whole cents. The storefront formats them for display ($999.00 and $1099.00). Sales tax
stays at the existing 8% rate in `src/orders/orders.ts`.

## Stock allocation

| SKU | denver | austin | seattle | Total |
|---|---|---|---|---|
| `GOAT-X2-128` | 150 | 100 | 50 | 300 |
| `GOAT-X2-256` | 80 | 40 | 30 | 150 |

Reservations keep the existing rule: draw from the warehouse with the most stock first.

**Launch week purchase limit:** one order can include at most 2 GOAT X2 units in total, across
both SKUs. A larger order is rejected with a 400 error and reserves no stock.

## Plan: GOAT eSIM Unlimited

| Field | Value |
|---|---|
| `id` | `goat-esim-unlimited` |
| `name` | GOAT eSIM Unlimited |
| `monthlyCents` | 6500 |
| `dataGb` | `"unlimited"` |
| Compatibility | Phones that support both 5G and eSIM. Checkout rejects any other phone. |

The existing plans (`goat-basic`, `goat-plus`, `goat-unlimited`) do not change.

**Launch offer:** when an order includes a GOAT X2 and uses GOAT eSIM Unlimited, the first month
of the plan is at no charge. The first invoice shows the plan price, a launch credit of the same
amount, and the amount due. The device charge still includes sales tax.

## API

The storefront launch page reads one endpoint, `GET /api/launch/x2`. The api specialist writes the
contract in `docs/api/launch-x2.md` before anyone builds against it. The first invoice
(`GET /api/orders/:id/invoice`) gains a `launchCreditCents` field.

## Storefront copy

Use this copy as written.

| Element | Copy |
|---|---|
| Headline | GOAT X2 |
| Subhead | Built for eSIM. Ready for 5G. |
| Plan line | Pair it with GOAT eSIM Unlimited for $65.00/mo. |
| Offer line | Launch offer: your first month of GOAT eSIM Unlimited is on us. |
| Out of stock | Sold out at every warehouse |
| Limit note | Limit 2 per order during launch week. |

## Acceptance criteria

The `launch-readiness` checks read this table. Keep the format: one row per criterion, and the
Owner column set to `api`, `backend`, `ui`, or `checks`.

| ID | Area | Owner | Criterion |
|---|---|---|---|
| AC1 | Catalog | backend | `listPhones()` and `GET /api/phones` include `GOAT-X2-128` (99900 cents) and `GOAT-X2-256` (109900 cents), both with `supports5g` and `esimCapable` true. |
| AC2 | Inventory | backend | Stock per warehouse matches the allocation table, and `resetInventory()` restores it. |
| AC3 | Plan | backend | `goat-esim-unlimited` exists with the terms above. `isCompatible` accepts only phones with 5G and eSIM, and checkout rejects it for the GOAT Lite. Existing plans are unchanged. |
| AC4 | Contract | api | `docs/api/launch-x2.md` documents `GET /api/launch/x2` and the invoice `launchCreditCents` field, and matches the routes in `src/app.ts`. |
| AC5 | Billing | backend | A first invoice for a GOAT X2 on GOAT eSIM Unlimited has `launchCreditCents` 6500 and charges no plan amount for the first month. Every other invoice has `launchCreditCents` 0. The device charge includes sales tax. |
| AC6 | Storefront | ui | The launch page shows the storefront copy, both SKUs with prices formatted from cents, stock status, and the launch offer. It reads data only from `GET /api/launch/x2`. |
| AC7 | Purchase limit | backend | Checkout rejects an order with more than 2 GOAT X2 units in total with a 400 error, and reserves no stock for it. |
| AC8 | Checks | checks | `npm run check` passes: typecheck, tests, and build. |

## Out of scope

- Changes to existing phones, plans, or prices
- Carrier activation of the eSIM itself
- Payment processing
