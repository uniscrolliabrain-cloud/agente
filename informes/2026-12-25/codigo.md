# Informe de desarrollo del código · últimos 1 día(s)
Generado 2026-12-25T11:06:54.910Z · desde 2026-12-24T11:06:54.546Z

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

## main · 19 commit(s)
- `6448c899d` Merge pull request #192 from uniscrolliabrain-cloud/antesala (uniscrolliabrain-cloud)
- `33bf31375` Merge pull request #190 from uniscrolliabrain-cloud/antesala (uniscrolliabrain-cloud)
- `94b9b5a46` fix(regalo): entrada sin sesiones ajenas, videollamada y registro a prueba de despistes (Claude)
- `3f39de391` Merge pull request #181 from uniscrolliabrain-cloud/antesala (uniscrolliabrain-cloud)
- `dda4699d0` feat(regalo): Sol entra por un enlace en la app de siempre y LAIA le llama (Claude)
- `f13913bcb` feat(familia): trineo, árbol y Papá Noel animados cuando LAIA felicita la Navidad (Claude)
- `4b98d4f53` Merge remote-tracking branch 'origin/main' into feat/espacio-familia (Claude)
- `38670caf6` feat(familia): espacio de un hijo del fundador, con bienvenida de LAIA y Gonzo (Claude)
- `792909e46` Merge remote-tracking branch 'origin/main' into feat/lucas-world-studio (Claude)
- `78e6cb487` feat(gaming): Gaming es la casa de Gonzo: su chat, su nombre y el paso desde cualquier profesional (Claude)
- `30a104bae` Merge remote-tracking branch 'origin/main' into claude/modest-cannon-68j83x (Claude)
- `7fc55ca34` feat(llamadas): Simli como otra cara para elegir (Claude)
- `fc4bb4e9e` Gaming: soltar el dedo tras mantener una pieza ya no pulsa la ficha que se abre (Claude)
- `75a1f6d7a` Merge remote-tracking branch 'origin/main' into feat/lucas-world-studio (Claude)
- `0efad1082` Gaming a pantalla completa: el mundo ocupa todo y los mandos flotan (Claude)
- `3c1cfb7a8` Gaming en el menú lateral: abre Agntia World Studio, con las cascadas de la app (Claude)
- `71959a376` Agntia World Studio: pantalla de Lucas con botones que se transforman, menú derecho, personajes y modo jugar (Claude)
- `17aba908b` Merge remote-tracking branch 'origin/main' into claude/modest-cannon-68j83x (Claude)
- `de41fea04` feat(llamadas): ver cuánto tarda cada parte de una respuesta (Claude)

## Ramas activas con trabajo fuera de main · 8
| Rama | Commits en el periodo | Por delante | Por detrás |
| --- | --- | --- | --- |
| `antesala` | 15 | 15 | 2 |
| `antesala-lista` | 15 | 15 | 2 |
| `claude/beautiful-albattani-79ytw6` | 14 | 14 | 2 |
| `campaign/welabs` | 18 | 73 | 0 |
| `feat/video-en-directo` | 3 | 3 | 10 |
| `claude/serene-keller-gt1x0r` | 6 | 6 | 132 ⚠️ |
| `prueba/proteccion-main` | 1 | 1 | 43 |
| `Lucas` | 5 | 5 | 134 ⚠️ |

## Zonas más tocadas
- `apps/web/src`: 415
- `apps/server/src`: 86
- `apps/server/src/engine/cognition`: 16
- `docs/observabilidad/entregas`: 15
- `apps/web/tests`: 14
- `docs/observabilidad/auditorias`: 8
- `docs/campaigns/agentia-code-terminal`: 8
- `docs/campaigns/agentia-code-video`: 7
- `docs/campaigns/INVENTARIO-FUNDADOR-2026-12-25.md`: 6
- `tests/llamadas/servidor.test.ts`: 6
- `packages/domain/src`: 6
- `pnpm-lock.yaml`: 5
- `apps/ui-lab/src`: 5
- `apps/web/package.json`: 4
- `tests/regalo.test.ts`: 4

## Autores
- Claude: 75
- uniscrolliabrain-cloud: 41
- welabs-sync[bot]: 18

## Salud de pruebas
- Ficheros de test ejecutados por la suite: 598
- Tests fuera de `tests/` (no se ejecutan): 30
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
  - `apps/server/src/code/terminals.test.ts`
  - `apps/server/src/code/video-control.test.ts`
  - `apps/server/src/code/worktree.test.ts`
  - `apps/server/src/db-ag5.test.ts`
  - `apps/server/src/engine/auth/jwt-principal.ag1.test.ts`
  - `apps/server/src/engine/authz/pdp.ag1.test.ts`
  - `apps/server/src/engine/authz/revocation.ag1.test.ts`
  - `apps/server/src/engine/capabilities/ag4-mt03-package.test.ts`
  - `apps/server/src/engine/execution/ag4-mt01-outcome.test.ts`
  - `apps/web/src/workspaces/apps-launcher/workspaces/intent.test.ts`
