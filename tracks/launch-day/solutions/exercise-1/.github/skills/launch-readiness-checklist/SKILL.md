---
name: launch-readiness-checklist
description: Writes a complete assignment for checking GOAT launch readiness (goal, context, boundaries, output, success check) and defines the gap list and readiness report format. Use whenever an agent reviews, delegates, or reports on launch readiness.
---
# Launch readiness checklist

Use this brief before you check launch readiness or delegate part of the check. An agent only
knows what the brief tells it.

## Brief template

Fill in every field. If a value is unknown, write how to find it.

| Field | What to write |
|---|---|
| Goal | Decide which acceptance criteria for LAUNCH are met, for one area (api, backend, or ui). |
| Context | `docs/launch/x2-launch-brief.md`, the files in the area, `docs/api/`, the result of `npm run check`. |
| Boundaries | Read only. Do not edit code, push, comment, or merge. |
| Output | One row per criterion the area owns: status, evidence, smallest next change. |
| Success check | Every criterion the area owns has a row. Evidence names a file and line or a command and its output. Anything not checked is "not verified". |

When delegating, list only the criteria the specialist owns (the Owner column in the brief), and
name who combines the results.

## Gap list format

```markdown
### Gap list: AREA

| Criterion | Status | Evidence | Next change |
|---|---|---|---|
| AC1 | met / gap / not verified | file:line or command output | one change, or "none" |
```

## Readiness report format

```markdown
### Launch readiness: LAUNCH (commit SHA)

**Verdict:** Ready, or Not ready with the number of open gaps.

| Criterion | Area | Owner | Status | Evidence |
|---|---|---|---|---|

**Dependencies between gaps:** which gap blocks another.

**Not verified:** what nobody checked yet, and how to check it.
```

## GOAT-specific checks

- Money is whole cents. A price like `999.00` or `9.99` in code is a gap.
- A SKU must be in the catalog **and** in the inventory table. `availableUnits` returns 0 for an
  unknown SKU, and `reserve` then rejects every order for it.
- A new plan rule must be enforced in `isCompatible`, because `checkout()` calls it.
- Adding a plan or phone can break tests that count them, such as `tests/catalog.test.ts`.
- Storefront copy must match the brief word for word. Prices are formatted from cents.
- Tests build orders with `checkout()` and call the reset functions in `beforeEach`.
