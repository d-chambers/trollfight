#!/usr/bin/env bash
# Run a heavy command (browser, simulator, build) inside a shared memory and CPU cap that yields to other work.
# All callers share trollfight.slice. At most 8 commands run at once, and simulator batches use at most 3 of
# those slots, so browser runs are never stuck behind them.
set -euo pipefail
cd "$(dirname "$0")/.."
# Worktrees and copies inside the repository share the main checkout's locks.
locks="$(git rev-parse --path-format=absolute --git-common-dir)/../.scratch/locks"
mkdir -p "$locks"
systemctl --user set-property --runtime trollfight.slice MemoryMax=8G MemorySwapMax=0 CPUWeight=20 CPUQuota=600%
slots="4 5 6 7 8 9 10 11 12 1 2 3"
[[ "$*" == *bot* || "$*" == *sim* ]] && slots="1 2 3"
while true; do
  for slot in $slots; do
    exec 9>"$locks/slot$slot"
    if flock -n 9; then
      exec systemd-run --user --scope --quiet --collect --slice=trollfight.slice nice -n 10 "$@"
    fi
  done
  sleep 1
done
