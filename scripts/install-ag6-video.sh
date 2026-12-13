#!/usr/bin/env bash
# Install the tested immutable CI artifact, not a mutable Git dependency.
# Usage: bash scripts/install-ag6-video.sh /path/to/actions-artifact.zip
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
archive="$(realpath "${1:?expected verified GitHub Actions artifact ZIP}")"
expected=3d57a8b5007e6afde6f9e14278f40e7610a7c9913f6e48c7d0d4225cddfca5e4
actual="$(sha256sum "$archive" | cut -d' ' -f1)"
[[ "$actual" == "$expected" ]] || { echo VIDEO_ARCHIVE_DIGEST_MISMATCH >&2; exit 1; }
node -e 'const [a,b]=process.versions.node.split(".").map(Number); if(a<22||(a===22&&b<13)) process.exit(1)'
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
python3 - "$archive" "$tmp/agntia-video-0.4.0.tgz" <<'PY'
import sys, zipfile, pathlib
with zipfile.ZipFile(sys.argv[1]) as z:
    names = [x for x in z.namelist() if not x.endswith("/")]
    if len(names) != 1 or pathlib.PurePosixPath(names[0]).name != "agntia-video-0.4.0.tgz":
        raise SystemExit("VIDEO_ARCHIVE_CONTENT_INVALID")
    pathlib.Path(sys.argv[2]).write_bytes(z.read(names[0]))
PY
[[ "$(sha256sum "$tmp/agntia-video-0.4.0.tgz" | cut -d' ' -f1)" == "8313a2fc114e8aa0919870f167a63fc5bf3a2efc1f204d7b6d71719b5fd93820" ]] || { echo VIDEO_TARBALL_DIGEST_MISMATCH >&2; exit 1; }
cd "$root"
mkdir -p vendor
cp "$tmp/agntia-video-0.4.0.tgz" vendor/
pnpm add -w --ignore-scripts ./vendor/agntia-video-0.4.0.tgz
node --input-type=module -e 'import {AgntiaClient} from "@agntia/video"; if(typeof AgntiaClient.prototype.parentReadiness!=="function") process.exit(1)'
sha256sum vendor/agntia-video-0.4.0.tgz
