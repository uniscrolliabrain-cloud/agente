#!/bin/bash
# Copia el campus al clon local de `agente`, aplica el parche si falta y construye el banco de pruebas.
set -euo pipefail
A="${AGENTE_DIR:?di dónde está el clon de agente}"; SALIDA="${SALIDA:?di dónde dejar la web de prueba}"; AQUI="$(cd "$(dirname "$0")/.." && pwd)"
W="$A/apps/web"; mkdir -p "$W/campus-local" "$W/src/workspaces/world-studio-v1/live/campus"
rsync -a --delete "$AQUI/live/campus/" "$W/src/workspaces/world-studio-v1/live/campus/"
rsync -a --delete "$AQUI/local/" "$W/campus-local/"
(cd "$A" && git checkout -q -- apps/web/src/workspaces/world-studio-v1/live/open-engine.ts apps/web/src/workspaces/world-studio-v1/live/doll.ts apps/web/src/workspaces/world-studio-v1/live/GranMundo.tsx); python3 "$AQUI/integracion/aplicar.py" "$W/src/workspaces/world-studio-v1/live"
cd "$W"; SALIDA="$SALIDA" npx vite build -c campus-local/vite.config.mjs 2>&1 | grep -vE '^$|chunk|dynamic|rollup' | tail -8
