# Exercise 0: Setup

Complete this setup before class. Choose a MonaSupply track and prepare a working copy at the
version the scenarios target. Both tracks use the same five exercises and learning objectives.

<!-- provisioned-note -->
> **If your trainer provisioned your repository**, follow its `training/README.md` first. The
> scenario files and agents are included; fork and Docker attendees may still need to create the
> scenario issues. Do not follow the personal-copy setup below.
<!-- provisioned-note -->

## Prerequisites

### All learners

| Tool or access | Needed for | Check |
|---|---|---|
| Node.js 24 and npm 10+ | MonaSupply uses a Node 24 native SQLite dependency | `node --version` and `npm --version` |
| Git and [GitHub CLI](https://cli.github.com/) (`gh`) | Branches, issues, pull requests, CI, rulesets, and agentic workflows | `gh auth status` |
| One Copilot surface | Every exercise | See the options below |

Choose one primary Copilot surface for the course. Keep a terminal in your prepared checkout
regardless of which client you use:

| Surface | Covers | Check |
|---|---|---|
| GitHub Copilot app | Every exercise, including `/orchestrate`, Exercise 3B automations, and dynamic workflows | Check feature access in the app |
| Copilot CLI (`copilot`) | Every exercise except Exercise 3B, which needs the app or its fallback | `copilot --version` |
| [Copilot on the web](https://github.com/copilot) | Exercises 1, 2, 4, and 5, and writing the Exercise 3A workflow; use your checkout to compile and run local checks; 3B needs the app or its fallback | Check cloud agent access on the learner repository and confirm the scenario branch is pushed |

If you want one Copilot client for every hands-on activity, choose the Copilot app and use its
terminal or your own for `git`, `gh`, and application checks.
GitHub CLI (`gh`) and Copilot CLI (`copilot`) are separate tools. The
[coordination by surface guide](../docs/coordination-by-surface.md) explains the difference and
what each Copilot surface supports.

### Exercise 3 preflight

Complete the [Exercise 3 preflight](../docs/automation-preflight.md) before the session. It covers:

| Applies to | Tool or access | Needed for | Without it |
|---|---|---|---|
| All learners | gh-aw extension, `gh aw init`, and GitHub Actions on the learner repository | Exercise 3A | Evaluate the instructor's run or the reference output |
| Feature-specific | Copilot inference for workflows: organization billing or a `COPILOT_GITHUB_TOKEN` secret | Exercise 3A live run | Evaluate the instructor's run or the reference output |
| Feature-specific | Automations in the Copilot app, or cloud automations in a private or internal repository | Exercise 3B | Manual run and instructor demonstration |
| Optional | Dynamic workflows access | Optional Exercise 3 extension | Skip it |

Optional and feature-specific capabilities have documented fallbacks in the guides and track
manifest. They are not required to complete the learning objectives. A fallback is evaluation
practice, not a substitute live run.

## Two repositories

| Repository | What it holds | Where you work |
|---|---|---|
| [vfm2/MonaSupply-test-repo](https://github.com/vfm2/MonaSupply-test-repo) | MonaSupply application at release v1.0.0 | Your own fork or trainer-provisioned copy |
| This training repository | Guides, scenario files, agent overlays, scripts, and shared references | Read-only for participants |

The training scenario is applied to your app checkout. It does not update the source app. The helper
uses `--app <path>`, then `TRAINING_APP_DIR`, then the current directory to find the app.

## Prepare a personal copy

1. Clone the training materials and set `TRAINING_DIR`:

   ```bash
   gh repo clone copilot-co/offering-orchestration-test training
   export TRAINING_DIR="$PWD/training"
   ```

2. Fork MonaSupply and clone your fork. If you already have a copy, use that instead:

   ```bash
   gh repo fork vfm2/MonaSupply-test-repo --clone --remote
   ```

3. Check out the exact app release. From the MonaSupply repository root:

   ```bash
   git fetch upstream --tags
   git switch --detach v1.0.0
   git switch -C main v1.0.0
   ```

   If your fork does not have an `upstream` remote, add it with
   `git remote add upstream https://github.com/vfm2/MonaSupply-test-repo.git`, then fetch tags.
   The `main` branch in your fork is a training branch based on the release tag. The upstream app
   remains unchanged.

4. Install and verify the app:

   ```bash
   npm ci
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```

   The Codespaces dev container installs dependencies on creation. These commands should pass on
   the unmodified release.

5. Choose a track and apply its scenario:

   ```bash
   node "$TRAINING_DIR/scripts/training.mjs" list
   node "$TRAINING_DIR/scripts/training.mjs" setup <track>
   ```

   Select `engineering-reliability` or `feature-delivery`. Confirm `git remote -v` shows your
   learner fork as `origin`, and enable Issues and Actions in that fork. Run setup once from a
   clean working tree. It commits and pushes the overlays and creates labels and issues in
   `origin`. Read the selected track README for its starting state.

## MonaSupply architecture

MonaSupply is a modular monolith with an Express API, SQLite database, React/Vite web app, and
shared TypeScript contracts.

| Area | Path | Responsibility |
|---|---|---|
| Products | `apps/api/src/modules/products/` | Catalog and product snapshots |
| Inventory | `apps/api/src/modules/inventory/` | Stock and adjustment ledger |
| Orders | `apps/api/src/modules/orders/` | Orders and status transitions |
| Web | `apps/web/src/` | Views, forms, and API client |
| Contracts | `packages/contracts/` | Shared request and response types |

Run the app with `npm run dev`. The web UI is at `http://127.0.0.1:5173`; the API listens on
`http://127.0.0.1:3001`.

## You should now have

- [ ] Training materials cloned, with `$TRAINING_DIR` set
- [ ] A MonaSupply fork on a `main` branch based on v1.0.0
- [ ] The app checks passing before scenario setup
- [ ] One track selected and its preconfigured agent system installed

Next: Exercise 1 in the chosen track's README.

## Local-only setup

If you cannot push, open pull requests, or create issues, run
`node "$TRAINING_DIR/scripts/training.mjs" setup <track> --local --app <path>`. This applies file
scenarios without contacting GitHub. Track guides that use issues or CI still need the hosted setup
for those activities.
