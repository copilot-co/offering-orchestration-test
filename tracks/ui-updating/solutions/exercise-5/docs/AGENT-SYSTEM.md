# GOAT storefront agent system design

Design the smallest system that can succeed. Write the operating decisions before choosing how
many agents to run.

## Outcome + inputs

- **Outcome**: every pull request that changes `web/` is checked against the redesign board in a
  real browser, and a developer fixes what differs under plan approval. Done means the
  difference is fixed with existing tokens, WCAG 2.2 AA checks pass, CI is green, and any new
  visual baseline was approved by a person.
- **Inputs**: the design board (`design/goat-redesign-board.png`), its values
  (`design/README.md`), the tokens (`web/src/styles/tokens.css`), the pull request diff, and
  Playwright results at 375, 768 and 1280 px.
- **Output format**: one comment per review: Design Review with Matches the board, Differences
  and Accessibility; `ui-review` with a table of severity, area, where, finding and fix.

## Deployment model

- **GitHub AW model**: Repository-local for PR review.
- **Other mechanisms and locations**: `ui-review` is a session dynamic workflow; the Automation
  is configured for this repository.
- **Owner and location**: GOAT design system lead; AW definitions live in the goat-app repository.
  The dynamic extension runs in a Copilot session, and the Automation is configured for this
  repository.
- **Allowed repositories, events, refs, and workflow versions**: One goat-app repository.
  Design Review targets pull requests that change `web/`; deep review accepts a PR number; the
  Automation checks this repository's storefront.
- **Input and credential contract**: Use the board, design tokens, PR number, head SHA, and browser
  results. Keep GitHub and Copilot credentials in their configured secret or account stores.
- **Why this is the simplest model that meets the need**: The storefront and design board are in
  one repository. Consider central reuse only when multiple repositories share this review and
  can provide its reviewed input and credential contract.

## Roles + handoffs

| Role | Agent, workflow, or person | Scope | Hands off to | Definition of done |
|---|---|---|---|---|
| Interpret | `ui-designer` | The board, read-only | `frontend-developer` | A spec of components, tokens and layout per breakpoint |
| Build | `frontend-developer` | `web/src` only | Reviewers, through the pull request | Components use tokens, `npm run check` passes |
| Test | `frontend-test-engineer` | Test files only | Reviewers | Component and Playwright tests cover every state on the board; no baseline updated without approval |
| Detect | `design-review` agentic workflow | Pull requests that change `web/**` | PR author, through one comment | One Design Review comment |
| Deep review | `ui-review` dynamic workflow, with `accessibility-reviewer` and `ui-ux-reviewer` in parallel | One pull request, on request | Owner, at the approval checkpoints | Merged findings, posted only after approval |
| Sweep | Weekly Copilot Automation | Drift across everything merged that week | Design system owner, through one issue | One report issue per week, no duplicates |
| Fix | Developer with Copilot in plan mode | The difference only | Reviewer, through the pull request | Plan approved, tokens used, CI green |
| Approve baselines | Design system owner | `e2e/__screenshots__` | The pull request | Screenshots compared with the board before commit |

Why this many agents: detection needs no handoffs, so Design Review is one agent. The two reviews
read the same change but write nothing, so they run in parallel inside `ui-review`, and code
merges their findings. Building and testing are separate because the test engineer must not
change components to make tests pass. A fix touches linked files (a component, its styles and its
test), so it stays with one session.

## Controls + owner

| Control | Setting |
|---|---|
| Access (read, write, run) | `ui-designer` and `ui-ux-reviewer`: read and search only. `accessibility-reviewer`: read, search, execute. `frontend-developer`: edits `web/src`. `frontend-test-engineer`: edits test files, runs test commands only. Design Review: read permissions, one `add-comment`. `ui-review`: six allowlisted commands. |
| Acceptance checks | `npm run check` passes in CI. The Storefront smoke job passes on mobile, tablet and desktop. Contrast at least 4.5:1, focus ring visible, targets at least 44px. Prices formatted from integer cents. |
| Limits | Design Review: 1 comment, 15 minute timeout, network limited to defaults, playwright and node. `ui-review`: dry run by default. Automation: one issue per week. |
| Observability (run identity, outcome, duration, errors, usage) | Review Actions and session history for workflow, repository, actor, PR commit, trigger, result, duration, errors, and credit usage where available. |
| Escalation | A difference that needs a new token or a board change goes to the design system owner instead of a fix. |
| Owner (reviews results, can pause runs) | GOAT design system lead. Approves plans and visual baselines, can disable `design-review` (`gh aw disable design-review`), and can pause the Automation. |

## Cost + capacity

- **Expected frequency and concurrency**: PR events, on-demand deep reviews, and one weekly drift report.
- **Per-run or periodic budget, based on observed usage**: Set after measuring a pilot; no baseline is assumed.
- **Alert and exception approver**: GOAT design system lead.
- **Failure, partial-run, and retry handling**: Do not post when the browser or evidence collection fails. Review existing comments and run history before retrying.

## Execution approach

Event-driven review on every UI pull request (agentic workflow), on-demand deep review with two
parallel reviewers (dynamic workflow with checkpoints), a weekly drift sweep (Automation), and a
human-approved fix and baseline (plan mode and `ctx.pause`).
