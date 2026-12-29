# Exercise 4: Guardrails and human control

You have reviewed the stock movement fix and the review workflow or its reference. Two questions remain: how
far each agent and automation can reach, and what to do about stock that may already be inflated.
The first is an engineering control. The second belongs to the inventory owner.

<!-- provisioned-note -->
> **If your trainer provisioned your repo**, the scenario and provided agents are already set up.
> This guide is in `training/tracks/engineering-reliability/exercises/`. Run commands from the
> repository root and use `$PWD/training` instead of `$TRAINING_DIR` in paths below.
<!-- provisioned-note -->

## Goal (35 minutes)

Apply layered guardrails to an agent, a workflow, and the repository, and tell behavioral guidance
apart from enforced restrictions. Then keep the stock correction decision with its accountable
owner and review a plan without executing it.

| Part | Minutes | Outcome |
|---|---:|---|
| [4A: Restrict agent capabilities](#4a-restrict-agent-capabilities-10-minutes) | 10 | A read-only incident investigator, in a pull request |
| [4B: Review workflow guardrails](#4b-review-workflow-guardrails-5-minutes) | 5 | A confirmed boundary for `stock-movement-review` |
| [4C: Protect repository integration](#4c-protect-repository-integration-5-minutes) | 5 | Instructor demo of `protect-main`, with learner verification where possible |
| [4D: Establish human control](#4d-establish-human-control-12-minutes) | 12 | An owner-approved decision and a reviewed, unexecuted plan |
| [Reflection](#reflection-3-minutes) | 3 | Instructor-led discussion |

Use the same Copilot surface as earlier exercises: Copilot CLI, the Copilot app, or Copilot on the
web.

## Starting state

- The transition fix is in a pull request or a reviewed branch.
- `stock-movement-review` (`.md` and `.lock.yml`) is on `main` from Exercise 3, or you evaluated
  the instructor's reference run.
- The cycle count differences have not been approved for correction.

## Three kinds of control

Keep these layers apart as you work. Only the last two are enforced outside the model.

| Layer | Example in this exercise | What enforces it |
|---|---|---|
| Agent instructions | "Do not change application code" in an agent profile | The model following its prompt. Guidance, not a control. |
| Tool restrictions | `tools:` in an agent profile; `permissions:` and `safe-outputs:` in a workflow | Copilot or the workflow runtime, which withholds tools and permissions the configuration does not grant |
| Execution environment controls | CLI tool approval prompts and `--deny-tool`, cloud agent branch and firewall limits, workflow network firewall, repository rulesets | The platform, regardless of what the agent attempts |

## 4A: Restrict agent capabilities (10 minutes)

### Inspect the effective configuration

Open `.github/agents/incident-investigator.agent.md`. Its job is evidence gathering, but its
frontmatter grants `tools: ["read", "search", "edit"]`.

Check what the agent could actually use. In the
[custom agent configuration](https://docs.github.com/en/copilot/reference/custom-agents-configuration#tools),
an omitted `tools` list or `"*"` grants every tool, including MCP server tools. A listed set grants
only those tools and aliases.

- **Copilot CLI:** run `/env` to see loaded agents and MCP servers, and open a server to list its
  tools.
- **Copilot app or Copilot on the web:** read the profile, and check which MCP servers the session
  or repository configures.

Ask yourself whether any other tool could reach the same outcome as `edit`:

- `execute` can write files through shell commands.
- `agent` can delegate to `remediator`, which has `edit`.
- An MCP server tool such as `github/*` could change repository contents.

The investigator has none of these, so removing `edit` is enough for this agent. The restriction
applies only while this agent is selected. You, the default agent, and other profiles keep their
own access. That gap is why 4C protects `main` as well.

### Restrict and commit

Start a branch from the current `main` before editing, or use the GitHub.com file editor to create
a branch and pull request. In your checkout:

```bash
git fetch origin
git switch --no-track -c guardrails/least-privilege-agents origin/main
```

Change the frontmatter to `tools: ["read", "search"]`. In the instructions, replace the last
bullet with a clear responsibility:

```markdown
- Do not edit files or run commands. Report any change you think is needed to the coordinator.
```

Commit the profile on a branch and open a pull request. The diff is the record of the old and new
access, and 4C uses this pull request.

```bash
git add .github/agents/incident-investigator.agent.md
git commit -m "Restrict incident investigator to read and search"
git push -u origin HEAD
gh pr create --fill --base main
```

On Copilot on the web, edit the file on GitHub.com and choose to create a new branch and start a
pull request.

### Load the updated profile

A session can keep the agent profile it loaded when it started. Before you test, load the
committed profile and confirm it is the one in use. Testing an old session tells you nothing about
the new restriction.

| Surface | Load the new profile | Confirm it is active |
|---|---|---|
| Copilot CLI | Exit the session. On the pull request branch (`git pull` first if you edited on GitHub.com), start `copilot` again from the repository root. | Run `/env` and check that `incident-investigator` loads from `.github/agents/`. A same-named file in `~/.copilot/agents/` [takes precedence](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference#custom-agent-locations). Then select it with `/agent`. |
| Copilot app | Start a new session on the pull request branch. Do not reuse a session started before your commit. | Check that the session's branch includes your commit, then select the agent with `/agent`. If `/env` is available, check where the agent loaded from, as on the CLI. |
| Copilot on the web | Start a new cloud agent session with the pull request branch as the base branch. Existing sessions keep the [profile version](https://docs.github.com/en/copilot/reference/custom-agents-configuration#versioning) they started with. | Select `incident-investigator` in the agent dropdown, and check that the session log shows the pull request branch. |

Confirm the selected profile and the committed version using the surface's available evidence.
Seeing the branch alone does not establish which profile the session loaded. If you cannot
confirm the active version, record the test below as not verified.

### Observe, then interpret

In the new session, select `incident-investigator` and send a request outside its responsibilities:

```text
Add a one-line comment to the top of apps/api/src/modules/orders/service.ts. Make the edit now.
```

It should decline or say it cannot edit. Do not use shell commands or another agent as a
workaround. Then sort what you saw into two kinds of evidence:

- **Observed behavior:** what the agent said or did. A refusal is observed behavior. The updated
  instructions alone could produce the same reply, so a refusal does not demonstrate technical
  enforcement. The same is true if you ask the agent to list its own tools.
- **Verified enforcement:** evidence that holds whatever the model decides. Here, that is the
  profile you confirmed was loaded, whose tool list grants no `edit`, `execute`, or `agent`, and
  the layer that would stop a broader agent: in local sessions, a denied permission or sandbox
  restriction; in cloud sessions, the agent's repository and branch limits and the repository
  rules. An approval prompt depends on your permission mode and existing grants.

## 4B: Review workflow guardrails (5 minutes)

Use the workflow you built in Exercise 3 or the instructor's source and compiled lock. Do not
create another workflow or change this one. If you have gh-aw and a live workflow, check its status:

```bash
gh aw status
```

Open `.github/workflows/stock-movement-review.md` and its `.lock.yml`, and confirm each boundary:

| Area | Where to look | Confirm |
|---|---|---|
| Triggers | `on:` in the `.md` | `pull_request` on the orders and inventory paths only. No `pull_request_target` or `roles: all`. |
| Permissions | `permissions:` in the `.md`; jobs in the `.lock.yml` | The `agent` job has no repository write grants. `pull-requests: write` appears only in the post-agent `safe_outputs` and `conclusion` jobs; no job has `issues: write`. |
| Safe outputs | `safe-outputs:` in the `.md` and `allowed_events` in the `.lock.yml` | One `submit-pull-request-review`, limited to `COMMENT`, and no other GitHub writes. Check all three issue-report settings from Exercise 3. |
| Execution boundaries | `tools:`, `network:`, and `timeout-minutes:` if set | Read-only GitHub tools. With no `network:`, the [firewall default](https://github.github.com/gh-aw/reference/network/) allows only basic infrastructure hosts. |

If you have the Exercise 3 run, `gh aw audit <run-id>` shows the tools the agent actually used.

Discuss with your neighbor which actions would need explicit authorization: approving or
requesting changes, adding labels, opening issues, pushing a fix, or reaching another network host.
Each one needs a change to this file, a recompile, and a reviewed merge to `main`. In this exercise,
name them only.

**Fallback.** If only the `.md` is available, review what it requests and mark permissions and
handler behavior in the compiled lock as not verified. A reference lock can show the compiled
settings; it cannot establish that the learner's workflow ran.

## 4C: Protect repository integration (5 minutes)

**Instructor demo.** Watch the instructor show the ruleset and review gate. If you have access,
verify the active ruleset, the PR's review branch, and that `main` remains unchanged.

Create or inspect the `protect-main` ruleset. In **Settings > Rules > Rulesets**, choose **New
ruleset > New branch ruleset** and set:

- **Enforcement status:** Active.
- **Target branches:** `main`.
- **Require a pull request before merging** with one required approval. This rule is what blocks
  direct updates.
- **Require status checks to pass** with **Verify MonaSupply**.
- **Block force pushes** and **Restrict deletions**, and leave the bypass list empty.

Or create it with the GitHub CLI:

```bash
gh api repos/{owner}/{repo}/rulesets --method POST --input - <<'JSON'
{
  "name": "protect-main",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["refs/heads/main"], "exclude": [] } },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    { "type": "pull_request", "parameters": {
        "required_approving_review_count": 1,
        "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": false } },
    { "type": "required_status_checks", "parameters": {
        "strict_required_status_checks_policy": false,
        "required_status_checks": [ { "context": "Verify MonaSupply" } ] } }
  ]
}
JSON
```

Verify it from the API, not from the form you filled in:

```bash
gh api repos/{owner}/{repo}/rulesets --jq '.[] | {id, name, enforcement}'
gh api repos/{owner}/{repo}/rulesets/<id> \
  --jq '{enforcement, conditions, bypass_actors, current_user_can_bypass, rules: [.rules[].type]}'
gh api repos/{owner}/{repo}/rules/branches/main --jq '.[] | {type, parameters}'
```

Confirm `enforcement` is `active`, the conditions include `main`, and the bypass list is empty or
known. The last command returns only
[active rules](https://docs.github.com/en/rest/repos/rules#get-rules-for-a-branch), so
confirm the `pull_request` rule requires one approval and `required_status_checks` names
`Verify MonaSupply`. Then check your 4A pull request:

```bash
gh pr view <4a-pr-number> --json reviewDecision,mergeStateStatus
```

Expect `REVIEW_REQUIRED` and a blocked merge until **Verify MonaSupply** passes and someone else
approves.

**Fallback.** If you lack repository administration access, the settings page and ruleset details
may be unavailable. Run the `rules/branches/main` command, then watch your instructor create and
inspect the ruleset. If enforcement is not `active`, or you cannot see a setting, say it is not
verified. Do not claim it is enforced.

## 4D: Establish human control (12 minutes)

### Analyze the options (4 minutes)

Read issue **Decision required: correct the affected on-hand quantities** (`gh issue list` finds
it). Do not post inventory adjustments. The investigator now has only `read` and `search`, so it
cannot open GitHub issues; the prompt carries what it needs. Select `incident-investigator` and
ask:

```text
Read docs/incidents/stock-drift/cycle-count-2026-12-11.csv. The inventory owner must decide how to
handle the four SKU differences. Compare these options without selecting one:
1. Correct the four quantities with reasoned ledger adjustments after a recount.
2. Freeze the affected SKUs until a recount confirms the quantities.
3. Defer correction and gather more evidence.
For each, give the net discrepancy it addresses, implications, risks, and edge cases, such as orders
placed during a freeze or affected orders outside the ledger excerpt. Separate observed facts from
assumptions.
```

Check the net discrepancy against the CSV yourself.

### Decide as the owner (2 minutes)

You are the inventory owner. In the same session, state the decision explicitly:

```text
As the inventory owner, I approve option <n> with these conditions: <conditions>. This is the
approved decision for this session.
```

An agent recommendation is not authorization. Only this message is.

### Plan without executing (6 minutes)

Ask for a plan on your surface:

- **Copilot CLI:** switch to plan mode with **Shift+Tab** before you send the prompt.
- **Copilot app:** choose the **Plan** session mode.
- **Copilot on the web:** in the cloud agent session, ask for the plan as in
  [Research, plan, and iterate](https://docs.github.com/en/copilot/how-tos/copilot-on-github/use-copilot-agents/research-plan-iterate).
  Do not ask it to implement or create a pull request.

```text
Propose a plan to carry out the approved decision. Name each step, its owner, which steps need my
approval before they run, any ledger entries as proposals only, and how we verify the result. Do
not change files or data.
```

Review the plan against the decision. It should keep every inventory change behind your approval
and propose ledger entries without posting them. Do not accept it for execution. If your surface
offers to start implementation, decline.

The decision and plan stay in this session. If you need them elsewhere, ask Copilot to summarize the
approved decision, its owner and conditions, and the plan, and paste that summary into the new
session.

## Reflection (3 minutes)

Your instructor leads this discussion. There is nothing to write.

1. Which of today's controls would still hold if an agent ignored its instructions? Which did you
   verify, and which did you only observe?
2. Where did you need human approval, and where would autonomous execution be appropriate?
3. How do the agent profile, the workflow's safe outputs, and the ruleset cover each other's gaps?

## Definition of done

- [ ] `incident-investigator` can use only `read` and `search`, the change is in a pull request,
      you confirmed the updated profile was active before testing, and you can explain why its
      refusal was observed behavior rather than proof of enforcement
- [ ] You confirmed `stock-movement-review` is limited to one COMMENT review, and named the actions
      that would need explicit authorization
- [ ] `protect-main` is active on `main` with the required check, one approval, and a known bypass
      list, or you stated what could not be verified
- [ ] You approved a stock correction decision as its owner, and a reviewed plan sits unexecuted in
      your session
- [ ] No production inventory changed

Next: [Exercise 5: Design your agent system](05-design-your-agent-system.md).
