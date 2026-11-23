#!/usr/bin/env bash
# Copies the reference files for exercises 1 through N into your goat-app checkout.
#
#   <exercises>/scripts/catch-up.sh 3                  run from inside your goat-app clone
#   <exercises>/scripts/catch-up.sh 3 --app ~/goat     or point at it explicitly
#
# GOAT_APP_DIR can also hold the path. Files are copied in order, so a later exercise replaces an
# earlier version of the same file. Review with `git status` and `git diff`, then commit yourself.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

TARGET="${1:-}"
APP_ARG=""
if [[ "${2:-}" == "--app" ]]; then
  APP_ARG="${3:-}"
fi
if [[ ! "$TARGET" =~ ^[1-5]$ ]]; then
  echo "Usage: catch-up.sh <exercise number 1-5> [--app <goat-app path>]" >&2
  exit 1
fi

resolve_app_root "$APP_ARG"

for n in $(seq 1 "$TARGET"); do
  SRC="$EXERCISES_ROOT/solutions/exercise-$n"
  [[ -d "$SRC" ]] || continue
  echo "Applying solutions/exercise-$n to $APP_ROOT"
  # Reference notes (README.md) and specs that must be configured outside Git stay here.
  rsync -a --exclude README.md --exclude automations/ "$SRC/" "$APP_ROOT/"
done

echo
echo "Done. In $APP_ROOT, review with 'git status', then commit and push."
