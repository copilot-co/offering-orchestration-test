# GOAT storefront agent access audit

Audit date: fill in. Owner: fill in.

For each agent or workflow, list what it can read, write, and run, compare that with what its job
needs, and remove the rest.

## Custom agents (`.github/agents/`)

| Agent | Job | Before | After | Removed and why |
|---|---|---|---|---|
| `ui-designer` | Read the board and write a spec | read, search, execute, edit, web | read, search | `execute` and `edit`: it interprets the design and never runs or changes anything. `web`: the board is in the repository. |
| `frontend-developer` | Build components in `web/src` | read, search, execute, edit, web | read, search, edit, execute | `web`: tokens and the board are in the repository. Commands limited by its Guardrail line. |
| `accessibility-reviewer` | Review WCAG 2.2 AA | read, search, execute, edit, web | read, search, execute | `edit`: reports only. `web`: not needed. It keeps `execute` to run the app and `e2e/a11y.spec.ts`. |
| `ui-ux-reviewer` | Review visual consistency and usability | read, search, execute, web | read, search | `execute`: it reads Playwright results it is given instead of running commands. `web`: not needed. |
| `frontend-test-engineer` | Write and run tests | read, search, execute, edit | read, search, edit, execute | Nothing removed, but its Guardrail line limits edits to test files and commands to test commands, never `--update-snapshots`. |

`execute` still allows any shell command. Narrow it per session with CLI permission rules. Deny
rules win over every allow rule.

```bash
copilot --agent frontend-test-engineer \
  --allow-tool 'shell(npm test)' --allow-tool 'shell(npm run typecheck)' \
  --allow-tool 'shell(npm run test:e2e)' --allow-tool 'shell(npx playwright test:*)' \
  --deny-tool 'shell(npx playwright test --update-snapshots:*)' \
  --deny-tool 'shell(git push)'
```

## Agentic workflow: `design-review`

| | Before (Exercise 3) | After (Exercise 4) |
|---|---|---|
| Runs on | pull requests that change `web/**` | same |
| Agent job permissions | contents, pull-requests: read | same |
| Tools | GitHub `repos`, `pull_requests`; Playwright CLI; `curl http://127.0.0.1:*` | same |
| Network | defaults, playwright, node | same |
| Safe outputs | `add-comment`, plus built-in `noop` (can open an issue), `missing-tool`, `missing-data`, `report-incomplete` | `add-comment`, max 1. Everything else turned off. |
| Timeout | 20 minutes | 15 minutes |
| Write job | `safe_outputs` with issues, pull-requests, discussions: write | same job; it can only post one comment |

Proof: the compiled config in `design-review.lock.yml` is `{"add_comment":{"max":1}}`.

## Dynamic workflow: `ui-review`

| | Before | After |
|---|---|---|
| Commands | any command passed to `run` | `gh pr view`, `pr diff`, `pr comment`, `git branch --show-current`, `npm run build`, `npx playwright test` only |
| Default behavior | posts a comment | dry run: returns the draft, posts nothing |
| Posting | immediate | `publish: true` and a `ctx.pause` checkpoint a person must resume |
| Visual baselines | never updated | only with `updateBaselines: true`, only on Linux, after a second `ctx.pause` checkpoint |

## Copilot Automation: weekly UI drift report

| Tool | Needed? |
|---|---|
| `github/get_file_contents`, `github/search_code` | Yes: read tokens and find drift |
| `github/list_pull_requests` | Yes: changes merged this week |
| `github/list_issues` | Yes: skip a duplicate report |
| `github/actions_list`, `github/get_job_logs` | Yes: Playwright results on `main` |
| `github/create_issue` | Yes: the one output |
| Anything else | No. Do not add it. |

## Human checkpoints

| Checkpoint | Where |
|---|---|
| Plan approval before an agent session changes code | `copilot --plan`, or **Plan** mode in the Copilot app |
| Approve the comment before `ui-review` posts it | `ctx.pause("approve-comment-pr-<pr>")` |
| Approve new screenshots before they become the baseline | `ctx.pause("approve-baselines-pr-<pr>")`, then a person reviews and commits `e2e/__screenshots__` |
