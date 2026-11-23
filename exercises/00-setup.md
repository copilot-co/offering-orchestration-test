# Exercise 0: Setup

Get your own copy of the GOAT store running, then open the pull request that every exercise
investigates: PR #42, "Checkout refactor".

## Prerequisites

| Tool | Needed for | Check |
|---|---|---|
| Node.js 20 or later | The GOAT app | `node --version` |
| Git and [GitHub CLI](https://cli.github.com/) | Branches, PRs, CI logs | `gh auth status` |
| GitHub Copilot app or Copilot CLI | Every exercise (`/orchestrate` needs the Copilot app) | `copilot --version` |
| gh-aw extension | Exercises 3 and 4 | `gh extension install github/gh-aw`, then `gh aw version` |
| Copilot Automations access | Exercise 3C | Automations tab in the Copilot app |
| Usage-based billing | Dynamic workflows in Exercises 3B and 4C | Ask your admin |

## Two repositories

| Repository | What it holds | Where you work |
|---|---|---|
| [copilot-co/goat-app](https://github.com/copilot-co/goat-app) | The GOAT store app and its CI | Your own copy. Every exercise changes it. |
| This repository | Guides, the PR #42 scenario, reference solutions, and scripts | Clone it next to your copy and read from it. You do not change it. |

The scripts in `scripts/` act on your goat-app copy. Run them from inside your copy, or pass
`--app <path>`.

## Steps

1. Clone this exercises repository and remember where it is:

   ```bash
   gh repo clone copilot-co/offering-orchestration-test goat-exercises
   export GOAT_EXERCISES="$PWD/goat-exercises"
   ```

   Add the `export` line to your shell profile, or run it again in each new terminal. The guides
   use `$GOAT_EXERCISES` to reach the scripts and reference files.
2. Create your own copy of goat-app on GitHub so you can push branches, open pull requests, and run
   Actions:

   ```bash
   gh repo clone copilot-co/goat-app goat
   cd goat
   git remote rename origin upstream
   gh repo create <you>/goat --private --source . --remote origin --push
   ```

   Make sure Actions is enabled on the new repository. Then install and check it:

   ```bash
   npm ci
   npm run check
   ```

   `npm run check` runs the TypeScript check, the tests, and the build. It should pass. From here
   on, every command in the guides runs inside this `goat` directory unless it says otherwise.
3. Run the store:

   ```bash
   npm run build
   npm start
   ```

   Open http://localhost:3000. Browse phones and plans and place an order. Stop the server with
   Ctrl+C.
4. Open PR #42:

   ```bash
   "$GOAT_EXERCISES/scripts/open-pr-42.sh"
   ```

   The script copies the change from `scenarios/pr-42` in the exercises repository into your copy.
   It creates the `scenario/pr-42-checkout-refactor` branch, pushes it, and opens the
   "Checkout refactor" pull request. GitHub assigns its own number. **Write it down.** The guides
   call it PR #42; use your number wherever you see `42`.
5. Watch CI fail:

   ```bash
   gh pr checks <your-pr-number> --watch
   ```

   The **CI / Build** job fails at the **TypeScript** step. Do not fix it. Exercises 1 to 4
   investigate it, and Exercise 5 fixes it.

## The GOAT app

| Module | File | What it does |
|---|---|---|
| Catalog | `src/catalog/phones.ts` | Phones, storage options, prices, eSIM support |
| Plans | `src/plans/plans.ts` | Monthly plans and phone compatibility |
| Inventory | `src/inventory/inventory.ts` | Stock across three warehouses and reservations |
| Orders | `src/orders/orders.ts` | Checkout: subtotal, sales tax, total |
| Billing | `src/billing/invoice.ts` | First invoice: device charge plus first month |
| Support | `src/support/tickets.ts` | Support tickets and priority rules |
| API | `src/app.ts` | Express routes under `/api` |
| Storefront | `public/` | Static web page that calls the API |

## You should now have

- [ ] The exercises repository cloned, with `$GOAT_EXERCISES` set
- [ ] Your own copy of goat-app, with `npm run check` passing on `main`
- [ ] PR #42 open, with **CI / Build** failing at the TypeScript step
- [ ] Your PR number written down

## Catch up

If you cannot push or open a PR, run `"$GOAT_EXERCISES/scripts/open-pr-42.sh" --local` and then
`npm run typecheck` on the branch to see the same error. Exercises that read CI logs will need a
real pull request.

Next: [Exercise 1: Approaches to agent coordination](01-approaches-to-agent-coordination.md)
