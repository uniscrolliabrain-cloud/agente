#!/bin/bash
# El proceso del terminal «Servidor»: solo abre esa conexión y corre con su propio usuario.
set -euo pipefail
umask 007
cd /opt/agntia-code
exec node --import tsx apps/server/src/code/terminal-host.ts
