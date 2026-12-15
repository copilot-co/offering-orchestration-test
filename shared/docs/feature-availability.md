# Optional feature availability

The learning objectives do not depend on preview or plan-limited features. Track manifests list
these capabilities with an availability note and fallback. Confirm access before the session and
use the fallback when unavailable. The [coordination by surface guide](coordination-by-surface.md)
shows the equivalent path on each surface.

| Capability | Exercise | Availability requirement | Fallback |
|---|---:|---|---|
| Copilot cloud agent on GitHub.com | 1, 2, 5 | Cloud agent enabled on the learner repository with the scenario branch pushed | Use Copilot CLI or the Copilot app with the prepared checkout |
| `/orchestrate` in the Copilot app | 2 | Built-in skill in the Copilot app; availability depends on context. Not in Copilot CLI or on GitHub.com | `/fleet` for the parallel step with single-agent prompts for the ordered steps, or separate sessions with handoff briefs |
| GitHub Projects automation | 3 | Permission to create and link a project for the learner repository's owner; `gh auth refresh -s project` | Instructor demonstrates the same built-in workflows while learners predict each result |
| Dynamic workflows (optional challenge) | 3 | Public preview in Copilot CLI with experimental features on and in the Copilot app; not Copilot on the web or legacy request-based annual plans | Skip the challenge; no exercise depends on it |
| Copilot Projects (optional) | 5 | Projects preview available in the Copilot app | Coordinate in a Copilot session and use the branch or pull request for human review |

The GitHub Agentic Workflow extension is used in Exercise 3A, not as optional preview content.
Learners install it and configure Copilot authentication during the Exercise 3 preflight. It needs
GitHub Actions and either organization-billed `copilot-requests: write` or a repository
`COPILOT_GITHUB_TOKEN` secret. If the class cannot configure either, learners tell the instructor,
evaluate the instructor's reference run, and apply the workflow instructions with the read-only
verifier rather than sharing credentials.
