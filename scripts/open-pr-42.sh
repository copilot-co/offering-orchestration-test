#!/usr/bin/env bash
# Creates the "Checkout refactor" branch in your goat-app checkout and opens PR #42.
#
#   <exercises>/scripts/open-pr-42.sh                 run from inside your goat-app clone
#   <exercises>/scripts/open-pr-42.sh --local         create the branch locally only (no push, no PR)
#   <exercises>/scripts/open-pr-42.sh --app ~/goat    point at the clone explicitly
#
# GOAT_APP_DIR can also hold the path.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

LOCAL=false
APP_ARG=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --local) LOCAL=true; shift ;;
    --app) APP_ARG="${2:-}"; shift 2 ;;
    *) echo "Unknown option: $1" >&2; exit 1 ;;
  esac
done

resolve_app_root "$APP_ARG"
SCENARIO="$EXERCISES_ROOT/scenarios/pr-42"
BRANCH="scenario/pr-42-checkout-refactor"
cd "$APP_ROOT"

if [[ -n "$(git status --porcelain)" ]]; then
  echo "Commit or stash your changes first so the scenario starts from a clean tree." >&2
  exit 1
fi

BASE="$(git rev-parse --abbrev-ref HEAD)"
git switch -c "$BRANCH"
cp -R "$SCENARIO/files/." .
git add src/orders/orders.ts tests/orders.test.ts
git commit -m "Checkout refactor: represent order totals as Money" \
  -m "Replaces Order.totalCents with Order.total so checkout can carry a currency."

if [[ "$LOCAL" == true ]]; then
  echo "Created $BRANCH locally in $APP_ROOT. Run 'npm run typecheck' to see the failure."
  exit 0
fi

git push -u origin "$BRANCH"
gh pr create \
  --base "$BASE" \
  --head "$BRANCH" \
  --title "Checkout refactor" \
  --body-file "$SCENARIO/PR_BODY.md"

echo
echo "This is your 'PR #42'. GitHub may assign a different number; use the number printed above."
echo "The CI workflow will report 'CI / Build' as failed at the TypeScript step."
git switch "$BASE"
