# Choose, run, and show evidence

All four tracks use one common offering: five labs that turn agent fluency into a small,
reviewable system. The scenario changes, not the learning outcomes. Use Broken build
(PR #42, or your actual PR number) as the comparison example, then apply the decisions to
your track. Keep the single-agent baseline so extra coordination has to earn its cost.

## What you will demonstrate

| Lab | Observable learner outcome | Evidence to keep from your own run |
|---|---|---|
| 1: Approaches | Compare a single agent with a bounded specialist team; use custom agents and a reusable skill. | Baseline answer, delegation plan, reconciled report, and one justified decision about agent count. |
| 2: Coordination | Sequence dependent work, parallelize independent tasks, and hand off context without overlapping ownership. | Handoff with goal, inputs, boundaries, output and success check; session or PR link; your review of the returned work. Identify local versus cloud execution. |
| 3: Automation | Choose an execution approach and configure a saved recurring Copilot assignment. | Decision and rejected alternative; workflow run and bounded report/comment; Automation spec, actual run session and output. A spec alone is not a running Automation. |
| 4: Controls | Limit access and outputs, and exercise a human review gate. | Access audit, compiled safe-output configuration, staged-run preview and confirmed absence of a write; a denied action where the lab supports it; checkpoint and review decision. |
| 5: System design | Justify the smallest system and evaluate an end-to-end run. | Completed design, linked evidence from Labs 1 to 4, reviewed change and check results, limitations, and a human owner. |

Keep local notes during Labs 1 and 2. In Lab 3, start the evidence table in
[`AGENT-SYSTEM.md`](AGENT-SYSTEM.md) and add links as you go. Redact secrets and personal data.
Record missing access, failed runs, and reference-only catch-up honestly. A copied solution is a
starting point, not proof that you executed or reviewed it.

## Exercise 2: One bounded handoff, local or cloud

Before starting 2B, choose one of its existing validation tasks and write a handoff for it.
Do not add another feature or run duplicate implementations.

| Handoff field | What the receiving agent needs |
|---|---|
| Goal | One validation question from your track, not the whole project. |
| Inputs | Repository, exact commit/branch, relevant contract or brief, changed files, and acceptance criteria. Commit or link required context; local notes are not automatically available in the cloud. |
| Boundaries | Review and checks only; no source changes, publishing, merging, customer contact, or new permissions. Use only approved training data. |
| Output | Findings with file/line or check evidence, uncertainty, commands and exit results, and anything the environment prevented. |
| Success check | Correct revision, acceptance criteria addressed, no prohibited change, and a human review of the findings. |

Use the existing local/session validation path by default. If cloud-agent access and policy
already permit it, route this one task to Copilot cloud agent instead. Tell the coordinator the
chosen route and replace that one validation assignment in the 2B prompt; do not start both:

1. Follow [Starting Copilot cloud agent sessions](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent/start-copilot-sessions)
   using an enabled entry point, select your training repository, and send the handoff.
   The cloud environment is separate from your local session. Wait until the combined changes
   are available at the specified revision before asking it to validate.
2. Read the actual session log and returned evidence. If it cannot access that revision, run the
   checks, or honor the requested report-only scope, stop and use the local/session path.
   Do not add credentials, infrastructure, or repository permissions for this exercise.
3. Review the findings yourself against the revision and criteria. No additional PR is required;
   if an entry point creates one, inspect it and do not merge it automatically. Continue the
   track's existing integration and review steps.
4. Save the handoff, execution location, session link, checked revision, findings and your
   accept/revise decision in local notes for the capstone evidence table.

The same bounded handoff and review evidence are required on either path. If access or policy
blocks cloud execution, record **local/session fallback; cloud not demonstrated**. A facilitator
demo or a drafted prompt is not evidence that you ran the cloud path. Instructions describe
scope; they do not replace runtime permission boundaries.

## Decision 1: How should this task execute?

Start with the task, dependencies, and output, not the number of available features.

| Need | Choose | How to start in this offering | PR #42 comparison |
|---|---|---|---|
| One bounded investigation that fits one context | Single agent | Run the Exercise 1 baseline with read-only boundaries. | Find the compiler error and the most important unanswered question. |
| Independent evidence gathering or distinct scopes that justify coordination | Delegated agents | Write and review handoffs before delegating in Exercises 1 and 2. | Separate logs, changed contracts, and test evidence; reconcile before recommending a fix. |
| Repeatable work with an explicit process, deterministic steps, and agent handoffs | Dynamic Workflow | Build and run the extension in Exercise 3B; add its checkpoint in Exercise 4. | Collect evidence, diagnose in parallel, verify, then publish under the later review gate. |
| Repository or Actions events, including an Actions schedule, with bounded agent outputs | Agentic Workflow | Compile the repo-local Markdown workflow in Exercise 3A; inspect safe outputs in Exercise 4. | CI failure invokes CI Doctor; it reports within declared permissions. |
| A saved recurring assignment for Copilot with selected tools and a human owner | Copilot Automation | Configure the Exercise 3C spec, run it once, inspect the session, and pause it when no longer needed. | Hourly sweep for failed CI runs that need attention. |

These are not mutually exclusive building blocks, but do not keep all of them just because the
lab compares them. A Dynamic Workflow can use one or several agents. An Agentic Workflow can
also run on a schedule. Scheduling alone does not make it a Copilot Automation.

**Record before Exercise 3A:** choose the approach you would keep for your track and reject one
alternative. Name its trigger, owner, allowed inputs and output, review gate, evidence location,
and expected cost/operations burden. Revisit the choice after the three comparison runs.

## Decision 2: If Agentic Workflow, where does it live and how is it invoked?

Make this decision only after selecting an Agentic Workflow. These are deployment and invocation
patterns, not additional Copilot execution modes. Use **repo-local** for the labs. The remaining
rows are lightweight design alternatives to discuss, not infrastructure to build.

| Pattern | Trigger and owner | Targets and least privilege | Review gate and run trace | Cost and operations tradeoff |
|---|---|---|---|---|
| Repo-local (lab default) | Target repository event; its maintainers own source and compiled workflow. | Current repository; read-only agent job and only required safe outputs. | Review source and lock changes in a PR; link event, commit, Actions run and output. | Simple ownership and diagnosis; repeated maintenance if copied to many repositories. |
| Central reusable workflow | A local caller invokes shared logic; central maintainers own the implementation and local maintainers own adoption. | Review caller/callee permissions, supported inputs, explicit secrets, repository access and output destination. Reuse does not grant cross-repo access. | Review both the local caller and the pinned shared revision; trace caller and called jobs. | Shared updates reduce duplication but require versioning and compatibility management. |
| Local dispatch wrapper | A wrapper in the target repository validates a request and dispatches its local workflow. | Allowlist accepted workflow/ref/inputs; do not let arbitrary request text choose the target or credentials. | Review wrapper and workflow separately; correlate the request with the target run and result. | Keeps execution ownership local; adds wrapper maintenance and duplicate-request handling. |
| Central dispatch wrapper | A centrally owned entry point validates a request and dispatches to approved target repositories. | Explicit repository/workflow/ref allowlists; narrowly scoped credentials for each target; reject unapproved targets. | Review central routing and each target's workflow; retain both dispatch and target-run evidence. | Shared entry point; credential management, partial failures and retries add overhead. |
| Event routing | A source event is forwarded to the chosen execution repository; source and destination owners agree the contract. | Validate event origin, repository, commit and payload; narrowly scope forwarding and output rights. | Review the routing rule and receiving workflow; correlate source event, delivery and destination run. | Avoids polling but adds delivery, loop-prevention and deduplication concerns. |
| Cross-repo scheduling | A central Actions schedule selects approved repositories; central operator and target owners share responsibility. | Explicit target list and per-target permissions; bound fan-out, concurrency and writes. | Review schedule, target list and output policy; record scheduler run plus each target run or failure. | One schedule to manage; budget for fan-out, rate limits, retries and missed runs. |

**Central scheduled orchestration is not Copilot Automations.** It is an Actions-based deployment
choice for Agentic Workflows. A Copilot Automation is the separately configured saved assignment
from Exercise 3C. Neither shared code nor a central scheduler removes target-repository
authorization or the need for local review.

### A small design comparison, not another lab

For PR #42, keep CI Doctor in the affected repository. If several repositories later need the
same investigation, compare that default with one justified alternative from the table.
For another track, use its issue triage, launch check, or design review instead.

In the capstone design, record:

1. What changed enough to justify the alternative, or why repo-local still wins.
2. The trigger, human owner, exact allowed repositories/workflows/refs, and output destination.
3. Where permissions are enforced and where approval is required.
4. How an operator finds the source event, execution run, reviewed output, and a failed dispatch.
5. Expected run frequency, fan-out, budget/concurrency limit, duplicate prevention, retry/stop
   behavior, and who can pause it. Do not invent measured savings.

For a design-only cross-repo alternative, describe how an unapproved target would be rejected
before dispatch. Mark that control **proposed, not tested**. Do not create credentials or dispatch
to another repository for this exercise.

## Evidence and review

In Exercise 4, capture the staged safe-output preview and verify that it caused no remote write.
Where the guide includes a denied shell action, save the denial and verify the prohibited action
did not occur. A refusal in prose is not proof of enforcement; a compiled configuration is not
proof that a run used it. Link the configuration revision and actual run evidence separately.

For each retained component, name its trigger, owner, allowed targets, least-privilege controls,
review gate, run trace, and cost/operations limits in the capstone template. For Copilot
Automations also record the selected tools, recurring assignment, last observed output, and how
to pause it. After comparison runs, pause redundant recurring jobs to avoid duplicate reports.

A reviewer should be able to follow a decision to a real run, its bounded output, the human
review, and the final check result. Leave owner acceptance and any SME approval pending unless
that person actually supplied it. Passing the labs demonstrates learning in a GOAT scenario;
it does not establish production readiness, customer remediation, or business impact.

## Public product references

Check current feature access and syntax in public product documentation before adopting a design.
The pattern comparison above is design guidance, not evidence that every topology is supported
by your installed compiler, account, or organization policy.

- [GitHub Agentic Workflows](https://github.github.com/gh-aw/)
- [Starting Copilot cloud agent sessions](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent/start-copilot-sessions)
- [Reuse GitHub Actions workflows](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows)
- [Events that trigger workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows)
- [GitHub Actions security reference](https://docs.github.com/en/actions/reference/security/secure-use)
- [GitHub Changelog](https://github.blog/changelog/)
