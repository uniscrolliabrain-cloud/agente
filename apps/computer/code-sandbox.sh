#!/bin/bash
# Fail closed: no fallback to unrestricted engine execution.
set -euo pipefail
umask 077
engine="${1:?engine required}"
shift
case "$engine" in pi|opencode|openhands) ;; *) exit 64;; esac
checkout=/workspace/repos/code-workspace
[[ "$(pwd -P)" == "$checkout" ]] || exit 65
[[ -x /usr/bin/bwrap ]] || { echo CODE_SANDBOX_UNAVAILABLE >&2; exit 69; }
home=/workspace/engine-home
mkdir -p "$home"/{.config,.local/share,.local/state,.cache}
# No bridge home, maintenance checkout, host proc, or host /workspace mount.
# Network is shared for inference and package downloads; no infrastructure
# credentials may be supplied. Provider inference credentials remain visible.
args=(--unshare-user --unshare-pid --unshare-ipc --unshare-uts --die-with-parent
 --cap-drop ALL --new-session --proc /proc --dev /dev --tmpfs /tmp
 --ro-bind /usr /usr --ro-bind /bin /bin --ro-bind /sbin /sbin
 --ro-bind /lib /lib --dir /etc --dir /workspace --dir /workspace/repos
 --bind "$checkout" "$checkout" --bind "$home" "$home"
 --setenv HOME "$home" --setenv XDG_CONFIG_HOME "$home/.config"
 --setenv XDG_DATA_HOME "$home/.local/share" --setenv XDG_STATE_HOME "$home/.local/state"
 --setenv XDG_CACHE_HOME "$home/.cache" --setenv TMPDIR /tmp
 --setenv PATH /workspace/home/code-bin:/usr/local/bin:/usr/bin:/bin
 --unsetenv CODE_STATE_ROOT --unsetenv CODE_REPOS_ROOT --unsetenv CODE_TMUX_SOCKET
 --unsetenv PNPM_HOME --unsetenv COREPACK_HOME --chdir "$checkout")
if [[ -d /opt/uv/tools/openhands && -d /opt/uv/python ]]; then
 args+=(--dir /opt/uv --ro-bind /opt/uv/tools/openhands /opt/uv/tools/openhands
        --ro-bind /opt/uv/python /opt/uv/python)
else
 args+=(--dir /workspace/home --ro-bind /workspace/home/code-bin /workspace/home/code-bin
        --dir /workspace/home/.local/share/uv
        --ro-bind /workspace/home/.local/share/uv/tools/openhands /workspace/home/.local/share/uv/tools/openhands
        --ro-bind /workspace/home/.local/share/uv/python /workspace/home/.local/share/uv/python)
fi
for p in /lib64 /etc/resolv.conf /etc/hosts /etc/nsswitch.conf /etc/passwd /etc/group /etc/ssl /etc/ca-certificates /etc/ld.so.cache; do
 [[ ! -e "$p" ]] || args+=(--ro-bind "$p" "$p")
done
exec /usr/bin/bwrap "${args[@]}" -- "$engine" "$@"
