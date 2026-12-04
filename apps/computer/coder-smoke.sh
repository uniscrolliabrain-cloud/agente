#!/bin/bash
set -euo pipefail
test "$(id -u)" -eq 1000
mountpoint -q /workspace
test -w /workspace/repos
test "$HOME" = /workspace/home
node --version
pnpm --version
python3 --version
git --version
opencode --version
pi --version
df -h /workspace
echo "CLI binaries and workspace verified (no provider call performed)"
