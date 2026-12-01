# Choosing an agentic workflow orchestration model

Use the simplest model that meets the workflow's trigger, ownership, access, and operational
requirements. These models are options, not a maturity ladder. A team can use different models
for different workflows.

This guide covers where **GitHub Agentic Workflows (AWs)** are defined and invoked. Copilot
Automations and dynamic workflows are separate mechanisms; do not treat them as `workflow_call`
workflows.

## Models

| Model | Where it fits | Main trade-off |
|---|---|---|
| Repository-local AW | One repository or a small, closely managed set; repository events, manual dispatch, or slash commands | Each installation needs its own updates, review, and operational ownership. |
| Central reusable AW | Multiple repositories need the same implementation, and each can call a shared workflow with a small input and credential contract | Every caller must provide only the inputs and credentials the workflow needs. |
| Client-repository wrapper | A repository needs its own UI, API, or event trigger for a central reusable AW | Adds a workflow to maintain and trace in each client repository. |
| Central dispatch wrapper | A central team must approve or control which repositories may invoke workflows | The central entry point becomes a sensitive control point and must validate every request. |
| Event-driven routing service | Many repositories need consistent cross-repository event routing, and a team can operate the supporting infrastructure | Requires secure webhook ingress, routing, queues, scoped identities, monitoring, and failure handling. |
| Scheduled central orchestration | The same reviewed work must run on a schedule across multiple repositories | Requires maintained schedules and target configuration, plus partial-failure and duration handling. |

## Select a model

Answer these questions before implementing or centralizing an AW:

1. What starts the work: a repository event, a person or API request, an event from another
   repository, or a schedule?
2. Which repository owns the workflow and its policy? Does each repository need local control, or
   is consistent central maintenance more important?
3. Which exact repositories, events, workflow versions, and inputs are allowed?
4. Who can change the workflow, its configuration, and its credentials?
5. Who will monitor failures, partial runs, usage, and exceptions?

For a single repository, start with a repository-local AW. Consider central reuse only when
multiple repositories have the same need and the owning team can support the shared contract and
rollout. Add wrappers, queues, routing services, or a scheduler only when their specific
capability is needed.

## Controls for every model

- Give each workflow only the permissions and credentials needed for its task. Prefer short-lived,
  repository-scoped GitHub App tokens for cross-repository access.
- Use exact repository and workflow allowlists. Validate the caller, event, ref, and every
  supplied input; reject unknown targets rather than accepting arbitrary repositories.
- Keep credentials out of dispatch inputs, logs, comments, and generated artifacts. Review
  workflow, configuration, and secret access with the repository owners.
- Put approval gates before sensitive writes, high-impact changes, or unusually costly runs.
  Rate-limit or stagger work to control concurrency and credit spikes.
- Keep enough run evidence to investigate activity: workflow and version, repository, actor, ref,
  trigger, timestamps, duration, status, errors, and AI credit usage where available. Scrub
  secrets and personal information.
- Set run timeouts and usage budgets based on observed need. Alert on unusual usage and define who
  approves exceptions.
- Test successful, failed, rejected, and partial-run paths before expanding to more repositories.

For an event-routing service, verify webhook signatures at ingress, queue events durably, and use
separate, narrowly scoped identities for source-repository work and central dispatch. Never pass
credentials as plaintext dispatch inputs. Monitor the queue, dispatch results, and cleanup of
temporary credential handoffs. A scheduled central runner should validate its reviewed target
configuration and report partial failures rather than silently treating a partial run as success.

## Rollout

Inventory each workflow's trigger, targets, owner, permissions, credentials, expected frequency,
and completion checks. Pilot one representative repository, verify success and denied-invocation
paths, then review run history, failures, duration, and usage before broadening access.
