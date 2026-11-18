#!/usr/bin/env bash
# Copies the reference files for exercises 1 through N into the repository.
#
#   scripts/catch-up.sh 3     brings the repo to the end of Exercise 3
#
# Files are copied in order, so a later exercise replaces an earlier version of the same file.
# Review the changes with `git status` and `git diff`, then commit them yourself.
set -euo pipefail

TARGET="${1:-}"
if [[ ! "$TARGET" =~ ^[1-5]$ ]]; then
  echo "Usage: scripts/catch-up.sh <exercise number 1-5>" >&2
  exit 1
fi

ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"

for n in $(seq 1 "$TARGET"); do
  SRC="solutions/exercise-$n"
  [[ -d "$SRC" ]] || continue
  echo "Applying $SRC"
  # Reference notes (README.md) and specs that must be configured outside Git stay in solutions/.
  rsync -a --exclude README.md --exclude automations/ "$SRC/" ./
done

echo
echo "Done. Review with 'git status', then commit and push."
