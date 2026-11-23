# Exercise 0: Setup

Get your own copy of the GOAT store running, pick a track, and apply that track's starting
scenario. Every track uses the same deck and the same five exercises. Only the scenario changes.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, setup is already done: the track scenario is applied
> and the guides are in `training/exercises/`. Check the [Prerequisites](#prerequisites), run
> `npm ci && npm run check` in your repo, then go straight to Exercise 1. To catch up later, run
> `bash training/scripts/catch-up.sh N` instead of the `goat.mjs catch-up` command below.
<!-- provisioned-note -->

## Prerequisites

| Tool | Needed for | Check |
|---|---|---|
| Node.js 20 or later | The GOAT app and `goat.mjs` | `node --version` |
| Git and [GitHub CLI](https://cli.github.com/) | Branches, PRs, issues, CI logs | `gh auth status` |
| Copilot CLI | Every exercise | `copilot --version` |
| GitHub Copilot app | Exercise 2C Projects and `/orchestrate` | Projects in the app sidebar |
| gh-aw extension | Exercises 3 and 4 | `gh extension install github/gh-aw`, then `gh aw version` |
| Copilot Automations access | Exercise 3C | Automations tab in the Copilot app |
| Usage-based billing | Dynamic workflows in Exercises 3B and 4C | Ask your admin |
| Playwright | UI updating track only | `npx playwright --version` |

Each track lists its exact tools in `tracks/<track>/track.json` under `requiredTools`.

## Two repositories

| Repository | What it holds | Where you work |
|---|---|---|
| [copilot-co/goat-app](https://github.com/copilot-co/goat-app) | The GOAT store app and its CI | Your own copy. Every exercise changes it. |
| This repository | Tracks, guides, scenarios, reference solutions, and `scripts/goat.mjs` | Clone it next to your copy and read from it. You do not change it. |

`scripts/goat.mjs` acts on your goat-app copy. It finds the copy from `--app <path>`, then the
`GOAT_APP_DIR` environment variable, then the current directory.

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

   Make sure Actions and Issues are enabled on the new repository. Then install and check it:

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
4. Pick a track. Your trainer may have chosen one already.

   ```bash
   node "$GOAT_EXERCISES/scripts/goat.mjs" list
   ```

   | Track | Starting scenario |
   |---|---|
   | [Broken build](../../tracks/broken-build/README.md) | PR #42 fails the TypeScript build |
   | [Launch day](../../tracks/launch-day/README.md) | A new phone and eSIM plan ship across every module |
   | [Customer fire drill](../../tracks/customer-fire-drill/README.md) | Support tickets spike after a billing change |
   | [UI updating](../../tracks/ui-updating/README.md) | Redesign the product page and checkout from a design board image |

5. Apply the track's scenario to your copy:

   ```bash
   node "$GOAT_EXERCISES/scripts/goat.mjs" setup <track>
   ```

   Depending on the track, this adds files to `main`, creates labels and issues, or opens a pull
   request. The command needs a clean working tree. It prints what it did. Read your track's
   README for what to look at next.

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
| Storefront | `public/` | Web page that calls the API |

## You should now have

- [ ] The exercises repository cloned, with `$GOAT_EXERCISES` set
- [ ] Your own copy of goat-app, with `npm run check` passing on `main`
- [ ] A track chosen and its scenario applied with `goat.mjs setup`

## Catch up

If you cannot push, open pull requests, or create issues, run
`node "$GOAT_EXERCISES/scripts/goat.mjs" setup <track> --local`. It applies the same files and
branches without contacting GitHub. Exercises that read CI logs or issues will need the full setup.

Next: Exercise 1 in your track's README.
