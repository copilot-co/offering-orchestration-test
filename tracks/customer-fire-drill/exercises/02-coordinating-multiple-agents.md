# Exercise 2: Coordinating multiple agents

> Deck section: **Coordinating multiple agents** (exercise slide: Fleet, Orch)

In Exercise 1 you found what is driving the ticket spike: `createInvoice()` adds the autopay
discount instead of subtracting it, and no test covers autopay. In this exercise you use `/fleet`
to build three independent helpers in parallel, then use `/orchestrate` to plan the repair, whose
tasks depend on each other. Last, you create a Project in the GitHub Copilot app that keeps track
of the billing incident across sessions.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario is already set up and this guide is in
> `training/exercises/`. Use these commands instead of the `$GOAT_EXERCISES` ones:
>
> | In this guide | In a provisioned repo |
> |---|---|
> | `node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up customer-fire-drill N` | `bash training/scripts/catch-up.sh N` |
> | `$GOAT_EXERCISES/tracks/customer-fire-drill/solutions/exercise-N/<path>` | `git fetch origin solutions && git archive FETCH_HEAD exercise-N/<path> \| tar -x --strip-components=1` |
> 
> Reference files linked below are on the `solutions` branch, under `exercise-N/`.
<!-- provisioned-note -->

## Goal

| Part | Slide text | You will |
|---|---|---|
| 2A Coordinate Your Agents | Use /fleet to delegate tasks and execute independent work in parallel. | Add billing tests, a ticket category filter, and a redaction helper at the same time. |
| 2B Orchestrate a Workflow | Explore /orchestrate to coordinate dependencies, execution, and results. | Reproduce the bug, fix it, compute credits, then validate and draft replies, on one pull request. |
| 2C Create a Project | Give Copilot an ongoing goal in the GitHub Copilot app. | Create a "Billing incident" Project that tracks the incident and the work around it. |

## Starting state

- Exercise 1 is on `main`: four agents in `.github/agents/` and two skills in `.github/skills/`.
- The autopay bug is still on `main` and CI is green. **Do not merge a fix yet.** Exercises 3 and
  4 triage the incident, and the fix ships in Exercise 5 under plan approval.
- Pull the latest `main` before you start.

## 2A: Coordinate Your Agents with /fleet

`/fleet` lets a main agent break one request into subtasks, run the independent ones in parallel
as subagents, and combine the results. These three helpers do not share files, so the subagents
will not conflict.

1. Start a session on a new branch named `support/helpers` (Copilot app: new session with a new
   worktree; CLI: `git switch -c support/helpers`, then `copilot`).
2. Paste this prompt:

   ```text
   /fleet Add three independent pieces to GOAT. Work on each in parallel:
   1. tests/billing.test.ts for src/billing/invoice.ts. Build orders with checkout(), never with
      Order object literals. Cover only behavior that is correct today: the device charge
      including sales tax plus the first month of the plan without autopay, no discount when
      autopay is off, and autopayDiscountCents of 500 when autopay is on. Do not assert the
      autopay plan total; that is a known bug handled separately.
   2. A category filter for the support API: listTickets({ category }) in src/support/tickets.ts
      and GET /api/tickets?category=billing in src/app.ts. Return 400 for an unknown category.
      Document it in docs/api/tickets.md and test it in tests/support.test.ts. Call
      resetTickets() in beforeEach.
   3. src/support/redact.ts with redactText() and redactTicket() that follow the
      redact-customer-data skill, and tests/redact.test.ts. One test reads
      data/support-tickets.json and checks that no email, phone number, card digits, or customer
      name is left after redaction. Do not change data/.
   When all three are done, run npm run check and report the results.
   ```

3. Watch the work split. In the CLI, run `/tasks` to see each subagent, open its live transcript,
   and check its status. In the Copilot app, follow the subagents in the session timeline.
4. When the main agent reports, confirm `npm run check` passes and review the new files.
5. Commit, push, open a pull request, and merge it into `main` once CI is green.

Why "do not assert the autopay plan total"? A test that asserts today's wrong value locks the bug
in. A test that asserts the right value fails, and `main` must stay green until the fix ships. So
the billing tests cover what is correct now, and the reproduce test comes next, on its own branch.

> Tip: the same pattern works from plan mode. Press Shift+Tab to plan, then choose
> **Accept plan and continue in Autopilot + /fleet**.

## 2B: Orchestrate a Workflow with /orchestrate

Before delegating, prepare [one bounded validation handoff](../../../shared/docs/orchestration-decisions.md#exercise-2-one-bounded-handoff-local-or-cloud)
for checking the reproduce-test evidence and credit calculation below, using only approved
training data. Keep the existing local/session path, or use the access-dependent cloud path for
that same task once the combined revision is available. Save the handoff, actual session/revision,
findings and your review decision. A fallback or unverified demo must not be recorded as completed
cloud execution.

The repair has steps that depend on each other. You cannot trust a fix until a test fails without
it, and you cannot compute credits until the fixed invoice is right:

```mermaid
flowchart LR
  R[Reproduce: failing test] --> F[Fix billing]
  F --> C[Compute credits in cents]
  C --> V[Validate and draft replies]
```

`/orchestrate` is a built-in skill in the GitHub Copilot app. It splits the work, creates
coordinated sessions, orders them by their dependencies, and tracks the results.

1. In the Copilot app, start a session in your goat-app copy on `main`.
2. Paste this prompt:

   ```text
   /orchestrate Repair the GOAT autopay overcharge. Coordinate these tasks in order, all on one
   branch named fix/autopay-discount:
   1. Reproduce first: add tests/autopay-discount.test.ts. Build orders with checkout(). Assert
      that goat-plus with autopay has firstMonthPlanCents 4000 and an invoice total of 90292 for a
      GOAT-X1-128. Run it and confirm it fails on the current code. Commit the failing test.
   2. Fix: change only createInvoice() in src/billing/invoice.ts so the discount is subtracted.
      Confirm the reproduce test passes and npm run check is green.
   3. Credits: add src/billing/credits.ts with creditFor(order, chargedCents) and
      totalCreditCents(credits), in whole cents, never negative, rejecting non-integer cents.
      Test it in tests/credits.test.ts. An overcharged goat-plus autopay customer is owed 1000.
   4. Validate last: run npm run check, then draft one reply for each open issue labeled billing
      and support. Use the redact-customer-data skill. Put the drafts in the pull request
      description. Do not post them.
   Open one pull request for review. Do not merge it. Give me one combined status report.
   ```

3. Watch the orchestrator create sessions. Notice:
   - the reproduce session runs first, and its test fails on purpose
   - the fix session waits for it, and the credits session waits for the fix
   - the orchestrator checks the results before it reports
4. Review each session's changes, the same way you would review a teammate's work. Check that the
   first commit has a failing test, and that no reply draft contains personal data.
5. **Leave the pull request open.** Note its number. It changes what customers pay, so it ships in
   Exercise 5, after you design the system and a person approves the plan.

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
   I want to use this project to resolve the autopay billing incident in <you>/goat: fix the
   overcharge, credit every affected customer, and answer every customer issue.

   First, check the current state without changing any code: how many open issues are labeled
   billing and support, the state of the fix/autopay-discount pull request and its CI, and which
   work from today (the billing tests, the ticket filter, the redaction helper) is already on
   main. Summarize what is known, what is still open, and the next decision a person needs to
   make. Never include customer names, emails, phone numbers, or card digits. Do not push, merge,
   comment, or close issues.
   ```

4. Open **Overview** in the right-hand panel. Find the session the Project started, and look at the
   groups: **Needs input**, **Open**, **Working** and **Done**. Click the session to read its
   conversation.
5. Ask for a follow-up in the Project conversation:

   ```text
   Using data/support-tickets.json, list the customer IDs and order IDs affected by the autopay
   overcharge and the credit each is owed in cents. Use the redact-customer-data skill and do not
   change code or data.
   ```

6. Optional: open **Library**, click **Add**, then **Add file...**, and add `scenario/README.md`
   from the exercises repository only if your facilitator says so. It contains the answer.

You will return to this Project in Exercise 5, when the fix ships under plan approval.

Discussion: when would you use each one? Use a single session for one task in one repository,
`/orchestrate` for one request with dependent parts, and a Project when the goal lasts longer than
one request and you want one place to check its status.

## You should now have

- [ ] One bounded handoff and reviewed validation result, identifying local/session or actual cloud execution
- [ ] `tests/billing.test.ts`, `tests/support.test.ts`, `tests/redact.test.ts`,
      `src/support/redact.ts`, the category filter, and `docs/api/tickets.md` on `main`
- [ ] `npm run check` passes on `main` with about 23 tests
- [ ] An open pull request from `fix/autopay-discount` with the reproduce test, the fix, the
      credits, and draft replies. Not merged.
- [ ] A "Billing incident" Project in the Copilot app, with your goat-app copy added and a status
      summary in its conversation
- [ ] The bug still on `main`. If you add `tests/autopay-discount.test.ts` to `main` now, it fails.
      That is the test that proves the fix in Exercise 5.

## Catch up

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up customer-fire-drill 2
npm run check
git add -A && git commit -m "Catch up to exercise 2" && git push
```

Catch-up adds the 2A work only. The 2B pull request is yours to open. If you skip it, Exercise 5
applies the reference fix instead.

Reference files: [`solutions/exercise-2`](../solutions/exercise-2).

Next: [Exercise 3: Automating workflows](03-automating-workflows.md)
