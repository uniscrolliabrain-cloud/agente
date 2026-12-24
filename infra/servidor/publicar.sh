#!/usr/bin/env bash
# PUBLICAR_V1 - instala en este servidor lo último de la rama `produccion`.
# Prepara la versión nueva aparte, cambia de golpe y, si la app no responde, vuelve a la anterior.
# Se lanza solo cada minuto (publicar.timer). Configuración: /etc/agntia/publicar.env
set -Eeuo pipefail
CONFIG="${PUBLICAR_ENV:-/etc/agntia/publicar.env}"
# shellcheck disable=SC1090
source "$CONFIG"
: "${REPO:?}" "${VERSIONES:?}" "${PREPARAR:?}" "${REINICIAR:?}" "${SALUD:?}"
RAMA="${RAMA:-produccion}"; ESPERA="${ESPERA:-90}"; GUARDAR="${GUARDAR:-3}"
ACTUAL="$VERSIONES/actual"; FALLIDA="$VERSIONES/fallida"
mkdir -p "$VERSIONES"
exec 9>"$VERSIONES/.cerrojo"; flock -n 9 || exit 0

git -C "$REPO" fetch -q origin "+refs/heads/$RAMA:refs/remotes/origin/$RAMA"
nueva="$(git -C "$REPO" rev-parse "refs/remotes/origin/$RAMA")"
antes="$(readlink "$ACTUAL" 2>/dev/null || true)"
[[ "${antes##*/}" == "$nueva" ]] && exit 0
# Una versión que ya falló no se reintenta sola: hace falta otro cambio en main.
[[ -f "$FALLIDA" && "$(cat "$FALLIDA")" == "$nueva" ]] && exit 0

destino="$VERSIONES/$nueva"
aviso() { echo "publicar: $*"; }
apuntar() { ln -sfn "$1" "$ACTUAL.nuevo" && mv -Tf "$ACTUAL.nuevo" "$ACTUAL"; }
quitar() { git -C "$REPO" worktree remove --force "$1" 2>/dev/null || true; }
sana() { local fin=$((SECONDS + ESPERA)); while ((SECONDS < fin)); do curl -fsS -m 5 -o /dev/null "$SALUD" && return 0; sleep 2; done; return 1; }

aviso "preparando $nueva"
quitar "$destino"; git -C "$REPO" worktree prune
git -C "$REPO" worktree add -q --detach "$destino" "$nueva"
if ! (cd "$destino" && bash -Eeuo pipefail -c "$PREPARAR"); then
  echo "$nueva" > "$FALLIDA"; quitar "$destino"
  aviso "no se pudo preparar; sigue la versión anterior"; exit 1
fi
apuntar "$destino"
if bash -Eeuo pipefail -c "$REINICIAR" && sana; then
  rm -f "$FALLIDA"; aviso "publicada $nueva"
else
  echo "$nueva" > "$FALLIDA"
  if [[ -n "$antes" && -d "$antes" ]]; then
    apuntar "$antes"; bash -Eeuo pipefail -c "$REINICIAR" || true
    if sana; then aviso "la nueva no respondía; se ha vuelto a la anterior"; else aviso "ERROR: tampoco responde la anterior"; fi
  else aviso "ERROR: la nueva no responde y no hay anterior"; fi
  exit 1
fi
# Conserva las últimas versiones por si hay que volver.
{ ls -1dt "$VERSIONES"/*/ | sed 's:/$::' | grep -E '/[0-9a-f]{40}$' | grep -vxF -e "$destino" -e "${antes:-$destino}" | tail -n "+$((GUARDAR - 1))" || true; } |
  while read -r vieja; do quitar "$vieja"; done
