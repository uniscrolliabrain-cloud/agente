#!/bin/bash
# La caja de una persona en El Mundo. Sin red, sin llaves y sin nada de nadie más. Si algo no cuadra, no arranca.
# Uso: code-sandbox-juego codex <argumentos>   (un juego, el de la carpeta actual)
#      code-sandbox-juego terminal              (los juegos que ya tiene esa persona)
set -euo pipefail
umask 077
modo="${1:?modo}"
shift
caja="${CODE_CAJA:?caja}"
app="${CODE_APP_ROOT:-/opt/agntia-code}"
cable="${CODE_JUEGO_CABLE:-/usr/local/lib/juego-cable.mjs}"
[[ "$caja" =~ ^(/[a-zA-Z0-9._-]+)+/[a-f0-9]{32}$ && "$(realpath -e -- "$caja")" == "$caja" ]] || exit 65
[[ -x /usr/bin/bwrap ]] || { echo CODE_SANDBOX_UNAVAILABLE >&2; exit 69; }
args=(--unshare-user --unshare-pid --unshare-ipc --unshare-uts --unshare-net --die-with-parent
 --cap-drop ALL --new-session --clearenv --proc /proc --dev /dev --tmpfs /tmp
 --ro-bind /usr /usr --ro-bind /bin /bin --ro-bind /sbin /sbin --ro-bind /lib /lib --dir /etc
 --setenv PATH /usr/local/bin:/usr/bin:/bin --setenv LANG C.UTF-8 --setenv TERM xterm-256color --setenv TMPDIR /tmp)
for p in /lib64 /etc/passwd /etc/group /etc/ld.so.cache; do
 [[ ! -e "$p" ]] || args+=(--ro-bind "$p" "$p")
done
# Un archivo no puede pasar de 100 MB: un juego que escribe sin parar no llena el disco de golpe.
ulimit -f 102400
case "$modo" in
codex)
 juego="$(pwd -P)"
 [[ "${juego%/*}" == "$caja/juegos" && "${juego##*/}" =~ ^j-[a-zA-Z0-9_-]{1,80}$ && ! -L "$juego" ]] || exit 65
 mkdir -p "$caja/motor"
 # La llave de esta ejecución, solo para su Estudio y su vídeo. Caduca al acabar.
 [[ -z "${CODE_TOOL_TOKEN:-}" ]] || args+=(--setenv CODE_TOOL_TOKEN "$CODE_TOOL_TOKEN")
 exec /usr/bin/bwrap "${args[@]}" --bind "$juego" "$juego" --bind "$caja/motor" /home/motor \
  --ro-bind "$caja/modelo" /run/modelo --ro-bind "$cable" /run/cable.mjs \
  --setenv HOME /home/motor --setenv AGNTIA_CODE dentro-de-la-caja --chdir "$juego" -- node /run/cable.mjs codex "$@"
 ;;
terminal)
 mkdir -p "$caja/casa" "$caja/terminal"
 # Cada juego entra por separado: desde dentro no se puede cambiar una carpeta por un enlace a otro sitio.
 args+=(--dir "$caja/juegos")
 for juego in "$caja"/juegos/j-*; do
  [[ -d "$juego" && ! -L "$juego" ]] || continue
  args+=(--bind "$juego" "$juego")
 done
 exec /usr/bin/bwrap "${args[@]}" --bind "$caja/casa" /home/juego --bind "$caja/terminal" "$caja/terminal" --ro-bind "$app" "$app" \
  --setenv HOME /home/juego --setenv USER juego --setenv SHELL /bin/bash --setenv CODE_TERMINAL_SOCKET "$caja/terminal/host.sock" \
  --setenv CODE_TERMINAL_CWD "$caja/juegos" --setenv TMUX_TMPDIR /tmp --chdir "$app" -- node --import tsx apps/server/src/code/terminal-host.ts
 ;;
*) exit 64 ;;
esac
