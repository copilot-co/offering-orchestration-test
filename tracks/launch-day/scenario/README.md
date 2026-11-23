# Scenario: LAUNCH DAY (GOAT X2)

This folder powers the storyline used throughout the deck and every exercise.

| Folder | Purpose |
|---|---|
| `files/` | The launch brief, `docs/launch/x2-launch-brief.md`. `node scripts/goat.mjs setup launch-day` copies it onto `main` in your goat-app copy and commits it. |
| `issues/` | The **Launch GOAT X2** tracking issue and five sub-issues (catalog, inventory, plan, billing, storefront). Setup creates them with the `launch` label. `--local` skips them. |

## What happens

1. Setup adds the brief. Nothing in `src/` changes, so CI stays green.
2. The brief defines two SKUs, stock per warehouse, a new plan, a launch offer, an API endpoint,
   storefront copy, and eight acceptance criteria (AC1 to AC8). AC8 is `npm run check`.
3. The `launch-readiness` workflow (Exercise 3B) parses the `| AC` rows of the acceptance criteria
   table and routes each row to the specialist named in the Owner column. Keep that table's
   columns (`ID`, `Area`, `Owner`, `Criterion`) if you edit the brief.

## Facts for facilitators (do not share before Exercise 1)

- **Expected gaps at the start:** AC1 to AC7. AC8 passes. A good review gives a separate gap list
  for api, backend, and ui.
- **Catalog and inventory are linked:** a SKU in the catalog but not in `initialStock` has 0 units,
  so `reserve` rejects every order for it. A good review says both files must change.
- **The plan rule needs code:** `isCompatible` only checks 5G today. GOAT eSIM Unlimited needs an
  eSIM rule, or checkout would accept it for the GOAT Lite.
- **A test counts plans:** `tests/catalog.test.ts` expects three plans. Adding the plan breaks it.
  In `/fleet` (2A), give that file to the plan task only.
- **The storefront needs a contract:** `GET /api/launch/x2` does not exist. This is why 2B runs the
  contract first, then billing, then the storefront.
- **Billing trap:** the launch credit applies only to an order with a GOAT X2 **and** GOAT eSIM
  Unlimited. A credit on every eSIM Unlimited order, or one that also drops sales tax from the
  device charge, is wrong. For an X2 128 GB the invoice is 107892 device, 6500 plan, 6500 credit,
  107892 due.
- **The gap left on purpose:** the 2A and 2B prompts do not build AC7, the launch week purchase
  limit. The readiness report in Exercise 3B lists it. Learners build it under plan approval in
  Exercise 5. The limit is checked before `reserve()`, so a rejected order holds no stock.
