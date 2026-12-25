#!/usr/bin/env bash
# Run a heavy command (browser, simulator, build) inside a shared memory cap.
# All callers share trollfight.slice; at most 3 commands run at once.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .scratch/locks
systemctl --user set-property --runtime trollfight.slice MemoryMax=8G MemorySwapMax=0
while true; do
  for slot in 1 2 3; do
    exec 9>".scratch/locks/slot$slot"
    if flock -n 9; then
      exec systemd-run --user --scope --quiet --collect --slice=trollfight.slice nice -n 10 "$@"
    fi
  done
  sleep 1
done
