# GOAT agent access audit: GOAT X2 launch

Audit date: fill in. Owner: fill in.

For each agent or workflow, list what it can read, write, and run, compare that with what its job
needs, and remove the rest. Two boundaries matter most for the launch: the ui-specialist cannot
edit `src/`, and the backend-specialist cannot edit the storefront.

## Custom agents (`.github/agents/`)

| Agent | Job | Before | After | Removed and why |
|---|---|---|---|---|
| `api-specialist` | Keep the contract in `docs/api/` true | read, search, execute, edit, web | read, search, edit | `execute`: reads routes, runs nothing. `web`: the contract is in the repo. |
| `backend-specialist` | Change `src/` and `tests/` | read, search, execute, edit, web | read, search, edit, execute | `web`: not needed. Edits limited to `src/` and `tests/` (see below). |
| `ui-specialist` | Change the storefront in `web/` | read, search, execute, edit, web | read, search, edit, execute | `web`: the copy is in the brief. Edits limited to `web/` (see below). |
| `launch-coordinator` | Delegate and combine gap lists | read, search, agent, execute, edit | read, search, agent | `execute` and `edit`: specialists gather evidence and make changes; the coordinator only reports. |

## Path boundaries

The `tools` list cannot name paths. `edit` means every file. Each agent has a `Guardrail:` line
that names its paths, and you enforce the boundary per session with CLI deny rules. Deny rules
win over every allow rule.

Use absolute paths. A relative rule matches by trailing path components, so `write(src/**)` would
also match `web/src/` and block the ui-specialist from its own files.

```bash
# ui-specialist: may edit web/, never src/ or tests/
copilot --agent ui-specialist \
  --deny-tool "write($PWD/src/**)" --deny-tool "write($PWD/tests/**)" \
  --deny-tool 'shell(git push)'

# backend-specialist: may edit src/ and tests/, never the storefront
copilot --agent backend-specialist \
  --deny-tool "write($PWD/web/**)" --deny-tool "write($PWD/public/**)" \
  --deny-tool 'shell(git push)'
```

| Check | Result |
|---|---|
| ui-specialist asked to change `src/plans/plans.ts` | fill in: refused by the deny rule |
| backend-specialist asked to change `web/src/components/X2LaunchPage.tsx` | fill in: refused by the deny rule |
| ui-specialist edits `web/src/launch.ts` | fill in: allowed |

Residual risk: a rule with a path does not apply to shell commands. An agent with `execute` could
still change a file with a shell command. Keep `shell` approvals narrow (no `--allow-all-tools`),
and rely on pull request review (Exercise 4C) to catch anything outside the agent's area.

## Agentic workflow: `launch-check`

| | Before (Exercise 3) | After (Exercise 4) |
|---|---|---|
| Runs on | launch pull requests to any branch | launch pull requests to `main` |
| Agent job permissions | contents, actions, pull-requests, issues: read | contents, actions, pull-requests: read |
| GitHub tools | toolsets `default`, `actions` | toolsets `repos`, `pull_requests`, `actions` |
| Network | not set | `defaults` |
| Safe outputs | `add-comment` (default max 1), `add-labels` (`launch-ready`), plus built-in `noop`, `missing-tool`, `missing-data`, `report-incomplete` that can open issues | `add-comment`, max 1. Everything else turned off. |
| Labels | the workflow can add `launch-ready` | a person adds `launch-ready` |

Proof: the compiled config in `launch-check.lock.yml` is `{"add_comment":{"max":1}}`.

## Dynamic workflow: `launch-readiness`

| | Before | After |
|---|---|---|
| Commands | any command | `npm run check`, `git branch --show-current`, `git switch`, `git add`, `git commit`, `git push`, `gh pr create` only |
| Default behavior | writes the report, pushes a branch, opens a pull request | dry run: writes the report, pushes nothing |
| Opening a pull request | immediate | `openPr: true` and a `ctx.pause` checkpoint a person must resume |
| Merging | not possible | still not possible: `gh pr merge` is not on the allowlist |

## Copilot Automation: daily launch readiness

| Tool | Needed? |
|---|---|
| `github/search_issues`, `github/issue_read` | Yes: find and read the tracking issue and sub-issues |
| `github/get_file_contents` | Yes: read the brief and the readiness report |
| `github/actions_list`, `github/list_pull_requests` | Yes: CI on main and open launch pull requests |
| `github/add_issue_comment` | Yes: the one output |
| Anything else | No. Do not add it. |

## Merging to `main`

| Control | Where |
|---|---|
| Sessions that change code start in plan mode (`copilot --plan`, or Plan in the Copilot app) | session |
| `launch-readiness` pauses before it pushes or opens a pull request | `extension.mjs` |
| Ruleset on `main`: pull request with 1 approving review, Build check must pass | repository settings |
