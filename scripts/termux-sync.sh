#!/usr/bin/env bash
# Ejecutar antes del lanzador habitual, con los servicios detenidos.
set -euo pipefail
cd "$HOME/agente"
exec 8>"$(git rev-parse --git-path termux-sync.lock)"
flock -n 8 || { echo "Actualización en curso." >&2; exit 1; }
if [[ "$(git branch --show-current)" != main ]]; then
  echo "La instalación debe estar en main." >&2
  exit 1
fi
if [[ -n "$(git status --porcelain --untracked-files=no)" ]]; then
  echo "Hay cambios locales; no se sobrescriben." >&2
  exit 1
fi
pending="$(git rev-parse --git-path termux-install-pending)"
if [[ -f "$pending" ]]; then
  pnpm --config.pmOnFail=ignore install --frozen-lockfile
  rm -f "$pending"
fi
if ! GIT_TERMINAL_PROMPT=0 git fetch --no-tags origin refs/heads/main:refs/remotes/origin/main; then
  echo "Sin conexión a GitHub; se conserva el código local." >&2
  [[ "${1:-}" != --strict ]] || exit 1
  exit 0
fi
before=$(git rev-parse HEAD)
target=$(git rev-parse origin/main)
if [[ "$before" == "$target" ]]; then
  exit 0
fi
git merge-base --is-ancestor "$before" "$target" || {
  echo "main local diverge de GitHub; no se modifica." >&2
  exit 1
}
touch "$pending"
git merge --ff-only "$target"
# Siempre instalar tras un cambio: pnpm reutiliza su caché y valida el lockfile.
if ! pnpm --config.pmOnFail=ignore install --frozen-lockfile; then
  echo "Instalación fallida; no arrancar. Reintenta pnpm --config.pmOnFail=ignore install --frozen-lockfile." >&2
  exit 1
fi
rm -f "$pending"
echo "AgntiaPro actualizado: $(git rev-parse --short HEAD)"
