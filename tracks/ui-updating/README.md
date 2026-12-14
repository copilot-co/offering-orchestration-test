# Track: UI updating

GOAT's design team handed over a **storefront redesign board**: one image with the new product
page, checkout, mobile layout, components, design tokens and accessibility rules. There is no
Figma file, only the image. Across five exercises you build an agent team that compares the React
storefront with the board, rebuilds it in parallel, reviews every UI pull request automatically,
and ships the redesign with a person approving plans and visual baselines.

**Best for:** front-end teams who want agents that follow a design system, check accessibility,
and prove changes with browser tests.

## Setup

This track needs the React storefront in goat-app (`web/`, built with Vite). Setup checks for it.

Follow [Exercise 0: Setup](../../shared/exercises/00-setup.md) and choose this track:

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" setup ui-updating
```

This copies the board into `design/` in your goat-app copy and commits it to `main`:

| File | Contents |
|---|---|
| `design/goat-redesign-board.png` | The board as an image. Agents read this one. |
| `design/goat-redesign-board.svg` | The same board as SVG, useful for exact token values |
| `design/README.md` | Alt text, tokens, components and states, written out |

## Exercises

Use the [common decisions and evidence guide](../../shared/docs/orchestration-decisions.md)
throughout these five labs. Keep your single-agent baseline, choose execution before deployment,
and bring actual run and review evidence into the capstone. Repo-local is the lab default.

| # | Exercise | You build |
|---|---|---|
| 1 | [Approaches to agent coordination](exercises/01-approaches-to-agent-coordination.md) | `ui-designer`, `frontend-developer` and `accessibility-reviewer`, one skill of your own and one copied from open source. One agent compared with three on how far the storefront is from the board. |
| 2 | [Coordinating multiple agents](exercises/02-coordinating-multiple-agents.md) | Tokens, components and Playwright with `/fleet`, the product page and checkout with `/orchestrate`, and a "Storefront redesign" Project. |
| 3 | [Automating workflows](exercises/03-automating-workflows.md) | Design Review (agentic workflow with Playwright), `ui-review` (dynamic workflow) and a weekly UI drift Automation. |
| 4 | [Guardrails and human control](exercises/04-guardrails-and-human-control.md) | An access audit, a one-comment workflow, plan approval and an approval checkpoint before visual baselines change. |
| 5 | [Design and run your agent system](exercises/05-design-your-agent-system.md) | A written design, and the full loop that ships the redesign. |

```mermaid
flowchart LR
  E0[0 Setup: board in design/] --> E1[1 Agent team compares UI with board]
  E1 --> E2[2 Fleet components, orchestrated pages, Project]
  E2 --> E3[3 Every UI PR reviewed automatically]
  E3 --> E4[4 Least privilege and checkpoints]
  E4 --> E5[5 Redesign shipped under approval]
```

## Storefront layout this track expects

The React storefront is new in goat-app. The guides and reference files use this layout:

| Path | Contents |
|---|---|
| `web/` | Vite + React + TypeScript app. `npm run build` writes `web/dist/`, which the API serves. |
| `web/src/components/` | `App`, `Header`, `PhoneList`, `PhoneCard` (replaced by `ProductCard` in Exercise 2), `CheckoutForm`, `OrderConfirmation` |
| `web/src/api.ts`, `money.ts`, `types.ts` | API client, cent formatting, shared types |
| `web/src/**/*.test.tsx` | Component tests (Vitest and Testing Library), run by `npm test` |
| `e2e/*.spec.ts`, `playwright.config.ts` | Playwright browser tests, run by `npm run test:e2e` |
| Ports | API and built UI on 3000. Vite dev server on 5173, proxying `/api` to 3000. |

If your goat-app copy differs, tell Copilot the real paths in the first prompt of each exercise.

## Files

| Path | Contents |
|---|---|
| `track.json` | The manifest that setup, catch-up and the bootstrap read |
| `scenario/design/` | The redesign board and its written description. Facilitator notes are in `scenario/README.md`. |
| `solutions/exercise-N/` | Reference files, laid out like a goat-app checkout |

The copied skill, `web-design-guidelines`, lives in [`shared/skills`](../../shared/skills) with its
license. Catch-up for Exercise 1 copies it into `.github/skills/`.

## Catch up

Inside your goat-app copy, on `main`:

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up ui-updating 3
git add -A && git commit -m "Catch up to exercise 3" && git push
```
