# Agntia Code Lite — relevo (instrucción temporal, no manual canónico)

Rama: `campaign/code-lite-01`. Sin merge a main ni despliegue sin autorización del fundador.
Lee antes `AGENTS.md`. No modificar secretos, Fly, Doppler ni bases productivas.

## Estado

- MT01: hecho (Codex instalado en la imagen CODE, App Server en el bridge, `AGNTIA_CODE`, externalSandbox, lease por checkout).
- MT02: hecho en `3e26b803`.
  - Retirado el Computer experimental: Dockerfile.coder, coder-smoke.sh, pmv-*.sh, bridge-probe.py, verify-openrouter.sh.
  - Codex es el único motor. Pi, OpenCode, OpenHands y Muse se han quitado de la imagen, `coder-service.sh`, `code-sandbox.sh`, el bridge, `cli.ts`, `runner.ts`, `code_run`, `chat.html` y la UI web `code-v1`.
  - Bucle y sprint se rechazan con 400 `codex_loop_unavailable`, así que no hay auto-reanudación.
  - Los registros antiguos de chat y native siguen legibles; sus esquemas aceptan los motores antiguos.
  - Pruebas:
    - PASS: typecheck de servidor y web, `cognition/bridge.test.ts` (8/8), `codex.test.ts` y `tests/code-run/fast.test.ts` (7/7).
    - CI en `3e26b803`: cognition success; computer-image en curso al escribir esto.
    - NOT_RUN: la batería completa tras los últimos arreglos, biome y la build Docker local.
  - Los tests que lanzan `cli.ts` deben correr como usuario no root, porque el CLI rechaza root (`CODE_REQUIRES_UNPRIVILEGED_USER`):
    `setpriv --reuid=65534 --regid=65534 --clear-groups env HOME=$T TMPDIR=$T PATH=$PATH npx tsx --test apps/server/src/code/*.test.ts apps/server/src/code/cognition/*.test.ts tests/code-run/*.test.ts`

## MT03 — chat directo, un worktree por chat, git en sandbox

Decisiones ya tomadas por el fundador:
- Un único usuario: él mismo. Acepta claves dentro del sandbox; nada de alarmismo.
- Codex con OpenRouter (`AGNTIA_CODE`). Ningún otro motor.

Tareas:
1. Reabrir la ruta directa web → bridge.
   - Hoy, `apps/server/src/app.ts:1041` (`FOUNDER_CODE_CHAT_REMOVED_V1`) bloquea `/api/code/*`; se retiró en el commit de079fd. Mira ese commit y restaura un proxy autenticado (solo el fundador) hacia el bridge del Computer.
   - Cliente: `apps/web/src/workspaces/code-v1/adapters/CodeTransport.ts`, que ya habla con `/runs`, `/model-catalog`, `/sessions/*`, etc.
   - `CanonicalCodeChat.tsx` usa hoy el chat genérico: decide con el fundador si se sustituye por `CodeChatShell` en modo live.
2. Un worktree por conversación.
   - En `bridge.ts`, en `/runs`: si la sesión es nueva, ejecuta `git -C /workspace/repos/code-workspace worktree add ../wt-<sessionId> -b code/<sessionId>` y usa ese directorio como checkout.
   - Ajusta `CODE_ALLOWED_CHECKOUT`, que hoy es un único checkout, y `code-sandbox.sh`, que hoy exige `pwd == /workspace/repos/code-workspace`, para que acepten `wt-*`.
3. Token de GitHub en el sandbox, para que `git push` y `gh` funcionen.
   - Añade `GH_TOKEN`/`GITHUB_TOKEN` a `codexEnvironment` en `providers.ts`.
   - El secreto lo pone el fundador en Fly/Doppler; el agente no lo hace.
   - Sugiere proteger la rama `main`.
4. Duración máxima de turno: ya existen `CODE_RUN_MAX_MS` y `CODE_RUN_IDLE_MS` (watchdog del bridge). El límite de tokens de entrada solo hace falta si Codex no tiene uno nativo; cuenta los tokens de salida desde los eventos del App Server.
5. Decisión pendiente del fundador: mantener o retirar `code_run`/`code_await` y "Campañas y macroturnos" (`GovernedCampaigns`).

## MT04 — certificación

Build de `apps/computer/Dockerfile.code-service` en la CI (`computer-image`, `code-image-smoke.sh`, que ahora también falla si hay harnesses retirados instalados). Después, una prueba real con `AGNTIA_CODE` en el Computer, solo con autorización del fundador para desplegar.

## Cierre de cada macroturno

Implementación, revisión, commit, SHA y estado real de las pruebas (PASS/FAIL/NOT_RUN).

## Estado de producción (19 dic, tras fusionar #169 en main)

Por qué Code dice "sin ordenador / sin repositorio":
1. La API de producción sigue en `401598b`: no tiene el proxy `/api/code/*` de MT03.
   - Desplegar `deploy-api-certified.yml` con `commit` = SHA de main y `ci_run` = un ci.yml de push en main con éxito.
2. Vercel (web) falló porque el QA `qa-canonical-web.mjs` esperaba la UI antigua.
   - Arreglado en la rama `fix/code-qa-live-shell`; hay que fusionarlo en main.
3. El Computer (`agente-eb4t4a`, máquina `8e422ec7167558`) ejecuta una imagen del 5 de diciembre.
   - Ningún workflow lo despliega: hay que construir `apps/computer/Dockerfile.code-service` (contexto: la raíz del repo) y actualizar esa máquina con la imagen nueva (`flyctl deploy -a agente-eb4t4a`, o un update de la máquina con la imagen nueva).
4. Secretos que faltan en `agntiapro-api` (los pone el fundador):
   - `CODE_PROXY_ENABLED=1`;
   - `CODE_EXECUTION_CERTIFIED=1`;
   - `CODE_BRIDGE_TOKEN`, igual al contenido de `/workspace/home/.code-pmv/bridge.token` en el Computer.
   En el Computer ya existen `AGNTIA_CODE` y `GITHUB_TOKEN` (en Doppler, config de agente-eb4t4a).
