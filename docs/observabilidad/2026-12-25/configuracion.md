# Configuración y variables de entorno
Generado 2026-12-25T11:06:34.680Z · main `6448c899d`

- Variables que lee el código: 276 (+12)
- Sin documentar: 85 (+6) (de ellas parecen secretos: 7)

## Variables nuevas desde ayer · 12
- `MAIL_TENANT` — sin documentar
- `MAIL_DOMAIN`
- `MAIL_INBOUND_SECRET`
- `CODE_VIDEO_URL`
- `CODE_VIDEO_TOKEN`
- `CODE_TERMINAL_ENABLED` — sin documentar
- `CODE_TERMINAL_SOCKET` — sin documentar
- `CODE_TERMINAL_SERVER` — sin documentar
- `CODE_TERMINAL_CWD` — sin documentar
- `SIMLI_API_KEY`
- `SIMLI_FACE_ID`
- `WORLD_ASSETS_URL` — sin documentar

## Sin documentar (añadir a docs/manual/06-CONFIGURACION.md o .env.example)
| Variable | Secreto | Dónde se lee |
| --- | --- | --- |
| `ACME_ADMIN_PASSWORD` | sí | `scripts/provision-acme-tenant.ts` |
| `ACME_USER_PASSWORD` | sí | `scripts/seed-acme.ts` |
| `ACME_WHATSAPP_KEY` | sí | `scripts/seed-acme.ts` |
| `ACTION_DISPATCH_STUCK_MS` |  | `apps/server/src/actions.ts` |
| `AGNTIA_BUSCADOR_DIR` |  | `apps/server/src/engine/search/store.ts` |
| `AGNTIA_CODE` |  | `apps/server/src/code/bridge.ts` |
| `AGNTIA_MEDIA_MAX_MB` |  | `apps/server/src/files.ts` |
| `AGNTIA_TERMUX_REFRESH` |  | `apps/web/vite.config.ts` |
| `CHAT_FIRST_BYTE_MS` |  | `apps/server/src/engine/conversation.ts` |
| `CHAT_TOTAL_MS` |  | `apps/server/src/engine/conversation.ts` |
| `CHROMIUM_PATH` |  | `scripts/check-cognition-timeline.mjs` |
| `CODE_ALLOWED_CHECKOUT` |  | `apps/server/src/code/bridge.ts` |
| `CODE_ATTACHMENT_EXECUTION_ENABLED` |  | `apps/server/src/app.ts`, `apps/server/src/code/bridge.ts` |
| `CODE_ATTACHMENT_ID` |  | `apps/server/src/code/cli.ts` |
| `CODE_ATTACHMENT_REFS` |  | `apps/server/src/code/cli.ts` |
| `CODE_ATTACHMENT_SHA256` |  | `apps/server/src/code/cli.ts` |
| `CODE_ATTACHMENT_TRANSFER_ENABLED` |  | `apps/server/src/app.ts`, `apps/server/src/code/bridge.ts` |
| `CODE_BRIDGE_HOST` |  | `apps/server/src/code/state.ts` |
| `CODE_BRIDGE_PORT` |  | `apps/server/src/code/state.ts` |
| `CODE_BRIDGE_TOKEN` | sí | `apps/server/src/app.ts`, `apps/server/src/code/bridge.ts` |
| `CODE_BRIDGE_URL` |  | `apps/server/src/app.ts` |
| `CODE_CHAT_RUN_ID` |  | `apps/server/src/code/cli.ts` |
| `CODE_CHROMIUM_PATH` |  | `apps/worker/code-browser-smoke.mjs` |
| `CODE_CODEX_MODEL` |  | `apps/server/src/code/bridge.ts` |
| `CODE_EXECUTION_CERTIFIED` |  | `apps/server/src/app.ts` |
| `CODE_MULTIPLE_ATTACHMENTS_ENABLED` |  | `apps/server/src/app.ts`, `apps/server/src/code/bridge.ts`, `apps/server/src/code/cli.ts` |
| `CODE_OPENROUTER_MODELS` |  | `apps/server/src/code/bridge.ts` |
| `CODE_PROXY_ENABLED` |  | `apps/server/src/app.ts` |
| `CODE_REPOS_ROOT` |  | `apps/server/src/code/state.ts` |
| `CODE_RUN_ENABLED` |  | `apps/server/src/app.ts` |
| `CODE_RUN_IDLE_MS` |  | `apps/server/src/code/bridge.ts` |
| `CODE_RUN_MAX_INPUT_TOKENS` | sí | `apps/server/src/code/cli.ts` |
| `CODE_RUN_MAX_MS` |  | `apps/server/src/code/bridge.ts` |
| `CODE_SANDBOX_LAUNCHER` |  | `apps/server/src/code/bridge.ts`, `apps/server/src/code/cli.ts`, `apps/server/src/code/runner.ts` |
| `CODE_SANDBOX_REQUIRED` |  | `apps/server/src/code/bridge.ts`, `apps/server/src/code/cli.ts`, `apps/server/src/code/runner.ts` |
| `CODE_SESSION_WORKTREES` |  | `apps/server/src/code/bridge.ts` |
| `CODE_STATE_ROOT` |  | `apps/server/src/code/state.ts` |
| `CODE_TERMINAL_CWD` |  | `apps/server/src/code/terminal-host.ts` |
| `CODE_TERMINAL_ENABLED` |  | `apps/server/src/code/bridge.ts` |
| `CODE_TERMINAL_SERVER` |  | `apps/server/src/code/terminal-host.ts` |
| `CODE_TERMINAL_SOCKET` |  | `apps/server/src/code/bridge.ts`, `apps/server/src/code/terminal-host.ts` |
| `CODE_TMUX_SOCKET` |  | `apps/server/src/code/terminal-host.ts` |
| `CODE_TOOL_TOKEN` | sí | `apps/server/src/code/tool-client.mjs` |
| `CODE_TOOL_URL` |  | `apps/server/src/code/tool-client.mjs` |
| `CODE_WORK_DEFAULT_CHECKOUT` |  | `apps/server/src/engine/service.ts` |
| `COGNITION_V2_EMBEDDED_WORKER` |  | `apps/server/src/app.ts`, `apps/server/src/index.ts` |
| `COGNITION_V2_LONGITUDINAL_ENABLED` |  | `apps/server/src/engine/cognition/v2/runtime.ts` |
| `COGNITION_V2_PERSONA_TENANTS` |  | `apps/server/src/app.ts` |
| `COGNITION_V2_TENANTS` |  | `apps/server/src/app.ts` |
| `DATABASE_CA_FILE` |  | `apps/server/src/db.ts` |
| `HOST` |  | `apps/server/src/config.ts`, `scripts/provision-agntia.ts`, `scripts/verify-vertical-slice.ts` |
| `IAMOTION_ASSET_GRANTS` |  | `apps/server/src/engine/capabilities/final-child-packages.ts`, `apps/server/src/engine/iamotion-v2/install.ts` |
| `MAIL_TENANT` |  | `apps/server/src/app.ts` |
| `MAITREYA_EMAIL_FROM` |  | `apps/server/src/maitreya-signup.ts` |
| `MAITREYA_OWNER_EMAIL` |  | `apps/server/src/maitreya-signup.ts` |
| `MAITREYA_RECOVERY_EMAIL` |  | `apps/server/src/maitreya-signup.ts` |
| `METRICS_ALLOW_LOCAL_ADMIN` |  | `apps/server/src/metrics-exporter.ts` |
| `MODEL` |  | `apps/server/src/config.ts` |
| `OBSERVER_LLM_CAPACITY` |  | `apps/server/src/app.ts` |
| `OBSERVER_LLM_DAILY_LIMIT` |  | `apps/server/src/app.ts` |
| `OBSERVER_LLM_ENABLED` |  | `apps/server/src/app.ts` |
| `OBSERVER_SEMANTIC_ENABLED` |  | `apps/server/src/app.ts` |
| `OM_CHANNEL` |  | `apps/worker/om-chat-acceptance.mjs` |
| `OM_PROMPT` |  | `apps/worker/om-chat-acceptance.mjs` |
| `OM_URL` |  | `apps/worker/om-chat-acceptance.mjs` |
| `PMV_DATA_DIR` |  | `scripts/pmv-agentes.ts` |
| `PMV_EMAIL` |  | `scripts/pmv-agentes.ts` |
| `PMV_EMPRESA` |  | `scripts/pmv-agentes.ts` |
| `PMV_PORT` |  | `scripts/pmv-agentes.ts` |
| `PMV_TENANT` |  | `scripts/pmv-agentes.ts` |
| `PORT` |  | `apps/server/src/config.ts`, `apps/worker/src/demo-entry.ts`, `scripts/run-demo.ts` |
| `PREFIX` |  | `scripts/termux-db.mjs`, `scripts/termux-equipo.mjs` |
| `RESEND_BUSINESS_SENDERS` |  | `apps/server/src/app.ts` |
| `RESEND_WEBHOOK_SECRET` | sí | `apps/server/src/app.ts` |
| `SALES_QUOTE_SNAPSHOTS` |  | `apps/server/src/engine/capabilities/sales-bootstrap.ts` |
| `SHEET_CDP_URL` |  | `apps/web/tests/mobile-sheet-playwright.mjs`, `apps/web/tests/mobile-sheet.mjs` |
| `SHEET_EXPECTED_SHA` |  | `apps/web/tests/mobile-sheet.mjs` |
| `SHEET_PLAYWRIGHT_MODULE` |  | `apps/web/tests/mobile-sheet-playwright.mjs` |
| `SHEET_TEST_URL` |  | `apps/web/tests/mobile-sheet-playwright.mjs`, `apps/web/tests/mobile-sheet.mjs` |
| `TASK_MAX_ATTEMPTS` |  | `apps/server/src/engine/worker.ts` |
| `TMPDIR` |  | `apps/server/src/demo/entry.ts`, `scripts/termux-equipo.mjs` |
| `VITE_CHAT_UX_V2` |  | `apps/web/src/components/ChatPanel.tsx` |
| `VIVA_DOMAIN_PUBLICATION_REQUIRED` |  | `scripts/provision-vertical-slice.ts` |
| `WORKER_AUTHZ_CACHE_MS` |  | `apps/server/src/engine/worker.ts` |
| `WORLD_ASSETS_URL` |  | `apps/server/src/worlds.ts` |
