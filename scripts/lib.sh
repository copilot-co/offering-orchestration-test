#!/usr/bin/env bash
# Shared helpers for the exercise scripts. Sourced, not run.

EXERCISES_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# Resolves the learner's goat-app checkout into APP_ROOT.
# Order: --app <path> argument, then GOAT_APP_DIR, then the current directory.
resolve_app_root() {
  local dir="${1:-${GOAT_APP_DIR:-$PWD}}"
  if [[ ! -d "$dir" ]]; then
    echo "goat-app directory not found: $dir" >&2
    exit 1
  fi
  APP_ROOT="$(git -C "$dir" rev-parse --show-toplevel 2>/dev/null || true)"
  if [[ -z "$APP_ROOT" || ! -f "$APP_ROOT/src/orders/orders.ts" ]]; then
    echo "$dir is not a goat-app checkout." >&2
    echo "Run this from your goat-app clone, set GOAT_APP_DIR, or pass --app <path>." >&2
    exit 1
  fi
  if [[ "$APP_ROOT" == "$EXERCISES_ROOT" ]]; then
    echo "Point the script at your goat-app checkout, not the exercises repository." >&2
    exit 1
  fi
}
