# Informe de desarrollo del código · últimos 1 día(s)
Generado 2026-12-16T14:50:00.624Z · desde 2026-12-15T14:49:59.796Z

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

## main · 16 commit(s)
- `410be41a` docs: guardar informe diario de observabilidad 2026-12-16 (uniscrolliabrain-cloud)
- `913e3e19` Merge pull request #139 from uniscrolliabrain-cloud/fix/web-publicacion-y-panel (uniscrolliabrain-cloud)
- `484a32c9` Merge pull request #138 from uniscrolliabrain-cloud/campaign/comunicacion-transversal/rescate (uniscrolliabrain-cloud)
- `84200af4` chore(legacy): retirar catálogo y perfiles base sin regeneración automática (uniscrolliabrain-cloud)
- `67e4fc4d` docs(operaciones): preparar campañas completas de las siete inteligencias departamentales (uniscrolliabrain-cloud)
- `de079fd1` feat(code): remove the founder direct chat with the Computer (Claude)
- `e739864e` merge: observabilidad operativa (PR #122) — certificada (Claude)
- `3cdc3587` docs(observatorio): handoff integral para Claude Code y cierre del PR 122 (uniscrolliabrain-cloud)
- `329f6d60` feat(observation): circuito determinista — bus, cadena causal, Slow, JEV, thoughts y grafo (Claude)
- `db93f31f` feat(observation): empresa en el tiempo, entrenamiento, consumo, efectos, recorrido y avisos (Claude)
- `6bebeab8` feat(observation): profundidad por turno, cuaderno, capacidades, convergencia y certificación (Claude)
- `7fd2ba6e` feat(observation): herramientas del taller del director (Claude)
- `3ac02939` feat(observatorio): informes diarios automáticos en la rama observatorio (Claude)
- `71574b49` feat(observation): observatorio de campañas, documentación y fábrica de integraciones (Claude)
- `0ce7b12e` docs(marcos): preserve venture studio ideation and two-project mandate (uniscrolliabrain-cloud)
- `033e84c6` feat(agntes): add Ana advertising and launch director (uniscrolliabrain-cloud)

## Ramas activas con trabajo fuera de main · 32
| Rama | Commits en el periodo | Por delante | Por detrás |
| --- | --- | --- | --- |
| `campaign/circuito-completo/base` | 1 | 1 | 0 |
| `campaign/circuito-completo/c01` | 1 | 1 | 0 |
| `campaign/circuito-completo/c02` | 1 | 1 | 0 |
| `campaign/circuito-completo/c03` | 1 | 1 | 0 |
| `campaign/circuito-completo/c04` | 1 | 1 | 0 |
| `campaign/circuito-completo/c05` | 1 | 1 | 0 |
| `campaign/circuito-completo/c06` | 1 | 1 | 0 |
| `campaign/circuito-completo/c07` | 1 | 1 | 0 |
| `campaign/circuito-completo/c08` | 1 | 1 | 0 |
| `campaign/circuito-completo/c09` | 1 | 1 | 0 |
| `campaign/circuito-completo/c10` | 1 | 1 | 0 |
| `campaign/circuito-completo/c11` | 1 | 1 | 0 |
| `campaign/circuito-completo/c12` | 1 | 1 | 0 |
| `campaign/transversal-v3/ag01` | 3 | 3 | 0 |
| `campaign/transversal-v3/ag02` | 3 | 3 | 0 |
| `campaign/transversal-v3/ag03` | 3 | 3 | 0 |
| `campaign/transversal-v3/ag04` | 3 | 3 | 0 |
| `campaign/transversal-v3/ag05` | 3 | 3 | 0 |
| `campaign/transversal-v3/ag06` | 3 | 3 | 0 |
| `campaign/transversal-v3/ag07` | 3 | 3 | 0 |
| `campaign/transversal-v3/ag08` | 3 | 3 | 0 |
| `campaign/transversal-v3/ag09` | 3 | 3 | 0 |
| `campaign/transversal-v3/ag10` | 3 | 3 | 0 |
| `campaign/transversal-v3/ag11` | 3 | 3 | 0 |
| `campaign/transversal-v3/ag12` | 3 | 3 | 0 |
| `campaign/transversal-v3/base` | 3 | 3 | 0 |
| `comunicacion-agentica-transversal` | 140 | 140 | 442 ⚠️ |
| `prueba-ag4` | 1 | 82 | 385 ⚠️ |
| `observatorio` | 3 | 4 | 4586 ⚠️ |
| `campaign/observabilidad-operativa` | 29 | 29 | 438 ⚠️ |
| `obs/campanas-operativas` | 1 | 4 | 448 ⚠️ |
| `obs/certificacion` | 1 | 4 | 448 ⚠️ |

## Zonas más tocadas
- `clientes/agntia/personas`: 231
- `docs/operaciones/2026-12-15`: 231
- `apps/web/src`: 61
- `docs/observabilidad/2026-12-16`: 47
- `clientes/default/personas`: 37
- `apps/server/src/engine/observation`: 37
- `apps/server/src/engine/cognition`: 34
- `apps/server/src`: 33
- `docs/operaciones/2026-12-16`: 31
- `apps/server/src/engine/capabilities`: 22
- `docs/operaciones/agentes`: 20
- `apps/server/src/engine/authority`: 17
- `.github/workflows/observatorio.yml`: 14
- `scripts/observe/resumen.ts`: 14
- `scripts/observe/runtime-informes.ts`: 10

## Autores
- uniscrolliabrain-cloud: 457
- Claude: 38
- Alfonso Luna de Prado: 5
- observatorio[bot]: 3

## Salud de pruebas
- Ficheros de test ejecutados por la suite: 500
- Tests fuera de `tests/` (no se ejecutan): 28
  - `apps/server/src/code/attachment-metadata.test.ts`
  - `apps/server/src/code/attachment-source.test.ts`
  - `apps/server/src/code/attachment-store.test.ts`
  - `apps/server/src/code/attachment-transfer.test.ts`
  - `apps/server/src/code/attachment-vision.test.ts`
  - `apps/server/src/code/chat-history-attachments.test.ts`
  - `apps/server/src/code/cli-continuity.test.ts`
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
  - `apps/server/src/db-ag5.test.ts`
  - `apps/server/src/engine/auth/jwt-principal.ag1.test.ts`
  - `apps/server/src/engine/authz/pdp.ag1.test.ts`
  - `apps/server/src/engine/authz/revocation.ag1.test.ts`
  - `apps/server/src/engine/capabilities/ag4-mt03-package.test.ts`
  - `apps/server/src/engine/execution/ag4-mt01-outcome.test.ts`
  - `apps/web/src/workspaces/apps-launcher/workspaces/intent.test.ts`
