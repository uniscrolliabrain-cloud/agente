// Machine-local roots for the private Computer. Defaults are the provisioned PMV
// paths; overrides exist so the same code can be exercised against a throwaway
// directory with the real binaries and the real tmux, never a mock of them.
export const codeStateRoot = () => process.env.CODE_STATE_ROOT ?? "/workspace/home/.code-pmv";
export const codeReposRoot = () => process.env.CODE_REPOS_ROOT ?? "/workspace/repos";
export const codeBridgePort = () => Number(process.env.CODE_BRIDGE_PORT ?? "8789");
export const codeBridgeHost = () => process.env.CODE_BRIDGE_HOST ?? "127.0.0.1";
