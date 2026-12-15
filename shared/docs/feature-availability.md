# Optional feature availability

The learning objectives do not depend on preview or plan-limited features. Track manifests list
these capabilities with an availability note and fallback. Confirm access before the session and
use the fallback when unavailable.

| Capability | Exercise | Availability requirement | Fallback |
|---|---:|---|---|
| `/orchestrate` in the GitHub Copilot app | 2 | Copilot app access and the feature enabled for the account | Use separate Copilot CLI sessions in separate worktrees, started in dependency order |
| Dynamic workflows | 3 | Experimental capability enabled; usage-based billing may be required | Run deterministic checks and agent review as one `/fleet` task |
| Copilot Automations | 3 | Automations access for the account or organization | Use a scheduled trigger on the agentic workflow if periodic review is needed |
| Copilot Projects | 5 | Projects preview available in the Copilot app | Track state in the existing GitHub issue and pull request |

The GitHub Agentic Workflow extension is used in Exercise 3, not as optional preview content. It
requires GitHub Actions access and a repository `COPILOT_GITHUB_TOKEN` secret. If the class cannot
configure that secret, learners tell the instructor and complete the same review with the read-only
verifier rather than sharing credentials.
