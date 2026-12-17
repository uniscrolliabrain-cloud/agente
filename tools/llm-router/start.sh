#!/usr/bin/env bash
# Arranca el router solo en esta maquina (127.0.0.1).
set -euo pipefail
cd "$(dirname "$0")"
for name in ROUTER_NVIDIA_KEY ROUTER_OPENROUTER_KEY ROUTER_MASTER_KEY; do
  if [ -z "${!name:-}" ]; then
    echo "Falta la variable $name" >&2
    exit 1
  fi
done
exec litellm --config "${ROUTER_CONFIG:-litellm.yaml}" --host 127.0.0.1 --port "${ROUTER_PORT:-4000}"
