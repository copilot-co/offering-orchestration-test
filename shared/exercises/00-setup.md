# Exercise 0: Setup

Complete setup before class. Use the track and environment your trainer assigned. Both tracks
start from the latest MonaSupply release. Run commands from the MonaSupply repository root
unless noted.

## Start with your trainer's link

Open `training/README.md` in the repository your trainer shared. It includes your track's
exercises, scripts, and references. You do not need a separate training clone or a release checkout.

| Environment | Where to work | Scenario setup |
|---|---|---|
| Codespaces | Confirm you have write access to your assigned repository. Create your own Codespace on `main`. | The trainer applied the full scenario. Do not run setup again. |
| Fork | Fork the shared repository, then clone your fork to your computer. | The files and agents are included. Follow the fork steps below. |
| Docker | Fork and clone the shared repository. Start Docker and open the clone in a Dev Containers-compatible editor or CLI. | Follow the fork steps below inside the container. |

If your trainer asked you to start from the original app instead, check the prerequisites and
follow [Prepare a personal copy](#prepare-a-personal-copy).

## Prerequisites

### All learners

| Tool or access | Needed for | Check |
|---|---|---|
| Node.js 24.15 or later and npm 10+ | MonaSupply uses the built-in `node:sqlite` module | `node --version` and `npm --version` |
| Git and [GitHub CLI](https://cli.github.com/) (`gh`) | Branches, issues, pull requests, CI, rulesets, and agentic workflows | `git --version` and `gh auth status`; use `gh auth login` if needed |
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

## Finish setup in a trainer-provided repository

1. Run `git status -sb` and `git remote -v`. Confirm you are on `main` and `origin` points
   to your assigned Codespaces repository or your own fork, not the shared source repository.
   Then run `gh repo set-default origin`.
2. **Fork and Docker only:** Enable Issues and GitHub Actions in your fork's settings.
   Run the setup command in `training/README.md` once, only if listed, to create the remaining
   scenario issues. Do not reapply the original track files.
3. Run the [app checks](#verify-the-app) on `main`, then complete the
   [Exercise 3 preflight](#exercise-3-preflight). Skip the personal-copy instructions.

## Prepare a personal copy

Use this route only if you are starting without a trainer-provided repository. Keep the training
materials read-only and make all exercise changes in your own MonaSupply fork.

1. Clone the training materials and set `TRAINING_DIR`:

   ```bash
   gh repo clone copilot-co/offering-orchestration-test training
   export TRAINING_DIR="$PWD/training"
   ```

2. From the same parent directory, fork MonaSupply and enter the new clone:

   ```bash
   gh repo fork copilot-co/MonaSupply-test-repo --clone --remote
   cd MonaSupply-test-repo
   git remote -v
   git status -sb
   ```

3. Confirm `origin` is your fork and `upstream` is `copilot-co/MonaSupply-test-repo`. Use a
   clean, dedicated training clone. Pin `main` to the latest MonaSupply release:

   ```bash
   git switch main
   node "$TRAINING_DIR/scripts/training.mjs" pin --app .
   ```

   The command fetches upstream tags, fast-forwards `main` to the release the training uses, and
   confirms `HEAD` matches it. If it reports that `main` has diverged, stop and ask your trainer
   for a prepared repository rather than resetting the branch or force-pushing.

4. Run the [app checks](#verify-the-app) on the unmodified release. Enable Issues and Actions
   in your fork and confirm `git status --short` shows no changes.

5. Choose **one** setup command for your assigned track. Run it once from the app root:

   ```bash
   node "$TRAINING_DIR/scripts/training.mjs" setup engineering-reliability --app .
   ```

   ```bash
   node "$TRAINING_DIR/scripts/training.mjs" setup feature-delivery --app .
   ```

   Setup commits and pushes the scenario files and agents and creates labels and issues in
   `origin`. If you cannot use GitHub, add `--local` to the chosen command **instead** of
   running hosted setup. It creates local commits but skips pushes and issue creation. Use
   the issue files in `$TRAINING_DIR/tracks/<track>/scenario/issues/` and ask your trainer
   for reference evidence for hosted activities.

## Verify the app

Run these checks on `main` even if your dev container installed dependencies at startup.
Each command should succeed before you continue.

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```

## Exercise 3 preflight

After scenario setup, complete the [Exercise 3 preflight](../docs/automation-preflight.md)
before class. Provisioning does not configure workflow inference or grant feature access.

| Activity | Prepare | If unavailable |
|---|---|---|
| 3A live review | Enable Actions, install `gh-aw` v1.4.8, commit and push `gh aw init` changes to `main`, and arrange workflow PR review and merge access. Confirm approved organization billing or a `COPILOT_GITHUB_TOKEN` Actions secret. | Evaluate the instructor's run or the reference output. |
| 3B local automation | Open a local checkout of your learner repository in the Copilot app and confirm **Automations** is available. Cloud automations require a private or internal repository, so they cannot run on the public training repositories. | Run the prompt in an ordinary session and follow the instructor demonstration. |
| Optional extension | Check dynamic workflows access. | Skip the extension. |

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

- [ ] App checks pass and Copilot can load your track's agents from `.github/agents/`.
- [ ] On hosted setups, `gh issue list` shows your track's issues in your learner repository.
- [ ] **Engineering Reliability:** Open `docs/incidents/stock-drift/`. Start `npm run dev` and
      confirm `curl -fsS http://127.0.0.1:3001/api/health` succeeds in a second terminal.
- [ ] **Feature Delivery:** Open `docs/requirements/supplier-purchase-orders.md`.
- [ ] You know which Exercise 3 activities you can run live and which need a fallback.

Start Exercise 1 from `training/README.md` or, for a personal copy, from your track's README
in `$TRAINING_DIR/tracks/`. Do not run scenario setup again.
