# Agntia Code

Parte del [mapa de Agntia](../MAPA.md). 87 piezas, con enlaces fijados a [`a33b6f0e9`](https://github.com/uniscrolliabrain-cloud/agente/tree/a33b6f0e96af85fb079904fc21a17d84df312006) (26-12-2026). Sin marca, el código usa la pieza; no significa que se haya probado a mano. «Sin pantalla»: la app no llama a esa ruta. «Sin etiqueta»: la variable no está explicada en ningún manual.

## Capacidades: lo que saben hacer

- `computer_command` · [bootstrap.ts:40](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/bootstrap.ts#L40): Usar su ordenador.
- `code_run` · [bootstrap.ts:49](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/bootstrap.ts#L49): Mandar una tarea de programación.
- `code_await` · [bootstrap.ts:50](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/bootstrap.ts#L50): Esperar esa tarea.

## Cajones: dónde se guarda

- `browser-downloads` · [browser.ts:285](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/browser.ts#L285): Descargas del navegador de los agentes.
- `browsers` · [browser.ts:129](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/browser.ts#L129) y [workspace.ts:481](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/workspace.ts#L481) y [service.ts:1295](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/service.ts#L1295): Navegadores abiertos.
- `code_campaign` · [code-campaign-store.ts:63](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/code-campaign-store.ts#L63): Campañas de programación.
- `code_macroturn` · [code-campaign-store.ts:95](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/code-campaign-store.ts#L95): Tandas de trabajo de programación.
- `computer-commands` · [computer.ts:498](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/computer.ts#L498): Órdenes al ordenador de los agentes.
- `computer-state` · [computer.ts:442](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/computer.ts#L442): Estado de ese ordenador.

## Avisos: qué ha pasado

- `code.run.progress` · [sop-executor.ts:786](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/sop-executor.ts#L786): Avance de una tarea de programación.

## Rutas: lo que la app pide

### El navegador de los agentes

- `GET /api/browsers/:id` · [app.ts:2032](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2032) **Sin pantalla.**
- `GET /api/browsers/:id/console` · [app.ts:2059](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2059) **Sin pantalla.**
- `GET /api/browsers/:id/preview` · [app.ts:2054](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2054) **Sin pantalla.**
- `GET /api/browsers/:id/read` · [app.ts:2043](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2043) **Sin pantalla.**
- `POST /api/browsers` · [app.ts:2028](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2028) **Sin pantalla.**
- `POST /api/browsers/:id/close` · [app.ts:2040](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2040) **Sin pantalla.**
- `POST /api/browsers/:id/console` · [app.ts:2067](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2067) **Sin pantalla.**
- `POST /api/browsers/:id/import-downloads` · [app.ts:2051](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2051) **Sin pantalla.**
- `POST /api/browsers/:id/navigate` · [app.ts:2036](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2036) **Sin pantalla.**
- `POST /api/browsers/:id/reopen` · [app.ts:2046](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2046) **Sin pantalla.**

### Agntia Code

- `GET /api/code/video/media/:project/:kind/:asset` · [app.ts:690](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L690)
- `PATCH /api/code/video/projects/:project` · [app.ts:1264](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1264)
- `POST /api/code/video/media-session` · [app.ts:1240](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1240)
- `PUT /api/code/video/projects/:project/uploads/:upload/:offset` · [app.ts:1248](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1248)

### El ordenador de los agentes

- `GET /api/computer` · [computer-routes.ts:23](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/computer-routes.ts#L23) **Sin pantalla.**
- `GET /api/computer/files` · [computer-routes.ts:38](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/computer-routes.ts#L38) **Sin pantalla.**
- `GET /api/computer/health` · [computer-routes.ts:24](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/computer-routes.ts#L24) **Sin pantalla.**
- `POST /api/computer/commands` · [computer-routes.ts:31](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/computer-routes.ts#L31) **Sin pantalla.**
- `POST /api/computer/files/export` · [computer-routes.ts:59](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/computer-routes.ts#L59) **Sin pantalla.**
- `POST /api/computer/files/import` · [computer-routes.ts:51](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/computer-routes.ts#L51) **Sin pantalla.**
- `POST /api/computer/files/mkdir` · [computer-routes.ts:47](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/computer-routes.ts#L47) **Sin pantalla.**
- `POST /api/computer/files/read` · [computer-routes.ts:39](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/computer-routes.ts#L39) **Sin pantalla.**
- `POST /api/computer/files/write` · [computer-routes.ts:43](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/computer-routes.ts#L43) **Sin pantalla.**
- `POST /api/computer/start` · [computer-routes.ts:29](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/computer-routes.ts#L29) **Sin pantalla.**
- `POST /api/computer/stop` · [computer-routes.ts:30](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/computer-routes.ts#L30) **Sin pantalla.**

### GitHub

- `GET /api/github/status` · [app.ts:2016](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2016)
- `POST /api/github/connect` · [app.ts:2017](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2017)
- `POST /api/github/disconnect` · [app.ts:2024](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2024)

## Interruptores y ajustes

### Encienden una función

- `COMPUTER_ENABLED` · [config.ts:219](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L219): Ordenador propio de los agentes. **Enciende algo.**

### Programación y ordenador

- `AGNTIA_CODE` · [providers.ts:2](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/providers.ts#L2) **Sin etiqueta.**
- `BROWSER_NAV_MS` · [config.ts:275](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L275)
- `BROWSER_WORKER_URL` · [config.ts:216](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L216)
- `CODE_ALLOWED_CHECKOUT` · [bridge.ts:233](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/bridge.ts#L233) **Sin etiqueta.**
- `CODE_ATTACHMENT_EXECUTION_ENABLED` · [app.ts:1351](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1351) **Sin etiqueta.**
- `CODE_ATTACHMENT_ID` · [cli.ts:63](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/cli.ts#L63) **Sin etiqueta.**
- `CODE_ATTACHMENT_REFS` · [cli.ts:65](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/cli.ts#L65) **Sin etiqueta.**
- `CODE_ATTACHMENT_SHA256` · [cli.ts:64](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/cli.ts#L64) **Sin etiqueta.**
- `CODE_ATTACHMENT_TRANSFER_ENABLED` · [app.ts:1351](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1351) **Sin etiqueta.**
- `CODE_BRIDGE_HOST` · [state.ts:7](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/state.ts#L7) **Sin etiqueta.**
- `CODE_BRIDGE_PORT` · [state.ts:6](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/state.ts#L6) **Sin etiqueta.**
- `CODE_BRIDGE_TOKEN` · [app.ts:696](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L696) **Sin etiqueta.**
- `CODE_BRIDGE_URL` · [app.ts:148](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L148) **Sin etiqueta.**
- `CODE_CHAT_RUN_ID` · [cli.ts:68](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/cli.ts#L68) **Sin etiqueta.**
- `CODE_CODEX_MODEL` · [bridge.ts:521](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/bridge.ts#L521) **Sin etiqueta.**
- `CODE_EXECUTION_CERTIFIED` · [app.ts:1235](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1235) **Sin etiqueta.**
- `CODE_MULTIPLE_ATTACHMENTS_ENABLED` · [app.ts:1354](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1354) **Sin etiqueta.**
- `CODE_OPENROUTER_MODELS` · [bridge.ts:522](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/bridge.ts#L522) **Sin etiqueta.**
- `CODE_PROXY_ENABLED` · [app.ts:697](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L697) **Sin etiqueta.**
- `CODE_REPOS_ROOT` · [state.ts:5](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/state.ts#L5) **Sin etiqueta.**
- `CODE_RUN_ENABLED` · [app.ts:1209](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1209) **Sin etiqueta.**
- `CODE_RUN_IDLE_MS` · [bridge.ts:94](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/bridge.ts#L94) **Sin etiqueta.**
- `CODE_RUN_MAX_INPUT_TOKENS` · [cli.ts:110](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/cli.ts#L110) **Sin etiqueta.**
- `CODE_RUN_MAX_MS` · [bridge.ts:93](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/bridge.ts#L93) **Sin etiqueta.**
- `CODE_SANDBOX_LAUNCHER` · [bridge.ts:165](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/bridge.ts#L165) **Sin etiqueta.**
- `CODE_SANDBOX_REQUIRED` · [bridge.ts:165](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/bridge.ts#L165) **Sin etiqueta.**
- `CODE_SESSION_WORKTREES` · [bridge.ts:243](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/bridge.ts#L243) **Sin etiqueta.**
- `CODE_STATE_ROOT` · [state.ts:4](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/state.ts#L4) **Sin etiqueta.**
- `CODE_TERMINAL_CWD` · [terminal-host.ts:93](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/terminal-host.ts#L93) **Sin etiqueta.**
- `CODE_TERMINAL_ENABLED` · [bridge.ts:101](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/bridge.ts#L101) **Sin etiqueta.**
- `CODE_TERMINAL_SERVER` · [terminal-host.ts:90](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/terminal-host.ts#L90) **Sin etiqueta.**
- `CODE_TERMINAL_SOCKET` · [bridge.ts:101](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/bridge.ts#L101) **Sin etiqueta.**
- `CODE_TMUX_SOCKET` · [terminal-host.ts:93](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/terminal-host.ts#L93) **Sin etiqueta.**
- `CODE_VIDEO_TOKEN` · [bridge.ts:99](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/bridge.ts#L99)
- `CODE_VIDEO_URL` · [bridge.ts:99](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/bridge.ts#L99)
- `CODE_WORK_DEFAULT_CHECKOUT` · [service.ts:1781](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/service.ts#L1781) **Sin etiqueta.**
- `COMPUTER_CLIENT_MS` · [config.ts:272](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L272)
- `COMPUTER_COMMAND_MS` · [config.ts:271](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L271)
- `COMPUTER_CPUS` · [config.ts:224](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L224)
- `COMPUTER_DEPLOYMENT_ID` · [config.ts:221](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L221)
- `COMPUTER_IMAGE` · [config.ts:220](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L220)
- `COMPUTER_MEMORY_MB` · [config.ts:223](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L223)
- `COMPUTER_PIDS` · [config.ts:225](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L225)
- `DOPPLER_PROJECT` · [connections.ts:52](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/connections.ts#L52)
- `DOPPLER_TOKEN` · [connections.ts:52](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/connections.ts#L52)
- `GITHUB_CLIENT_ID` · [oauth-login.ts:83](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/oauth-login.ts#L83)
- `GITHUB_CLIENT_SECRET` · [oauth-login.ts:84](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/oauth-login.ts#L84)
- `GITHUB_RUN_ID` · [direccion.ts:44](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/observe/direccion.ts#L44) **Sin etiqueta.**
