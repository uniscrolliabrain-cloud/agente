#!/usr/bin/env bash
# WeLabs cold-start launcher. Does not manage the shared backend.
set -euo pipefail
cd "$HOME/welabs"
branch=campaign/welabs
url=http://127.0.0.1:5178
state="$HOME/.welabs"
mkdir -p "$state"
exec 9>"$state/launch.lock"
flock -n 9 || { echo "WeLabs ya está arrancando."; exit 1; }
open_edge() {
  curl -fsS --max-time 3 http://127.0.0.1:5173/ >/dev/null || { echo "Ejecuta agntia primero." >&2; return 1; }
  node "$HOME/agente/scripts/termux-personal.mjs" --edge
}
if curl -fsS --max-time 2 "$url/version.json" >/dev/null 2>&1; then
  open_edge
  exit
fi
[[ "$(git branch --show-current)" == "$branch" ]] || { echo "Rama esperada: $branch" >&2; exit 1; }
[[ -z "$(git status --porcelain --untracked-files=no)" ]] || { echo "Cambios locales: no se sobrescriben." >&2; exit 1; }
pending="$(git rev-parse --git-path welabs-install-pending)"
if GIT_TERMINAL_PROMPT=0 git fetch --no-tags origin "refs/heads/$branch:refs/remotes/origin/$branch"; then
  target=$(git rev-parse "origin/$branch")
  if [[ "$(git rev-parse HEAD)" != "$target" ]]; then
    git merge-base --is-ancestor HEAD "$target" || { echo "Rama divergente; no se modifica." >&2; exit 1; }
    touch "$pending"
    git merge --ff-only "$target"
  fi
else
  echo "GitHub no disponible; se conserva la versión local." >&2
fi
sha=$(git rev-parse HEAD)
dist="$PWD/apps/ui-lab/dist"
if [[ -f "$pending" || ! -d node_modules || ! -s "$dist/index.html" || ! -s "$dist/version.json" || "$(cat "$state/built-sha" 2>/dev/null || true)" != "$sha" ]]; then
  touch "$pending"
  pnpm --config.pmOnFail=ignore install --frozen-lockfile
  pnpm --config.pmOnFail=ignore --filter @agente/ui-lab build
  test -s "$dist/index.html"
  test -s "$dist/version.json"
  printf '%s\n' "$sha" > "$state/built-sha"
  rm -f "$pending"
fi
nohup node apps/ui-lab/scripts/serve-local.mjs "$dist" 5178 >"$state/server.log" 2>&1 </dev/null 9>&- &
for i in $(seq 1 20); do
  if curl -fsS --max-time 2 "$url/version.json" >/dev/null 2>&1; then open_edge; exit; fi
  sleep 1
done
echo "WeLabs no responde; consulta $state/server.log" >&2
exit 1
