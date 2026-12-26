#!/bin/bash
# Fotos de un modelo 3D para revisarlo. Uso: blender-fotos modelo.glb [carpeta] [fotograma]
set -euo pipefail
[ $# -ge 1 ] || { sed -n '2s/^# //p' "$0"; exit 2; }
blender -b --factory-startup --python-exit-code 1 --python /usr/local/lib/blender-fotos.py -- "$@" 2>&1 | grep -E '^(foto|datos|Solo|El archivo|Error|.*Error:)' 
exit "${PIPESTATUS[0]}"
