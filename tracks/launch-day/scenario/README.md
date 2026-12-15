# Scenario: LAUNCH DAY (GOAT X2)

This folder powers the storyline used throughout the deck and every exercise.

| Folder | Purpose |
|---|---|
| `files/` | The launch brief, `docs/launch/x2-launch-brief.md`. `node scripts/training.mjs setup launch-day` copies it onto `main` in your goat-app copy and commits it. |
| `issues/` | The **Launch GOAT X2** tracking issue and five sub-issues (catalog, inventory, plan, billing, storefront). Setup creates them with the `launch` label. `--local` skips them. |

## What happens

1. Setup adds the brief. Nothing in `src/` changes, so CI stays green.
2. The brief defines two SKUs, stock per warehouse, a new plan, a launch offer, an API endpoint,
   storefront copy, and eight acceptance criteria (AC1 to AC8). AC8 is `npm run check`.
3. The `launch-readiness` workflow (Exercise 3B) parses the `| AC` rows of the acceptance criteria
   table and routes each row to the specialist named in the Owner column. Keep that table's
   columns (`ID`, `Area`, `Owner`, `Criterion`) if you edit the brief.
