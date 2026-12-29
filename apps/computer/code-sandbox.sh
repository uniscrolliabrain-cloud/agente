#!/bin/bash
# Fail closed: no fallback to unrestricted engine execution.
set -euo pipefail
umask 077
engine="${1:?engine required}"
shift
# codex: use Codex externalSandbox policy; nested bubblewrap is rejected by CI kernels.
[[ "$engine" == codex ]] || exit 64
base=/workspace/repos/code-workspace
checkout="$(pwd -P)"
git_mount=()
if [[ "$checkout" != "$base" ]]; then
 [[ "$checkout" =~ ^/workspace/repos/wt-[a-zA-Z0-9_-]{1,80}$ ]] || exit 65
 session="${checkout##*/wt-}"
 [[ "$(git -C "$checkout" rev-parse --path-format=absolute --git-common-dir)" == "$base/.git" ]] || exit 65
 [[ "$(git -C "$checkout" rev-parse --absolute-git-dir)" == "$base/.git/worktrees/wt-$session" ]] || exit 65
 [[ "$(git -C "$checkout" symbolic-ref --short HEAD)" == "code/$session" ]] || exit 65
 # Linked worktrees share Git objects and refs; other working directories stay unmounted.
 git_mount=(--dir "$base" --bind "$base/.git" "$base/.git")
fi
[[ -x /usr/bin/bwrap ]] || { echo CODE_SANDBOX_UNAVAILABLE >&2; exit 69; }
home=/workspace/engine-home
mkdir -p "$home"/{.config,.local/share,.local/state,.cache}
# No bridge home, maintenance checkout, host proc, or host /workspace mount.
# Network is shared for inference and package downloads; no infrastructure
# credentials may be supplied except scoped GitHub and inference credentials.
args=(--unshare-user --unshare-pid --unshare-ipc --unshare-uts --die-with-parent
 --cap-drop ALL --new-session --proc /proc --dev /dev --tmpfs /tmp
 --ro-bind /usr /usr --ro-bind /bin /bin --ro-bind /sbin /sbin
 --ro-bind /lib /lib --dir /etc --dir /workspace --dir /workspace/repos
 "${git_mount[@]}" --bind "$checkout" "$checkout" --bind "$home" "$home"
 --setenv HOME "$home" --setenv XDG_CONFIG_HOME "$home/.config"
 --setenv XDG_DATA_HOME "$home/.local/share" --setenv XDG_STATE_HOME "$home/.local/state"
 --setenv XDG_CACHE_HOME "$home/.cache" --setenv TMPDIR /tmp
 --setenv PATH /workspace/home/code-bin:/usr/local/bin:/usr/bin:/bin
 --unsetenv CODE_STATE_ROOT --unsetenv CODE_REPOS_ROOT --unsetenv CODE_TMUX_SOCKET
 --unsetenv PNPM_HOME --unsetenv COREPACK_HOME --chdir "$checkout")
[[ ! -d /workspace/home/code-bin ]] || args+=(--dir /workspace/home --ro-bind /workspace/home/code-bin /workspace/home/code-bin)
for p in /lib64 /etc/resolv.conf /etc/hosts /etc/nsswitch.conf /etc/passwd /etc/group /etc/ssl /etc/ca-certificates /etc/ld.so.cache; do
 [[ ! -e "$p" ]] || args+=(--ro-bind "$p" "$p")
done
# Optional single-file mount supplied only by the trusted CLI after verification.
# Do not expose the state directory or other runs.
if [[ -n "${CODE_ATTACHMENT_FILE:-}" ]]; then
 source_file="$CODE_ATTACHMENT_FILE"
 state_root="$(realpath -e -- "${CODE_STATE_ROOT:?state root required}")"
 [[ "$source_file" == "$state_root"/attachments/* ]] || exit 65
 relative_file="${source_file#"$state_root"/attachments/}"
 [[ "$relative_file" =~ ^[a-zA-Z0-9_-]{1,80}/[a-f0-9-]{36}/[a-f0-9-]{36}\.bin$ ]] || exit 65
 [[ -f "$source_file" && ! -L "$source_file" && "$(realpath -e -- "$source_file")" == "$source_file" ]] || exit 65
 args+=(--dir /run --dir /run/code-attachments --ro-bind "$source_file" /run/code-attachments/input.bin)
fi
# Collection paths are supplied as five bounded slots, never a directory mount.
if [[ -n "${CODE_ATTACHMENT_COUNT:-}" ]]; then
 [[ -z "${CODE_ATTACHMENT_FILE:-}" && "$CODE_ATTACHMENT_COUNT" =~ ^[1-5]$ ]] || exit 65
 state_root="$(realpath -e -- "${CODE_STATE_ROOT:?state root required}")"
 args+=(--dir /run --dir /run/code-attachments)
 scope=""
 for ((i=1;i<=CODE_ATTACHMENT_COUNT;i++)); do
  slot="CODE_ATTACHMENT_PATH_$i"
  source_file="${!slot:?attachment path required}"
  [[ "$source_file" == "$state_root"/attachments/* ]] || exit 65
  relative_file="${source_file#"$state_root"/attachments/}"
  [[ "$relative_file" =~ ^[a-zA-Z0-9_-]{1,80}/[a-f0-9-]{36}/[a-f0-9-]{36}\.bin$ ]] || exit 65
  file_scope="${relative_file%/*}"
  [[ -z "$scope" || "$scope" == "$file_scope" ]] || exit 65
  scope="$file_scope"
  [[ -f "$source_file" && ! -L "$source_file" && "$(realpath -e -- "$source_file")" == "$source_file" ]] || exit 65
  args+=(--ro-bind "$source_file" "/run/code-attachments/input-$i.bin")
 done
fi
# Ethical Hacker works on a second repository; nobody else sees it.
if [[ "${CODE_ETHICAL:-0}" == 1 && -d /workspace/repos/agntia-ciberseguridad/.git && ! -L /workspace/repos/agntia-ciberseguridad ]]; then
 args+=(--bind /workspace/repos/agntia-ciberseguridad /workspace/repos/agntia-ciberseguridad)
fi
# Use the native gh credential helper without writing a token to Git config.
# Limit automatic credential lookup to github.com HTTPS.
if [[ -n "${GH_TOKEN:-${GITHUB_TOKEN:-}}" ]]; then
 args+=(--setenv GIT_CONFIG_COUNT 2
  --setenv GIT_CONFIG_KEY_0 credential.https://github.com.helper
  --setenv GIT_CONFIG_VALUE_0 ""
  --setenv GIT_CONFIG_KEY_1 credential.https://github.com.helper
  --setenv GIT_CONFIG_VALUE_1 "!gh auth git-credential")
fi
args+=(--unsetenv CODE_ATTACHMENT_FILE --unsetenv CODE_ATTACHMENT_COUNT)
for i in 1 2 3 4 5; do args+=(--unsetenv "CODE_ATTACHMENT_PATH_$i"); done
exec /usr/bin/bwrap "${args[@]}" -- "$engine" "$@"
