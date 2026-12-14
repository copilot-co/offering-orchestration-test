# Exercise 5: Design and run your agent system

> Deck section: **Designing your agent system** (slide: "Design the smallest system that can succeed")

This is the wrap-up. You write down the system you built, then use it end to end: ship the fix and
the credits under approval, answer and close the customer issues, and watch the digest show the
tickets falling.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario is already set up and this guide is in
> `training/exercises/`. Use these commands instead of the `$GOAT_EXERCISES` ones:
>
> | In this guide | In a provisioned repo |
> |---|---|
> | `node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up customer-fire-drill N` | `bash training/scripts/catch-up.sh N` |
> | `$GOAT_EXERCISES/shared/docs/<file>` | `training/docs/<file>` |
> | `$GOAT_EXERCISES/tracks/customer-fire-drill/solutions/exercise-N/<path>` | `git fetch origin solutions && git archive FETCH_HEAD exercise-N/<path> \| tar -x --strip-components=1` |
> | `node "$GOAT_EXERCISES/scripts/goat.mjs" fix customer-fire-drill` | `git fetch origin solutions && git archive FETCH_HEAD fix \| tar -x --strip-components=1` |
> 
> Reference files linked below are on the `solutions` branch, under `exercise-N/`.
<!-- provisioned-note -->

## Goal

- Write the operating decisions for the GOAT agent system: outcome and inputs, roles and
  handoffs, controls and owner.
- Run the full loop on the billing incident: detect, triage, fix and credit under plan approval,
  reply, and confirm the numbers go down.

## Starting state

- Exercises 1 to 4 are on `main`.
- The autopay bug is on `main`. The `fix/autopay-discount` pull request from Exercise 2B is open.
- The tracking issue ("Billing incident: autopay overcharge") and the digest issue
  ("Billing incident: hourly ticket digest") from Exercise 3 are open.

## Step 1: Write the design

1. Open `docs/AGENT-SYSTEM.md` started in Exercise 3. If you have not created it, copy the template
   below. Do not overwrite your decisions or run evidence.

   ```bash
   mkdir -p docs
   test -f docs/AGENT-SYSTEM.md || cp "$GOAT_EXERCISES/shared/docs/AGENT-SYSTEM.md" docs/
   ```

2. Fill it in for what you built. You can ask Copilot to draft it, then edit it yourself:

   ```text
   Fill in docs/AGENT-SYSTEM.md for this repository. Read .github/agents, .github/skills,
   .github/workflows/issue-triage.md, .github/extensions/incident-triage/extension.mjs,
   automations/, and docs/agent-access-audit.md. For each role, name the agent, workflow, or
   person, its scope, who it hands off to, and its definition of done. Include who fixes the bug,
   who computes credits, and who replies to customers. Explain why each part uses one agent or
   several. Preserve my existing decisions and evidence. Leave the Owner row and acceptance for me.
   ```

3. Fill in the owner yourself. The owner is a person, not an agent.
4. Check your design against the pitfalls slide:
   - **Too many agents**: do any parallel agents edit the same files?
   - **Vague handoffs**: does every role have a goal, inputs, and a definition of done?
   - **Unlimited automation**: does anything write without a limit or a checkpoint? Does anything
     reach customers without a person?

Compare with [`solutions/exercise-5/docs/AGENT-SYSTEM.md`](../solutions/exercise-5/docs/AGENT-SYSTEM.md).

Use the [common outcomes and evidence guide](../../../shared/docs/orchestration-decisions.md)
to finish the operating contract and learner evidence table, even when starting from a reference
design. Keep execution choice separate from Agentic Workflow deployment; compare repo-local
with one justified alternative without building it. Link your baseline, handoffs, workflow and
Automation runs, staged-output/denial evidence, and actual human review decisions.
After the loop below, add the final commit, checks and reviewed change. Record missing evidence
as not demonstrated, and leave owner/SME acceptance pending unless actually received.
This lab demonstrates learning in a training scenario, not production readiness or business impact.
Customer records and credits here are simulated; closing lab issues does not prove that a real
customer received a credit or that a production incident was resolved.

## Step 2: Run the loop on the billing incident

```mermaid
flowchart LR
  A[Tickets spike] --> B[Issue Triage labels, digest counts]
  B --> C[incident-triage: draft, approve, post]
  C --> D[Fix and credits in plan mode]
  D --> E[Replies, issues closed]
  E --> F[Digest shows tickets falling]
```

1. **Detect.** Open the digest issue and read the latest "Hourly ticket digest" comment. Billing is
   the largest open group. Check that every customer issue has labels from Issue Triage.
2. **Triage.** Run the dynamic workflow with your tracking issue number and approve the post:

   ```text
   Run the incident-triage workflow with { "issue": 7, "publish": true }.
   ```

   Read the draft at the checkpoint. Check it has no personal data, then resume the run.
3. **Fix under plan approval.** Check out the 2B branch, bring it up to date, and start Copilot in
   plan mode:

   ```bash
   gh pr checkout <your 2B pull request number>
   git merge main
   copilot --plan
   ```

   ```text
   Ship the autopay overcharge fix on this branch, using the incident-triage report on the
   tracking issue. First show that tests/autopay-discount.test.ts fails without the fix. Then make
   sure createInvoice() subtracts the discount, src/billing/credits.ts computes credits in whole
   cents, and npm run check passes. Do not change data/ or the existing billing tests.
   ```

   Approve the plan only if it:
   - subtracts `AUTOPAY_DISCOUNT_CENTS` in `createInvoice()` in `src/billing/invoice.ts`
   - keeps `tests/autopay-discount.test.ts` and shows it failing before the fix
   - builds orders with `checkout()` in every new test
   - keeps all money in whole cents, with no floating point dollars
   - does not change `data/`, the storefront label, or the Exercise 2 billing tests

   If it misses any of these, reject the plan and say what is missing.

   No 2B pull request? Create the branch from `main` and apply the reference fix instead:

   ```bash
   git switch -c fix/autopay-discount main
   node "$GOAT_EXERCISES/scripts/goat.mjs" fix customer-fire-drill
   ```

4. **Verify and ship.** Confirm `npm run check` passes locally, then commit and push. Watch CI turn
   green on the pull request. Review and merge it as the owner named in your design.
5. **Credit the customers.** Start a session with the triager. It can read, but not change files:

   ```text
   /agent ticket-triager
   List every customer affected by the autopay overcharge in data/support-tickets.json, with
   customer ID, order ID, plan, and the credit owed in cents: the plan charge they paid minus the
   correct plan charge, the same rule as creditFor() in src/billing/credits.ts. Give the total in
   cents. Use redact-customer-data. Do not change any file.
   ```

   Check the numbers: 15 customers, 1000 cents each, 15000 cents in total. Post the list on the
   tracking issue yourself. Customer IDs and order IDs are internal, so they are fine to share
   with the team. Nothing else personal is.
6. **Answer and close the issues.** Use the reply drafts from the 2B pull request description, or
   ask for new ones:

   ```text
   Draft one reply for each open issue labeled billing and support. Say that the autopay discount
   was added instead of taken off, that it is fixed, and that a credit of $10.00 is on its way.
   Use redact-customer-data. Do not post anything.
   ```

   Read each draft, then post it and close the issue yourself:

   ```bash
   gh issue comment <number> --body-file reply.md
   gh issue close <number> --reason completed
   ```

   Answer the order and network issues the same way, with their own replies. Leave the tracking
   and digest issues open for now.
7. **Confirm the trend.** Run the digest Automation by hand (**Run now**). The new "Hourly ticket
   digest" comment shows open billing issues going down to zero and the trend as "went down".
   Then close the tracking issue.
8. **Close the loop in your Project.** In the "Billing incident" Project from Exercise 2C, ask:

   ```text
   The autopay fix is merged and the customer issues are closed. Confirm CI is green on main,
   that no open issues are labeled billing and support, and that the latest digest shows billing
   issues falling. List what changed to get there and mark the goal as done. Note anything a
   person should follow up on, such as the credits.
   ```

   Check that **Overview** shows the work under **Done**.

## You should now have

- [ ] `docs/AGENT-SYSTEM.md` filled in, with a named owner
- [ ] Evidence table completed with actual runs and reviews, limitations, and separate execution/deployment decisions
- [ ] The fix, `tests/autopay-discount.test.ts`, and `src/billing/credits.ts` on `main`, shipped
      under an approved plan, with a green CI run
- [ ] An `incident-triage` report and a credit list on the tracking issue
- [ ] Every customer issue answered with a redacted reply and closed
- [ ] A digest comment that shows billing issues falling
- [ ] A working agent system around the GOAT app:

| Exercise | What it added |
|---|---|
| 1 | A specialist agent team and the `incident-brief` and `redact-customer-data` skills |
| 2 | Billing tests, a ticket filter, and redaction from `/fleet`; the fix plan from `/orchestrate`; a Project |
| 3 | Issue Triage, `incident-triage`, and an hourly ticket digest |
| 4 | Least-privilege agents, read-only customer data, a labels-only workflow, and approval checkpoints |
| 5 | A written design, and the full loop run on the simulated billing incident |

## Catch up

Inside your goat-app copy, on `main`:

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up customer-fire-drill 5
git add -A && git commit -m "Catch up to exercise 5" && git push
```

Then apply the reference fix on `main`:

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" fix customer-fire-drill
npm run check
git add -A && git commit -m "Fix autopay discount and add customer credits" && git push
```

Back to the [track overview](../README.md) or the [course overview](../../../README.md).
