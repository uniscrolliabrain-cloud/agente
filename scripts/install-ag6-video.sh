#!/usr/bin/env bash
# Build the pinned SDK from a local checkout; no remote lifecycle scripts in parent.
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
child="$(cd "${1:?usage: install-ag6-video.sh CHILD_CHECKOUT}" && pwd)"
pin=b79640ba57dec94799fdbe338c13e75be8f43204
[[ "$(git -C "$child" rev-parse HEAD)" == "$pin" ]] || { echo "VIDEO_SOURCE_PIN_MISMATCH" >&2; exit 1; }
[[ -z "$(git -C "$child" status --porcelain --untracked-files=all)" ]] || { echo "VIDEO_SOURCE_DIRTY" >&2; exit 1; }
node -e 'const [a,b]=process.versions.node.split(".").map(Number); if(a<22||(a===22&&b<13)) process.exit(1)'
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
git -C "$child" archive "$pin" | tar -x -C "$tmp"
(
  cd "$tmp"
  pnpm install --frozen-lockfile --ignore-scripts
  pnpm build
  pnpm typecheck
  pnpm test
  pnpm pack --pack-destination "$tmp"
)
artifact="$tmp/agntia-video-0.4.0.tgz"
test -f "$artifact"
mkdir -p "$root/vendor"
cp "$artifact" "$root/vendor/agntia-video-0.4.0.tgz"
cd "$root"
pnpm add -w --ignore-scripts ./vendor/agntia-video-0.4.0.tgz
node --input-type=module -e 'import {AgntiaClient} from "@agntia/video"; if(typeof AgntiaClient.prototype.parentReadiness!=="function") process.exit(1)'
sha256sum vendor/agntia-video-0.4.0.tgz
