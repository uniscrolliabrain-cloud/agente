# Informe de desarrollo del código · últimos 1 día(s)
Generado 2026-12-23T10:34:51.201Z · desde 2026-12-22T10:34:50.991Z

## Gates
- ✅ typecheck
- ✅ web typecheck
- ✅ arquitectura
- ✅ capacidades
- ✅ audit contratos
- ✅ audit idempotencia
- ✅ audit anclas
- ✅ audit tenant-default
- ✅ audit coherencia
- ✅ secretos
- ✅ build servidor
- ✅ build web
- ❌ lint (biome)

## main · 23 commit(s)
- `144f4b658` fix(app): sugerencias, avisos y conversaciones de ejemplo (Claude)
- `b624d2a01` merge: arreglos del chat en main (Claude)
- `483bffed3` docs: archivar estado observatorio 2026-12-23 (uniscrolliabrain-cloud)
- `990fcbc66` revert(app): sacar de main las pantallas conectadas (Claude)
- `8c46316b1` feat(app): las pantallas se conectan entre sí y con el equipo (Claude)
- `dc422a2e1` feat(empresa): Mi Empresa llega a los agentes, con el contexto justo (Claude)
- `3b0ff604b` feat(profesionales): la historia avanza en días seguidos, fines de semana incluidos (Claude)
- `911d15556` feat(profesionales): cada agente vive su historia por jornadas (Claude)
- `9cfbc2d83` test(web): la prueba del texto del chat pasa también desde la raíz (Claude)
- `021048f50` docs: archivar observabilidad 2026-12-22 (uniscrolliabrain-cloud)
- `4efeb0220` web: sin barra superior en el móvil, menú y tuerca flotan en todas las pantallas (Claude)
- `a4ddbd648` web: en el móvil el chat ocupa toda la pantalla y los iconos flotan encima (Claude)
- `b46787f45` web: el texto del chat fluye por palabras, igual en el chat y en el panel de LAIA (Claude)
- `82c01d482` fix(web): el mensaje se envía al primer toque y cajón de chat con teclas inteligentes (Claude)
- `824371637` feat(web): el chat rueda con la lectura a ritmo humano (Claude)
- `b27be9148` feat(cognicion): documentos y ficha profesional como conocimiento preparado (Claude)
- `d6c3cf0ff` feat(profesionales): historia validada, documentos y trabajo llegan a quien conversa (Claude)
- `ea8f1c77c` Agenda: reconoce a los profesionales publicados y sus rutinas (Claude)
- `956d21b84` Agenda del equipo: semana, profesional y pendientes (AGENDA_V1) (Claude)
- `b5fd2f48b` revert(web): retira el pop de los bloques y vuelve a la cascada anterior (Claude)
- `4d133c648` feat(web): MOTION_V5, los bloques se presentan con un pop en orden de lectura (Claude)
- `d52daa083` feat(web): la respuesta del chat se escribe palabra a palabra con su formato (Claude)
- `06ea4b5ca` feat(web): MOTION_V4, cascada en dominó de entrada y salida (Claude)

## Ramas activas con trabajo fuera de main · 13
| Rama | Commits en el periodo | Por delante | Por detrás |
| --- | --- | --- | --- |
| `interfaz-ux` | 3 | 3 | 0 |
| `campaign/task-planner-20261222` | 45 | 45 | 24 |
| `campaign/welabs` | 17 | 46 | 0 |
| `campaign/maduracion-25` | 18 | 18 | 17 |
| `feat/fast-conversational-tools` | 1 | 1 | 17 |
| `observatorio` | 7 | 23 | 5431 ⚠️ |
| `campaign/convergencia-ux-inteligencia-20261222` | 25 | 25 | 17 |
| `claude/trusting-cray-14grdf` | 2 | 2 | 18 |
| `audit/chat-issues-2026-12-22` | 11 | 11 | 23 |
| `campaign/mesas-y-expediente` | 4 | 4 | 22 |
| `campaign/observabilidad-v2` | 1 | 1 | 24 |
| `feature/captura-conocimiento` | 5 | 5 | 24 |
| `campaign/agntia-convergencia-operativa` | 11 | 11 | 28 |

## Zonas más tocadas
- `apps/web/src`: 232
- `docs/campaigns/task-planner-20261222`: 174
- `docs/campaigns/agntia-convergencia-operativa`: 152
- `docs/observabilidad/2026-12-22`: 47
- `apps/server/src`: 35
- `apps/web/tests`: 29
- `docs/campaigns/convergencia-ux-inteligencia-20261222`: 29
- `apps/server/src/engine/cognition`: 22
- `docs/campaigns/mesas-y-expediente`: 20
- `docs/campaigns/maduracion-25`: 18
- `apps/server/src/engine/agents`: 11
- `docs/audits/2026-12-22-chat-audit`: 11
- `docs/manual/09-COGNICION.md`: 9
- `certificaciones/campaign_convergencia-ux-inteligencia-20261222/2026-12-22-cc5c52db`: 8
- `certificaciones/campaign_convergencia-ux-inteligencia-20261222/2026-12-22-309e447c`: 8

## Autores
- uniscrolliabrain-cloud: 103
- Claude: 48
- welabs-sync[bot]: 17
- SolunaIA: 11
- observatorio[bot]: 7
- Freebuff: 1

## Salud de pruebas
- Ficheros de test ejecutados por la suite: 550
- Tests fuera de `tests/` (no se ejecutan): 29
  - `apps/server/src/code/attachment-metadata.test.ts`
  - `apps/server/src/code/attachment-source.test.ts`
  - `apps/server/src/code/attachment-store.test.ts`
  - `apps/server/src/code/attachment-transfer.test.ts`
  - `apps/server/src/code/attachment-vision.test.ts`
  - `apps/server/src/code/chat-history-attachments.test.ts`
  - `apps/server/src/code/codex.test.ts`
  - `apps/server/src/code/cognition/bridge.test.ts`
  - `apps/server/src/code/cognition/campaign-provider.test.ts`
  - `apps/server/src/code/cognition/context.test.ts`
  - `apps/server/src/code/cognition/continuity.test.ts`
  - `apps/server/src/code/cognition/control.test.ts`
  - `apps/server/src/code/cognition/focus.test.ts`
  - `apps/server/src/code/cognition/journal.test.ts`
  - `apps/server/src/code/cognition/observer.test.ts`
  - `apps/server/src/code/cognition/output.test.ts`
  - `apps/server/src/code/cognition/prompt.test.ts`
  - `apps/server/src/code/cognition/runner.test.ts`
  - `apps/server/src/code/cognition/session.test.ts`
  - `apps/server/src/code/native-session.test.ts`
  - `apps/server/src/code/terminal.test.ts`
  - `apps/server/src/code/worktree.test.ts`
  - `apps/server/src/db-ag5.test.ts`
  - `apps/server/src/engine/auth/jwt-principal.ag1.test.ts`
  - `apps/server/src/engine/authz/pdp.ag1.test.ts`
  - `apps/server/src/engine/authz/revocation.ag1.test.ts`
  - `apps/server/src/engine/capabilities/ag4-mt03-package.test.ts`
  - `apps/server/src/engine/execution/ag4-mt01-outcome.test.ts`
  - `apps/web/src/workspaces/apps-launcher/workspaces/intent.test.ts`
