# CODE PMV — owner-only Fly coding machine
Independent experimental developer tool; not a new enterprise runtime.
The existing production API, worker, Computer Dockerfile and old stopped
machine/volume remain unchanged.

## Stage 1: install the CLI engines
Image: Dockerfile.coder (build context: apps/computer).
Pi 1.7.0, OpenCode 2.4.3, Node 22.22.0, pnpm 11.19.0.
Exact direct versions; transitive npm resolution and base image digest are
not yet frozen. Build-time version checks must pass. No secrets in image.
New persistent volume mounted at /workspace; home and repos survive restarts.
No public ports, no Docker socket, no production database credentials.
A single trusted founder uses both engines, one writer at a time.
The Fly Machine has normal outbound network access. This is not a
multi-tenant security boundary or the network-disabled Computer container.
Do not place production tokens, private keys or unrestricted GitHub credentials
inside this machine. Use a separate limited OpenRouter key with a spending cap.
GitHub: start read-only; configure a separate limited branch-write flow later.

## Deployment from a local checkout
Create a fresh volume ONLY after approving the additional Fly cost.
Keep the old stopped machine and its attached volume intact.
Use fly machine run (not fly deploy on the old app), without --port.
Run from apps/computer:

    fly volumes create code_pmv_workspace -a agente-eb4t4a -r ams -s 10
    fly machine run --dockerfile Dockerfile.coder -a agente-eb4t4a -r ams --name code-pmv --vm-cpus 2 --vm-memory 4096 --volume code_pmv_workspace:/workspace --autostart=false --autostop=off

Record the NEW machine ID. For SSH select only the new machine.
Fly SSH may default to root. Run the coding CLIs via coder-entrypoint
to use the unprivileged node account and persistent HOME:

    /usr/local/bin/coder-entrypoint coder-smoke
    /usr/local/bin/coder-entrypoint bash

From that unprivileged shell clone the authorized repo into /workspace/repos,
checkout a dedicated development branch and run pnpm install --frozen-lockfile
after reviewing scripts. Never push main. Confirm both engines with explicit
OpenRouter model selection and a small authorized prompt. Do not copy
credentials or their values into chat. Do not run both writers concurrently.
For CLI persistence across an SSH disconnect use tmux as node.
Do not assume automatic stop/restart preserves in-flight inference.

## Clave de OpenRouter (runtime)

The bridge and both engines read the single runtime name `OPENROUTER_API_KEY`
(`apps/server/src/code/bridge.ts` fails closed without it: `/models` reports
`configured=false` and `/runs` answers 503). It is a Fly app secret, never a
build argument: `coder-smoke` does not need it and the image bakes no key.

Existing sources, checked 2026-12-02:

- Doppler project `agntiapro`, config `prd` -> `OPENROUTER_API_KEY` (the JEV
  lane key the runtime already uses). It is the source the PMV reuses.
- GitHub repository secrets hold `OPEN_ROUTER_API_KEY` (the Slow lane account,
  a different name and a different account) and **no** `OPENROUTER_API_KEY`;
  the `production` environment holds no secrets. The deploy bindings in
  `.github/workflows/deploy.yml` therefore resolve that name from Doppler.

Connecting it is a manual dispatch of `.github/workflows/code-pmv-openrouter.yml`.
It reads the existing Doppler value and pins it as the PMV machine's own
environment (`OPENROUTER_API_KEY` in `config.env` of `8e422ec7167558`), because
app secrets are applied to the app's release machine and not to this standalone
one. The optional `import_key` input also imports the key as an app secret for
`agente-eb4t4a`; leave it off to avoid restarting the old Computer machine.
`flyctl` output is captured and redacted before printing, and the workflow never
writes to `agntiapro-api` or `agntiapro-worker`.

The same run verifies, printing results only: presence in the PID 1 environment,
inheritance by an unprivileged node process (the bridge runs as `node`),
`GET https://openrouter.ai/api/v1/key` HTTP status, one real completion per
engine, and, when `/workspace/repos/agente` has dependencies, the bridge's
`/health` and `/models` (`configured`). Without that checkout the run reports
`bridge_check=blocked(checkout_or_deps_missing)` instead of failing silently.

## Stage gates
1. Image build + CLI smoke + persistent file survives restart.
2. Authorized checkout + dependency installation + one actual model/tool
   interaction per engine, inspect diff and run tests.
3. Private authenticated bridge to CODE chat (session/stream/abort/resume);
   use native OpenCode sessions and Pi RPC rather than recreating the loops.
4. Actual UI dogfooding and bounded long-running work.
All gates NOT_RUN at authoring. Stage 1 is not an operational coder yet.
No public HTTP service, no production deployment or enterprise kernel changes.
