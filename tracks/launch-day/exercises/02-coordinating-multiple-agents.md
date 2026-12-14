# Exercise 2: Coordinating multiple agents

> Deck section: **Coordinating multiple agents** (exercise slide: Fleet, Orch)

In Exercise 1 the specialists found seven gaps between the brief and the app. In this exercise you
use `/fleet` to close the three that live in separate modules, in parallel. Then you use
`/orchestrate` for the work that depends on a shared contract. Last, you create a Project in the
GitHub Copilot app that tracks the launch across sessions.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario is already set up and this guide is in
> `training/exercises/`. Use these commands instead of the `$GOAT_EXERCISES` ones:
>
> | In this guide | In a provisioned repo |
> |---|---|
> | `node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up launch-day N` | `bash training/scripts/catch-up.sh N` |
> | `$GOAT_EXERCISES/tracks/launch-day/solutions/exercise-N/<path>` | `git fetch origin solutions && git archive FETCH_HEAD exercise-N/<path> \| tar -x --strip-components=1` |
> 
> Reference files linked below are on the `solutions` branch, under `exercise-N/`.
<!-- provisioned-note -->

## Goal

| Part | Slide text | You will |
|---|---|---|
| 2A Coordinate Your Agents | Use /fleet to delegate tasks and execute independent work in parallel. | Add the X2 catalog entries, the stock allocation, and the eSIM plan at the same time, with tests. |
| 2B Orchestrate a Workflow | Explore /orchestrate to coordinate dependencies, execution, and results. | API contract, then billing for the launch offer, then the storefront launch page, then validation. |
| 2C Create a Project | Give Copilot an ongoing goal in the GitHub Copilot app. | Create a "GOAT X2 launch" Project that tracks the five launch sub-issues. |

## Starting state

- Exercise 1 is on `main`: four agents in `.github/agents/` and the `launch-readiness-checklist`
  skill.
- `npm run check` passes. The launch issues are open.
- Pull the latest `main` before you start.

## 2A: Coordinate Your Agents with /fleet

`/fleet` lets a main agent break one request into subtasks, run the independent ones in parallel
as subagents, and combine the results. Catalog, inventory, and plans live in separate modules, so
the subagents will not edit the same files. The one shared file, `tests/catalog.test.ts`, gets a
single owner in the prompt.

1. Start a session on a new branch named `launch/x2-modules` (Copilot app: new session with a new
   worktree; CLI: `git switch -c launch/x2-modules`, then `copilot`).
2. Paste this prompt:

   ```text
   /fleet Add the GOAT X2 launch to three modules, following docs/launch/x2-launch-brief.md.
   Work on each module in parallel. Each subagent edits only the files named in its task.
   1. Catalog (AC1): add GOAT-X2-128 and GOAT-X2-256 to src/catalog/phones.ts with the brief's
      prices in whole cents, supports5g true, esimCapable true. Add tests/launch-catalog.test.ts.
   2. Inventory (AC2): add both SKUs to the initialStock table in src/inventory/inventory.ts with
      the brief's stock per warehouse. Add tests/launch-inventory.test.ts that checks every
      warehouse, the fullest-first rule, and resetInventory(). Call resetInventory() in beforeEach.
   3. Plan (AC3): add a requiresEsim field to Plan in src/plans/plans.ts (false on existing plans),
      add goat-esim-unlimited with the brief's terms, and enforce requiresEsim in isCompatible.
      Add tests/launch-plans.test.ts. This task alone may update tests/catalog.test.ts, which
      counts the plans.
   Do not change any other file. When all three are done, add tests/launch-checkout.test.ts that
   checks out a GOAT X2 on goat-esim-unlimited with checkout(), then run npm run check and report.
   ```

3. Watch the work split. In the CLI, run `/tasks` to see each subagent, open its live transcript,
   and check its status. In the Copilot app, follow the subagents in the session timeline.
4. When the main agent reports, confirm `npm run check` passes and review the changes. Check the
   numbers against the brief: 99900 and 109900 cents, 300 and 150 units in total, 6500 cents a
   month.
5. Commit, push, open a pull request with the `launch` label, and merge it into `main` once CI is
   green.

Why "this task alone may update `tests/catalog.test.ts`"? Parallel agents that edit the same file
overwrite each other. Name one owner for every shared file before you split the work.

> Tip: the same pattern works from plan mode. Press Shift+Tab to plan, then choose
> **Accept plan and continue in Autopilot + /fleet**.

## 2B: Orchestrate a Workflow with /orchestrate

Before delegating, prepare [one bounded validation handoff](../../../shared/docs/orchestration-decisions.md#exercise-2-one-bounded-handoff-local-or-cloud)
for checking the launch API and billing against the agreed contract below. Keep the existing
local/session path, or use the access-dependent cloud path for that same task once the combined
revision is available. Save the handoff, actual session/revision, findings and your review decision.
A fallback or unverified demo must not be recorded as completed cloud execution.

The launch offer and the storefront page depend on each other. Billing has to know what the
storefront promises, and the storefront needs an endpoint that does not exist yet. These tasks run
in order:

```mermaid
flowchart LR
  C[API contract] --> B[Billing session]
  B --> F[Storefront session]
  F --> V[Validation]
```

`/orchestrate` is a built-in skill in the GitHub Copilot app. It splits the work, creates
coordinated sessions, orders them by their dependencies, and tracks the results.

1. In the Copilot app, start a session in your goat-app copy on `main`.
2. Paste this prompt:

   ```text
   /orchestrate Finish the GOAT X2 launch API, billing, and storefront, following
   docs/launch/x2-launch-brief.md. Coordinate these tasks in this order:
   1. Contract first (AC4): write docs/api/launch-x2.md defining GET /api/launch/x2 (name, phones
      with sku, name, storageGb, priceCents, inStock; plan; offer with planId and
      firstMonthCreditCents) and the new launchCreditCents field on the first invoice.
      All money fields are whole cents.
   2. Billing session (AC5): add src/launch/x2.ts with the launch credit rule, add
      launchCreditCents to src/billing/invoice.ts, and add the GET /api/launch/x2 route to
      src/app.ts. Tests in tests/launch-billing.test.ts and tests/launch-api.test.ts build orders
      with checkout(). Do not edit web/.
   3. Storefront session (AC6), after billing: add web/src/launch.ts and
      web/src/components/X2LaunchPage.tsx with a component test. Use the brief's storefront copy
      word for word, format prices from cents, and read data only from GET /api/launch/x2.
      Mount the page in web/src/components/App.tsx. Do not edit src/.
   4. Validation last: with all changes together, run npm run check, start the app, and confirm
      the launch page matches the contract and the brief. Report any mismatch.
   Each session works on its own branch. Give me one combined status report at the end.
   ```

3. Watch the orchestrator create sessions. Notice:
   - the contract session runs first, and the others wait for it
   - the storefront session starts only after billing reports, and reads the contract, not the
     billing code
   - the orchestrator checks all results before reporting
4. Review each session's changes, the same way you would review a teammate's work. Check the
   invoice for an X2 on GOAT eSIM Unlimited: `launchCreditCents` 6500 and `amountDueCents` equal
   to the device charge.
5. Merge the work into `main` in dependency order (contract, billing, storefront), each pull
   request labeled `launch`, or ask the orchestrator to combine the branches into a single pull
   request for you to review.
6. Run the app (`npm run build && npm start`), open http://localhost:3000, and find the GOAT X2
   launch page.

Discussion: why not use `/fleet` for 2B? `/fleet` is best for independent parts in one session.
`/orchestrate` coordinates separate sessions, manages the order between them, and integrates the
results.

## 2C: Create a Project in the GitHub Copilot app

`/orchestrate` coordinates sessions for one request. A **Project** holds an ongoing goal. You come
back to it over days, it remembers the work so far, and it can start sessions, track pull requests,
and set up recurring tasks toward that goal. Projects are in public preview. See
[Working with projects in the GitHub Copilot app](https://docs.github.com/en/copilot/how-tos/github-copilot-app/working-with-projects).

1. In the Copilot app sidebar, next to **Projects**, click **+**. The **New project** page opens.
2. Under **Which repositories should this Project use?**, search for your goat-app copy
   (`<you>/goat`) and click **Add repositories**.
3. Name the Project **GOAT X2 launch**. Paste this goal and initial task, then send it:

   ```text
   I want to use this project to launch the GOAT X2 and GOAT eSIM Unlimited in <you>/goat.

   First, check the current state without changing any code: read the "Launch GOAT X2" issue and
   its five "X2 launch:" sub-issues, docs/launch/x2-launch-brief.md, and the launch pull requests
   merged today. For each sub-issue, say whether its acceptance criterion is met on main, with
   evidence. Summarize what is done, what is still open, and the next decision a person needs to
   make. Do not push, merge, close issues, or open pull requests.
   ```

4. Open **Overview** in the right-hand panel. Find the session the Project started, and look at the
   groups: **Needs input**, **Open**, **Working** and **Done**. Click the session to read its
   conversation.
5. Ask for a follow-up in the Project conversation:

   ```text
   Which acceptance criteria in the brief are still not met on main? For each one, name the
   sub-issue, the file that needs to change, and whether it blocks the launch. Do not change code.
   ```

   It should find AC7, the launch week purchase limit. Nobody built it yet. You add it in
   Exercise 5.

6. Close the sub-issues that are done (catalog, plan, billing, storefront) from GitHub, and leave
   **X2 launch: inventory allocation** open, because AC7 belongs to it.
7. Optional: open **Library**, click **Add**, then **Add file...**, and add
   `docs/launch/x2-launch-brief.md` so every session in the Project starts from the brief.

You will return to this Project in Exercise 5, when the launch ships under approval.

Discussion: when would you use each one? Use a single session for one task in one repository,
`/orchestrate` for one request with dependent parts, and a Project when the goal lasts longer than
one request and you want one place to check its status.

## You should now have

- [ ] One bounded handoff and reviewed validation result, identifying local/session or actual cloud execution
- [ ] On `main`: the X2 in the catalog and inventory, `goat-esim-unlimited` with `requiresEsim`, and
      `tests/launch-catalog.test.ts`, `launch-inventory.test.ts`, `launch-plans.test.ts`,
      `launch-checkout.test.ts`
- [ ] On `main`: `docs/api/launch-x2.md`, `src/launch/x2.ts`, `launchCreditCents` on the invoice,
      `GET /api/launch/x2`, `tests/launch-billing.test.ts`, `tests/launch-api.test.ts`
- [ ] On `main`: the X2 launch page in `web/src/components/X2LaunchPage.tsx`, with a component test
- [ ] `npm run check` passes on `main`
- [ ] A "GOAT X2 launch" Project in the Copilot app, with your goat-app copy added and a status
      summary in its conversation
- [ ] One gap left on purpose: AC7, the purchase limit

## Catch up

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up launch-day 2
npm run check
git add -A && git commit -m "Catch up to exercise 2" && git push
```

Then mount `<X2LaunchPage />` in `web/src/components/App.tsx`, as described in
[`solutions/exercise-2/README.md`](../solutions/exercise-2/README.md).

Reference files: [`solutions/exercise-2`](../solutions/exercise-2).

Next: [Exercise 3: Automating workflows](03-automating-workflows.md)
