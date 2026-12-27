#!/bin/bash
# Enciende o apaga SOLO la antesala según lo elegido en Ajustes. No toca la app real ni borra datos.
set -euo pipefail
F=/var/lib/agntia/antesala-interruptor
[ -f "$F" ] && [ ! -L "$F" ] || exit 0
if [ "$(head -c 1 "$F")" = 0 ]; then
  systemctl stop publicar-antesala.timer
  # Si está instalando una versión, que termine: a medias dejaría la carpeta sin acabar.
  for _ in $(seq 120); do [ "$(systemctl is-active publicar-antesala.service || true)" = activating ] || break; sleep 5; done
  systemctl stop agntia-antesala.service postgresql@18-antesala.service
else
  systemctl start postgresql@18-antesala.service agntia-antesala.service publicar-antesala.timer
fi
