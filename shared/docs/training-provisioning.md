# Provision training repositories

Trainers can request a private GOAT environment without putting attendee names in a public issue.
The workflow creates repositories in the organization that owns this exercises repository.

## One-time administrator setup

1. Make sure the organization permits creating private repositories and, for the fork and Docker
   options, private forks. Grant trainers write access to this exercises repository so they can run
   training requests. Confirm organization Actions policies allow the exercises to run.
2. Add the Actions secret `TRAINING_PROVISION_TOKEN` to this repository. Use a dedicated account
   or GitHub App authorized to create private repositories in the organization, read
   `copilot-co/goat-app`, and administer and write to each newly created repository. It must also
   be able to push workflow files, create issues and labels, and open pull requests. The workflow
   also uses it to check the issue author's permission on this repository, so the account needs
   write access here (fine-grained tokens: Metadata read on this repository). A classic
   personal access token needs the `repo` and `workflow` scopes and any required organization
   SSO authorization. Verify organization policy allows the chosen credential to access new
   repositories. The default `GITHUB_TOKEN` is not sufficient.
3. Keep the token restricted to administrators. It is not sent to attendee repositories and is
   not the `COPILOT_GITHUB_TOKEN` used by an exercise.

The source app is currently private. The credential needs access to it even when the exercises
repository is public. Repositories inherit the organization's Actions and security policies.

## Request and provision

1. Open a **Request a GOAT training environment** issue. Select the track and environment and enter
   an attendee count from 1 to 100. Do not put attendee usernames or secrets in the issue.
2. Provisioning starts automatically if the issue author has write, maintain, or admin access to
   this repository. No manual workflow run or approval is needed. Other authors receive a comment
   explaining that a trainer must open the request; their issues cannot create repositories.
   The workflow uses the issue contents captured when it was opened, not subsequent edits.
3. The workflow comments with the private repository links. If this repository is public, the
   links and repository names in the comment are public, but their contents remain private.
   Grant attendees access separately using your organization's approved process. Codespaces
   attendees need write access to their assigned repository.

The workflow must be on the default branch to receive issue events. It does not automatically
close the issue or invite attendees. Codespaces billing
depends on the user's and organization's settings. The trainer should arrange access and check
the required Copilot features and billing before the session.

## What attendees receive

| Choice | Repositories created | Attendee start |
|---|---|---|
| Codespaces | One private repository per attendee, with the selected scenario applied | Open the assigned repository in their own Codespace and follow `training/README.md`. |
| Fork | One private shared repository | Fork and clone it, then follow `training/README.md` to apply the scenario in their own fork. |
| Docker | One private shared repository with the app's dev container | Fork and clone it, open it in a Docker-backed Dev Container, then follow `training/README.md`. |

Forks do not copy issues or pull requests. Attendees enable Issues and Actions in their fork, then
the setup command creates the scenario in that fork. The workflow enables forking on the shared
repository; private forks also require repository access and an organization policy that permits them.
Codespaces and Docker use the existing goat-app `.devcontainer/devcontainer.json`; Docker requires
a Dev Containers-compatible editor or CLI, not just Docker alone. The trainer does not create
Codespaces on behalf of attendees.

All repositories contain the chosen track's guides, scenarios, reference solutions, and shared
materials under `training/`. Reference solutions are visible to anyone with repository access.
Attendees must configure their own authentication, Copilot access, and any exercise secrets.

## Failure and retry

Provisioning stops on the first failure. The Actions run summary lists repositories already created
and marks incomplete ones. Check the summary before retrying: repository names are deterministic,
so existing repositories will cause a retry to fail rather than be overwritten. An administrator
must decide how to handle any partial repositories before starting again. No repositories are
deleted automatically. After resolving a failure, rerun the failed job from Actions. Issues opened
before this workflow update will not start automatically; open a new training request instead.
