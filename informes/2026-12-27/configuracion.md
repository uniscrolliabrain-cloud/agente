# Configuración y variables de entorno
Generado 2026-12-27T10:47:56.969Z · main `d6e0cfc80`

- Variables que lee el código: 301 (+19)
- Sin documentar: 88 (+3) (de ellas parecen secretos: 8)

## Variables nuevas desde ayer · 22
- `ANDROID_ASSET_LINKS_SHA256`
- `WEB_PUSH_VAPID_SUBJECT`
- `WEB_PUSH_VAPID_PUBLIC_KEY`
- `WEB_PUSH_VAPID_PRIVATE_KEY`
- `AGNTIA_AUTONOMOUS_TENANT` — sin documentar
- `ELIA_URL`
- `ELIA_MODEL`
- `ELIA` — sin documentar
- `COGNITION_V2_SLOW_ALONE_PER_DAY`
- `KNOWLEDGE_RECORDING_LLM_MODEL`
- `KNOWLEDGE_RECORDING_LLM_API_KEY`
- `QA_OUTPUT_DIR` — sin documentar
- `QA_CHROMIUM_EXECUTABLE` — sin documentar
- `VITE_PUBLIC_DEMO` — sin documentar
- `CAMERA_PLAYWRIGHT_MODULE` — sin documentar
- `CAMERA_CHROMIUM_PATH` — sin documentar
- `CAMERA_TEST_URL` — sin documentar
- `CAMERA_SHOTS` — sin documentar
- `EXAMEN_DATABASE_URL` — sin documentar
- `EXAMEN_TOPE_TOKENS` — sin documentar
- `EXAMEN_INFORME` — sin documentar
- `RESTORE_DATABASE_URL`

## Sin documentar (añadir a docs/manual/06-CONFIGURACION.md o .env.example)
| Variable | Secreto | Dónde se lee |
| --- | --- | --- |
| `ACME_ADMIN_PASSWORD` | sí | `scripts/provision-acme-tenant.ts` |
| `ACME_USER_PASSWORD` | sí | `scripts/seed-acme.ts` |
| `ACME_WHATSAPP_KEY` | sí | `scripts/seed-acme.ts` |
| `ACTION_DISPATCH_STUCK_MS` |  | `apps/server/src/actions.ts` |
| `AGNTIA_AUTONOMOUS_TENANT` |  | `apps/server/src/config.ts` |
| `AGNTIA_BUSCADOR_DIR` |  | `apps/server/src/engine/search/store.ts` |
| `AGNTIA_CODE` |  | `apps/server/src/code/bridge.ts` |
| `AGNTIA_MEDIA_MAX_MB` |  | `apps/server/src/files.ts` |
| `AGNTIA_TERMUX_REFRESH` |  | `apps/web/vite.config.ts` |
| `CAMERA_CHROMIUM_PATH` |  | `apps/web/tests/knowledge-camera-browser.mjs` |
| `CAMERA_PLAYWRIGHT_MODULE` |  | `apps/web/tests/knowledge-camera-browser.mjs` |
| `CAMERA_SHOTS` |  | `apps/web/tests/knowledge-camera-browser.mjs` |
| `CAMERA_TEST_URL` |  | `apps/web/tests/knowledge-camera-browser.mjs` |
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
| `DATABASE_CA_FILE` |  | `apps/server/src/backup-postgres.ts`, `apps/server/src/db.ts` |
| `ELIA` |  | `apps/server/src/elia.ts` |
| `EXAMEN_DATABASE_URL` |  | `scripts/examen-real.ts` |
| `EXAMEN_INFORME` |  | `scripts/examen-real.ts` |
| `EXAMEN_TOPE_TOKENS` | sí | `scripts/examen-real.ts` |
| `HOST` |  | `apps/server/src/config.ts`, `scripts/provision-agntia.ts`, `scripts/verify-vertical-slice.ts` |
| `IAMOTION_ASSET_GRANTS` |  | `apps/server/src/engine/capabilities/final-child-packages.ts`, `apps/server/src/engine/iamotion-v2/install.ts` |
| `MAIL_TENANT` |  | `apps/server/src/app.ts` |
| `METRICS_ALLOW_LOCAL_ADMIN` |  | `apps/server/src/metrics-exporter.ts` |
| `MODEL` |  | `apps/server/src/config.ts` |
| `OBSERVER_LLM_CAPACITY` |  | `apps/server/src/app.ts` |
| `OBSERVER_LLM_DAILY_LIMIT` |  | `apps/server/src/app.ts` |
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
| `QA_CHROMIUM_EXECUTABLE` |  | `apps/web/scripts/qa-canonical-web.mjs`, `apps/web/scripts/qa-company-brand.mjs` |
| `QA_OUTPUT_DIR` |  | `apps/web/scripts/qa-canonical-web.mjs`, `apps/web/scripts/qa-company-brand.mjs` |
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
