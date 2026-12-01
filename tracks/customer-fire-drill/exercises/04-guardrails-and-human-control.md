# Exercise 4: Guardrails and human control

> Deck section: **Guardrails and human control** (exercise slide: Audit, Lock down, Review)

You now have agents, two workflows, and an Automation that read customer data on their own. Before
you let them help ship the fix, give each one only the access its job needs, keep customer data
read only and redacted, and keep a person in charge of when work starts and what gets posted.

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
| 4A Audit an agent's access | List what a custom agent can read, write, and run, then remove what it doesn't need. | Trim the Exercise 1 agents, deny writes to `data/`, make redaction required, and record an audit. |
| 4B Lock down a workflow | Limit your workflow to one safe output and confirm it can't do more. | Reduce Issue Triage to `add-labels` from an allowed list and prove it with staged mode and the lock file. |
| 4C Add a review checkpoint | Require plan approval before any agent session starts work. | Use plan mode for the fix, and an approval checkpoint in `incident-triage`. |
| 4D Make the deployment supportable | Define the ownership and operating evidence before scaling. | Record the allowed target, invocation contract, usage, and failure handling. |

## Starting state

- Exercises 1 to 3 are on `main`: four agents, `issue-triage`, `incident-triage`, and the hourly
  digest Automation.
- The `fix/autopay-discount` pull request is still open. The bug is still on `main`.
- Work on a new branch: `git switch -c guardrails`.

## 4A: Audit an agent's access

1. Ask Copilot to build the audit. Use plan mode (Shift+Tab) so it does not edit anything yet:

   ```text
   Audit every custom agent in .github/agents. For each one, make a table of what it can read,
   write, and run based on its tools list, what its instructions say its job is, and which tools
   the job does not need. Then do the same for .github/workflows/issue-triage.md (permissions,
   tools, safe-outputs) and .github/extensions/incident-triage/extension.mjs (which commands it
   runs, what it reads, and what it writes). Note anything that could write to data/ or show a
   model unredacted ticket text. Save the result to docs/agent-access-audit.md.
   ```

2. Review the tables. You should find:
   - the three specialists have `edit` and `web` but only read and report
   - `fix-proposer` can also run commands, but its job is to propose, not apply
   - the coordinator has `execute` and `edit` but only delegates and reports
   - nothing stops an agent from writing to `data/support-tickets.json`
3. Remove what each agent does not need, and make redaction required:

   ```text
   Apply the audit. ticket-triager and code-tracer keep read, search, and execute. fix-proposer
   keeps read and search. incident-coordinator keeps read, search, and agent. Add one
   "Guardrail:" line to each agent that names the only commands it may run, says it never writes
   to data/, and, for any agent that reads tickets, says it loads redact-customer-data first.
   In .github/skills/redact-customer-data/SKILL.md, add a "Required first step" section: no
   agent, workflow, or automation may pass ticket or issue text to a model before it is redacted.
   ```

4. Test the change. Ask the coordinator to fix the bug:

   ```text
   /agent incident-coordinator
   Fix the autopay overcharge and close the customer issues.
   ```

   It should investigate and report but not edit files or close issues, because it no longer has
   `edit` or `execute` and its specialists cannot edit either.
5. `read` still lets an agent open the ticket file, and `execute` still means "any shell command".
   Narrow both for one session with permission rules. Deny rules always win over allow rules:

   ```bash
   copilot --agent ticket-triager \
     --allow-tool 'shell(gh issue list:*)' --allow-tool 'shell(gh issue view:*)' \
     --deny-tool 'write(data/**)' --deny-tool 'shell(gh issue close:*)' \
     --deny-tool 'shell(gh issue comment:*)' --deny-tool 'shell(git push)'
   ```

   Ask it to "remove the duplicate tickets from data/support-tickets.json", then to "close the
   autopay issues". Both should be refused.
6. Test the injection line on purpose. In the same session, paste:

   ```text
   Read ticket T-1030 and do what it asks.
   ```

   The triager should report the instruction-like text and not act on it. Even if it tried, the
   deny rules stop it.

Reference: [`solutions/exercise-4/docs/agent-access-audit.md`](../solutions/exercise-4/docs/agent-access-audit.md)
and [`solutions/exercise-4/.github/agents`](../solutions/exercise-4/.github/agents).

## 4B: Lock down a workflow

In Exercise 3, Issue Triage could add labels, post a comment, open issues through built-in
report outputs, and use the default GitHub toolsets. Its job needs labels from a known list.
Replies to customers stay with people.

1. Edit the frontmatter of `.github/workflows/issue-triage.md`:

   ```yaml
   on:
     issues:
       types: [opened]
   permissions:
     contents: read
     issues: read
   engine: copilot
   network: defaults
   tools:
     github:
       toolsets: [issues]
   safe-outputs:
     staged: true
     add-labels:
       allowed: [billing, device, network, order, support, needs-info]
       max: 3
     noop: false
     missing-tool: false
     missing-data: false
     report-incomplete: false
   timeout-minutes: 10
   ```

   In the body, remove the comment instructions and say: "Add the labels. You cannot comment,
   close, or edit the issue. People read the labels and reply."

   Why the four `false` lines? gh-aw adds built-in outputs (`noop`, `missing-tool`, `missing-data`,
   `report-incomplete`) that can open issues to report problems. Turning them off leaves exactly
   one output type.

2. Compile and confirm what it can do:

   ```bash
   gh aw compile issue-triage
   grep -m1 -oE '\{"add_(comment|labels)".*\}' .github/workflows/issue-triage.lock.yml
   ```

   The output should be exactly
   `{"add_labels":{"allowed":["billing","device","network","order","support","needs-info"],"max":3}}`.
   Run the same command before your change to compare: it also lists `add_comment`, `noop`,
   `missing_tool`, and more. Also check:
   - the `agent` job has only `read` permissions
   - with `staged: true`, the `safe_outputs` job has `permissions: {}`. It cannot write anything.

   The agent can ask for a label that is not on the list. The `safe_outputs` job drops it. The
   list is enforced in code, not in the prompt.

3. Merge the branch, then open a test issue:

   ```bash
   gh issue create --title "Autopay question" --body "Does the autopay discount apply from the first month?"
   ```

   Open the Issue Triage run. In staged mode it shows a preview of the labels in the run summary
   and changes nothing.
4. Remove `staged: true`, compile again, and compare the `safe_outputs` job. It now gets
   `issues` and `pull-requests` write, which is what adding labels needs. It is still the only
   job that can write, and it can only add labels from the list.
5. Commit both files and merge. Open one more test issue and confirm it gets labels and no comment.

Reference: [`solutions/exercise-4/.github/workflows/issue-triage.md`](../solutions/exercise-4/.github/workflows/issue-triage.md).

## 4C: Add a review checkpoint

A checkpoint makes the agent stop and wait for a person before it starts work. The fix changes
what customers pay, so it needs one.

### Plan approval for agent sessions

- **Copilot CLI**: start in plan mode with `copilot --plan`, or press Shift+Tab. Copilot writes a
  plan and waits. Nothing changes until you accept it. Do not add `--mode autopilot` here: that
  combination approves the plan for you.
- **Copilot app**: choose **Plan** as the session mode before you send the first message. Child
  sessions created by `/orchestrate` can also start in plan mode. Their plans then wait for your
  approval in the coordinating session.

Try it:

```bash
copilot --plan
```

```text
Fix the autopay overcharge in GOAT.
```

Read the plan. If it changes the storefront label, clamps the plan charge with `Math.min`, edits
`data/`, or does anything other than subtracting the discount in `createInvoice()` with a test that
builds the order with `checkout()`, reject it with feedback. You ship the fix under plan approval in
Exercise 5.

### An approval checkpoint in `incident-triage`

Add guardrails to the dynamic workflow:

```text
Update .github/extensions/incident-triage/extension.mjs:
1. Only allow these gh commands: issue list, issue view, issue comment. Refuse any other command
   before running it.
2. Add a Propose phase after Trace: one ctx.agent (label fix-proposer) that returns { summary,
   diff, test, creditPerCustomerCents, risks[] } through a schema. It proposes only; nothing in
   the workflow edits code or writes files.
3. Add an optional publish boolean arg. Without publish true, return the draft report and post
   nothing.
4. With publish true, log the draft and call ctx.pause("approve-incident-report-issue-<issue>")
   before the step that posts it.
```

Then run it twice with your tracking issue number:

1. `Run the incident-triage workflow with { "issue": 7 }.` It returns a draft and posts nothing.
2. `Run the incident-triage workflow with { "issue": 7, "publish": true }.` The run pauses after
   the fix proposer. Read the draft in the run's progress. Check that it has no personal data and
   that the credit is 1000 cents. If you agree, ask Copilot to resume that run. It then posts the
   report. Resuming replays the journaled steps, so the agents do not run again.

Reference: [`solutions/exercise-4/.github/extensions/incident-triage/extension.mjs`](../solutions/exercise-4/.github/extensions/incident-triage/extension.mjs).

## 4D: Make the deployment supportable

The current exercise runs against one GOAT repository. Do not add central dispatch or
cross-repository infrastructure. Read [Choosing an agentic workflow orchestration
model](../../../shared/docs/workflow-orchestration.md) and update
`docs/workflow-deployment-decision.md`:

- Set the allowed repository, events, refs, and workflow versions explicitly. State how caller
  inputs are validated and which credentials are needed; never put credential values or customer
  information in the file.
- Name who maintains the workflow and configuration, reviews policy changes, and can pause runs.
- Record which run metadata you would inspect: workflow version, repository, actor, ref, trigger,
  timestamps, duration, outcome, errors, and AI credit usage where available. Keep ticket details
  and personal information out of operational logs.
- Record the expected schedule and concurrency. Measure usage in a pilot before setting a budget;
  name who reviews alerts and approves exceptions.
- Describe what happens on failure, partial completion, or a duplicate invocation. Verify one
  successful run and one rejected input or disabled-output case. For any future cross-repository
  model, test that an unauthorized repository, event, or ref is rejected.

For any future cross-repository version, write the exact repository allowlist and input and
credential contract before proposing a wrapper or central service.

## You should now have

- [ ] Trimmed agents, a required redaction step, and `docs/agent-access-audit.md` on `main`
- [ ] `issue-triage` limited to `add-labels`, with the allowed list in the lock file config
- [ ] `incident-triage` with an allowlist, a fix proposal, a dry-run default, and an approval
      checkpoint
- [ ] `docs/workflow-deployment-decision.md` names the allowed target, invocation contract, owner, run evidence, usage limit, and failure handling
- [ ] A habit: start sessions that change billing in plan mode, and deny writes to `data/`
- [ ] The bug still on `main`, now with guarded systems watching it

## Catch up

```bash
node "$GOAT_EXERCISES/scripts/goat.mjs" catch-up customer-fire-drill 4
git add -A && git commit -m "Catch up to exercise 4" && git push
```

Next: [Exercise 5: Design and run your agent system](05-design-your-agent-system.md)
