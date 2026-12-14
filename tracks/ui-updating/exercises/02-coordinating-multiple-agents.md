# Exercise 2: Coordinating multiple agents

> Deck section: **Coordinating multiple agents** (exercise slide: Fleet, Orch)

In Exercise 1 your agents listed how far the storefront is from the board: hard-coded colors, one
card per storage size, no storage selector, and a checkout without email, tax or an order summary.
In this exercise you use `/fleet` to build the independent foundations in parallel, then use
`/orchestrate` to rebuild the product page and checkout, which depend on each other. Last, you
create a Project in the GitHub Copilot app that keeps track of the redesign across sessions.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario is already set up and this guide is in
> `training/exercises/`. Use these commands instead of the `$GOAT_EXERCISES` ones:
>
> | In this guide | In a provisioned repo |
> |---|---|
> | `node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up ui-updating N` | `bash training/scripts/catch-up.sh N` |
> | `$GOAT_EXERCISES/tracks/ui-updating/solutions/exercise-N/<path>` | `git fetch origin solutions && git archive FETCH_HEAD exercise-N/<path> \| tar -x --strip-components=1` |
> 
> Reference files linked below are on the `solutions` branch, under `exercise-N/`.
<!-- provisioned-note -->

## Goal

| Part | Slide text | You will |
|---|---|---|
| 2A Coordinate Your Agents | Use /fleet to delegate tasks and execute independent work in parallel. | Build the design tokens, ProductCard, StorageSelector and the Playwright setup at the same time. |
| 2B Orchestrate a Workflow | Explore /orchestrate to coordinate dependencies, execution, and results. | Rebuild the product page, then checkout, then review and test them, in order. |
| 2C Create a Project | Give Copilot an ongoing goal in the GitHub Copilot app. | Create a "Storefront redesign" Project that tracks the redesign and its pull requests. |

## Starting state

- Exercise 1 is on `main`: three agents in `.github/agents/` and two skills in `.github/skills/`.
- You have the list of differences from Exercise 1. Keep it open.
- Pull the latest `main` before you start. `npm run check` passes.

## Add two more agents

The redesign needs two more specialists: one who reviews the result the way a designer would, and
one who proves it with tests.

| File | Role |
|---|---|
| `.github/agents/ui-ux-reviewer.agent.md` | Reviews visual consistency with the board, responsiveness and usability. Reports, does not edit. |
| `.github/agents/frontend-test-engineer.agent.md` | Writes component and interaction tests, and Playwright browser and visual regression tests |

1. Start a session on `main` and paste this prompt:

   ```text
   Create two custom agents for the GOAT storefront in .github/agents/, in the same format as the
   three agents already there.
   1. ui-ux-reviewer.agent.md: reviews web/ changes against design/goat-redesign-board.png and
      design/README.md for visual consistency (tokens only, no raw hex), responsiveness at 375,
      768 and 1280 px, and usability (one primary action, clear labels and errors, recoverable
      loading and error states). Uses the design-image-to-code and web-design-guidelines
      skills. Does not edit files. Returns a table: severity, where, what differs from the board, suggested fix.
   2. frontend-test-engineer.agent.md: writes Vitest and Testing Library tests in
      web/src/**/*.test.tsx and Playwright specs in e2e/*.spec.ts. Queries by role and label,
      never adds React tests to tests/. Covers every state on the board, uses keyboard
      interaction, uses integer cents with one quantity 2 case. Never changes components to make
      a test pass. Never runs --update-snapshots without a person approving it.
   Use tools ["read", "search", "execute", "web"] for the reviewer and
   ["read", "search", "execute", "edit"] for the test engineer. Exercise 4 narrows them.
   ```

2. Run `/agent` and check that all five agents are listed. Commit the two files to `main`.

## 2A: Coordinate Your Agents with /fleet

`/fleet` lets a main agent break one request into subtasks, run the independent ones in parallel
as subagents, and combine the results. These four foundations touch different files, so the
subagents will not conflict.

1. Start a session on a new branch named `ui/foundations` (Copilot app: new session with a new
   worktree; CLI: `git switch -c ui/foundations`, then `copilot`).
2. Paste this prompt:

   ```text
   /fleet Build the foundations of the GOAT storefront redesign from design/goat-redesign-board.png
   and design/README.md. Work on these four tasks in parallel, each with the agent named:
   1. frontend-developer: design tokens. Create web/src/styles/tokens.css with every token from
      design/README.md as a CSS custom property (colors, type, spacing space-1 to space-7, radii,
      shadow, focus ring). Import it at the top of web/src/styles.css and replace every raw hex
      value in styles.css with a token.
   2. frontend-developer: ProductCard. Add web/src/components/ProductCard.tsx for one phone
      model with all its storage sizes: name as h3, "From $X" when there are several sizes, sizes
      and features, an "Out of stock" badge when no size is in stock, and a View button whose
      accessible name includes the phone name. Group SKUs by name in web/src/products.ts. Add
      ProductCard.test.tsx.
   3. frontend-developer: StorageSelector. Add web/src/components/StorageSelector.tsx: a
      fieldset with the legend "Storage" and one native radio per size ("128 GB"), so arrow keys
      move the selection; sizes with no stock are disabled. Add StorageSelector.test.tsx with an
      arrow key case.
   4. frontend-test-engineer: Playwright. Update playwright.config.ts to run three projects,
      mobile 375x812, tablet 768x1024 and desktop 1280x900, keep the npm start web server, and
      store screenshots under e2e/__screenshots__. Do not change e2e/storefront.spec.ts yet.
   Do not wire the new components into App.tsx yet; 2B does that. When all four are done, run
   npm run check and report the results.
   ```

3. Watch the work split. In the CLI, run `/tasks` to see each subagent, open its live transcript,
   and check its status. In the Copilot app, follow the subagents in the session timeline.
4. When the main agent reports, confirm `npm run check` passes. Open `web/src/styles.css` and check
   it has no raw hex values left.
5. Commit, push, open a pull request, and merge it into `main` once CI is green.

Why native radios in a fieldset? The board asks for arrow key navigation and one tab stop. Native
radios with the same `name` do that already, and screen readers announce the legend. A custom
`role="radiogroup"` needs the keyboard handling written by hand.

> Tip: the same pattern works from plan mode. Press Shift+Tab to plan, then choose
> **Accept plan and continue in Autopilot + /fleet**.

## 2B: Orchestrate a Workflow with /orchestrate

Before delegating, prepare [one bounded validation handoff](../../../shared/docs/orchestration-decisions.md#exercise-2-one-bounded-handoff-local-or-cloud)
for one of the accessibility or UI/UX reviews below. Keep the existing local/session path, or use
the access-dependent cloud path for that same review once its required revision and design inputs
are available. Save the handoff, actual session/revision, findings and your review decision.
A fallback or unverified demo must not be recorded as completed cloud execution.

The pages depend on each other and on the foundations. Checkout needs the cart that the product
page creates, and the reviews and tests need both pages finished:

```mermaid
flowchart LR
  T[Tokens and components on main] --> P[Product page session]
  P --> C[Checkout session]
  C --> A[Accessibility review]
  C --> U[UI/UX review]
  A --> X[Tests session]
  U --> X
```

`/orchestrate` is a built-in skill in the GitHub Copilot app. It splits the work, creates
coordinated sessions, orders them by their dependencies, and tracks the results.

1. In the Copilot app, start a session in your goat-app copy on `main`.
2. Paste this prompt:

   ```text
   /orchestrate Rebuild the GOAT storefront to match design/goat-redesign-board.png, using the
   tokens, ProductCard and StorageSelector already on main. Coordinate these tasks and respect
   their dependencies:
   1. Product page (frontend-developer): add web/src/components/ProductPage.tsx with the phone
      image (role img with a label), a "5G + eSIM" badge, name as h2, price, StorageSelector, a
      Plan select listing only plans the phone supports ("GOAT Plus, $45.00 / month"), one Add to
      cart button that is a sticky bar on mobile, and the stock line "In stock: N units.". Header
      gets the wordmark and a nav with Phones and Cart. PhoneList shows ProductCards. Delete the
      old PhoneCard and its test. App.tsx shows the product page, then the phone list.
   2. After the product page: checkout (frontend-developer). CheckoutForm shows "Step 2 of 3",
      Customer ID, Email with the error "Enter an email like name@example.com" linked by
      aria-describedby and aria-invalid, a Use autopay checkbox, and Place order. Add an
      OrderSummary aside with the line item, Subtotal, Tax (8%), Total today and the monthly plan,
      computed in integer cents in web/src/pricing.ts. Send the entered customer ID to the API.
      Email and autopay are not part of the order API: keep them in the UI only and say so.
   3. After checkout, in parallel: accessibility-reviewer and ui-ux-reviewer review both pages.
      They report findings and do not edit. The developer fixes blockers.
   4. Tests last (frontend-test-engineer): update the component tests, including App.test.tsx and
      CheckoutForm.test.tsx; replace e2e/storefront.spec.ts with the new flow; add
      e2e/a11y.spec.ts (arrow keys, focus ring, 44px targets, landmarks) and e2e/visual.spec.ts
      (toHaveScreenshot of the product page and checkout, stock counts masked, skipped while
      no approved baseline exists). Do not create or commit screenshots.
   Each session works on its own branch. Give me one combined status report at the end, with
   npm run check and npm run test:e2e results.
   ```

3. Watch the orchestrator create sessions. Notice:
   - the product page runs first, and checkout waits for it
   - the two reviewers run at the same time and only report
   - tests wait for the reviews, so they test the fixed pages
4. Review each session's changes, the same way you would review a teammate's work. Check the order
   summary: one GOAT X1 128 GB is $799.00, tax $63.92, total $862.92. Then pick the 256 GB size
   and confirm the numbers change (tax $71.92, total $970.92) instead of staying at the board's.
5. Merge the work into `main` in dependency order, or ask the orchestrator to combine the
   branches into a single pull request for you to review.
6. Run the app (`npm run build && npm start`), open http://localhost:3000, and compare it with the
   board at full width and at 375 px (browser developer tools, device toolbar).
7. Run `npm run test:e2e`. The visual tests are skipped with "No approved baseline yet". That is
   expected: a baseline is a design decision, so it is created only after a person approves the
   screenshots. Exercise 4 adds that approval step, and Exercise 5 creates the Linux baselines
   that CI compares against.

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
3. Paste this goal and initial task, then send it:

   ```text
   I want to use this project to ship the storefront redesign in <you>/goat, matching
   design/goat-redesign-board.png.

   First, check the current state without changing any code: which parts of the board are on
   main (tokens, ProductCard, StorageSelector, product page, checkout, tests), which pull
   requests are open, and what the reviewers reported. Summarize what is done, what is still
   open, and the next decision a person needs to make. Do not push, merge, or open pull requests.
   ```

4. Open **Overview** in the right-hand panel. Find the session the Project started, and look at the
   groups: **Needs input**, **Open**, **Working** and **Done**. Click the session to read its
   conversation.
5. Ask for a follow-up in the Project conversation:

   ```text
   Compare the storefront on main with each state on the board (default, hover, focus, disabled,
   out of stock, loading, error, email error). List the states that are missing or differ, with
   file and line. Do not change code.
   ```

6. Optional: open **Library**, click **Add**, then **Add file...**, and add
   `design/goat-redesign-board.png` so the Project keeps the board next to its conversation.

You will return to this Project in Exercise 5, when the redesign ships under plan approval.

Discussion: when would you use each one? Use a single session for one task in one repository,
`/orchestrate` for one request with dependent parts, and a Project when the goal lasts longer than
one request and you want one place to check its status.

## You should now have

- [ ] One bounded handoff and reviewed validation result, identifying local/session or actual cloud execution
- [ ] Five agents in `.github/agents/` on `main`
- [ ] `web/src/styles/tokens.css`, and `web/src/styles.css` with no raw hex values
- [ ] `ProductCard`, `StorageSelector`, `ProductPage`, `OrderSummary` and the new `CheckoutForm` in
      `web/src/components/`, with tests next to them
- [ ] `playwright.config.ts` with mobile, tablet and desktop projects, and `e2e/storefront.spec.ts`,
      `e2e/a11y.spec.ts` and `e2e/visual.spec.ts`
- [ ] `npm run check` passes on `main` with about 30 tests
- [ ] A "Storefront redesign" Project in the Copilot app, with your goat-app copy added and a status
      summary in its conversation
- [ ] No screenshot baselines committed yet

## Catch up

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up ui-updating 2
npm run check
git add -A && git commit -m "Catch up to exercise 2" && git push
```

Reference files: [`solutions/exercise-2`](../solutions/exercise-2).

Next: [Exercise 3: Automating workflows](03-automating-workflows.md)
