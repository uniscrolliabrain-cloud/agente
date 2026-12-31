#!/bin/bash
# Agntia Code de El Mundo: el proceso principal de su propio contenedor. Nunca comparte contenedor, disco ni llave con el del fundador.
set -euo pipefail
umask 077
[ -x /usr/bin/bwrap ] || { echo CODE_SANDBOX_UNAVAILABLE >&2; exit 69; }
[ ! -e /workspace/repos/code-workspace ] || { echo "Este disco es el de Agntia Code del fundador: usa otro" >&2; exit 78; }
[ -n "${AGNTIA_CODE:-}" ] || { echo "Falta AGNTIA_CODE, la llave de OpenRouter de El Mundo" >&2; exit 78; }
[ "${#CODE_BRIDGE_TOKEN}" -ge 32 ] || { echo "CODE_BRIDGE_TOKEN tiene que tener 32 letras o más" >&2; exit 78; }
export CODE_JUEGO_RAIZ=/workspace/personas CODE_APP_ROOT=/opt/agntia-code CODE_SANDBOX_LAUNCHER=/usr/local/bin/code-sandbox-juego
export CODE_BRIDGE_HOST="${CODE_BRIDGE_HOST:-0.0.0.0}" CODE_BRIDGE_PORT=8789 CODE_JUEGO_TOPE_USD="${CODE_JUEGO_TOPE_USD:-2}"
# El primero es el que se usa. Los demás solo pasan si alguien los pide por su nombre.
export CODE_OPENROUTER_MODELS="${CODE_OPENROUTER_MODELS:-deepseek/deepseek-v4.1-flash-1214,deepseek/deepseek-v3.2}"
cd /opt/agntia-code
exec node --import tsx apps/server/src/code/juego/cajas.ts
