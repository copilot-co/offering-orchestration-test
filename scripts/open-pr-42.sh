#!/usr/bin/env bash
# Creates the "Checkout refactor" branch for the PR #42 storyline and opens the pull request.
#
#   scripts/open-pr-42.sh           create the branch, push it, and open the PR with gh
#   scripts/open-pr-42.sh --local   create the branch locally only (no push, no PR)
set -euo pipefail

BRANCH="scenario/pr-42-checkout-refactor"
ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"

if [[ -n "$(git status --porcelain)" ]]; then
  echo "Commit or stash your changes first so the scenario starts from a clean tree." >&2
  exit 1
fi

BASE="$(git rev-parse --abbrev-ref HEAD)"
git switch -c "$BRANCH"
cp -R scenarios/pr-42/files/. .
git add src/orders/orders.ts tests/orders.test.ts
git commit -m "Checkout refactor: represent order totals as Money" \
  -m "Replaces Order.totalCents with Order.total so checkout can carry a currency."

if [[ "${1:-}" == "--local" ]]; then
  echo "Created $BRANCH locally. Run 'npm run typecheck' to see the failure."
  exit 0
fi

git push -u origin "$BRANCH"
gh pr create \
  --base "$BASE" \
  --head "$BRANCH" \
  --title "Checkout refactor" \
  --body "$(cat scenarios/pr-42/PR_BODY.md)"

echo
echo "This is your 'PR #42'. GitHub may assign a different number; use the number printed above."
echo "The CI workflow will report 'CI / Build' as failed at the TypeScript step."
git switch "$BASE"
