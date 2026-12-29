#!/bin/sh
# Entrar en Claude o en Codex desde el movil: da un enlace y se confirma en el navegador.
case "${1:-}" in
  claude) exec claude auth login ;;
  codex) exec codex login --device-auth ;;
  *) echo "Escribe:  entrar claude   o   entrar codex" ;;
esac
