# Informe de desarrollo del código · últimos 1 día(s)
Generado 2026-12-26T10:32:03.582Z · desde 2026-12-25T10:32:03.075Z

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

## main · 1 commit(s)
- `b2481a877` Merge pull request #214 from uniscrolliabrain-cloud/antesala (uniscrolliabrain-cloud)

## Ramas activas con trabajo fuera de main · 31
| Rama | Commits en el periodo | Por delante | Por detrás |
| --- | --- | --- | --- |
| `antesala` | 62 | 62 | 3 |
| `antesala-lista` | 62 | 62 | 3 |
| `fix/segundo-intento` | 61 | 61 | 3 |
| `fix/gonzo-y-trato` | 58 | 58 | 3 |
| `feat/video-guapo` | 4 | 4 | 5 |
| `fix/capacidades-huerfanas` | 55 | 55 | 3 |
| `mejora/hora-de-aqui` | 54 | 54 | 3 |
| `mejora/directa-al-grano` | 52 | 52 | 3 |
| `feat/blender-en-code` | 43 | 43 | 3 |
| `feat/reacciones-que-proponen` | 36 | 36 | 5 |
| `feat/directorio-vivo` | 35 | 35 | 5 |
| `feat/correo-en-el-diario` | 34 | 34 | 5 |
| `feat/la-ultima-vez` | 32 | 32 | 5 |
| `feat/pulgares-que-ensenan` | 29 | 29 | 5 |
| `feat/herramientas-en-los-dos-caminos` | 27 | 27 | 5 |
| `fix/fuentes-cortas` | 24 | 24 | 5 |
| `fix/memoria-corregir` | 23 | 23 | 5 |
| `feat/certeza-en-claro` | 23 | 23 | 5 |
| `fix/fuentes-sin-fechas` | 22 | 22 | 5 |
| `fix/slow-sin-perder-notas` | 20 | 20 | 5 |
| `feat/consulta-que-filtra` | 18 | 18 | 5 |
| `feat/memoria-decisiones` | 17 | 17 | 5 |
| `feat/memoria-a-la-vista` | 14 | 14 | 5 |
| `feat/la-empresa-en-la-cabeza` | 11 | 11 | 5 |
| `feat/examen-cuarenta-preguntas` | 9 | 9 | 5 |
| `feat/estado-de-la-inteligencia` | 5 | 5 | 5 |
| `claude/beautiful-albattani-79ytw6` | 17 | 17 | 3 |
| `feat/memoria-que-madura` | 3 | 3 | 5 |
| `campaign/welabs` | 1 | 74 | 0 |
| `feat/memoria-que-no-se-pierde` | 1 | 1 | 5 |
| `observatorio` | 1 | 26 | 5703 ⚠️ |

## Zonas más tocadas
- `apps/web/src`: 198
- `apps/server/src/engine/cognition`: 62
- `apps/server/src`: 60
- `docs/observabilidad/2026-12-25`: 47
- `docs/manual/09-COGNICION.md`: 15
- `apps/web/tests`: 14
- `infra/servidor/voz`: 10
- `apps/server/src/engine/conversation.ts`: 8
- `packages/domain/src`: 8
- `apps/server/src/engine/agents`: 6
- `docs/manual/06-CONFIGURACION.md`: 6
- `apps/server/src/engine/service.ts`: 6
- `docs/campaigns/agentia-code-video-guapo`: 5
- `apps/server/src/engine/work-tools.ts`: 5
- `apps/server/src/engine/spoken.ts`: 4

## Autores
- Claude: 70
- uniscrolliabrain-cloud: 39
- welabs-sync[bot]: 1
- Freebuff: 1
- observatorio[bot]: 1

## Salud de pruebas
- Ficheros de test ejecutados por la suite: 603
- Tests fuera de `tests/` (no se ejecutan): 32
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
  - `apps/server/src/code/video-media-session.test.ts`
  - `apps/server/src/code/video-timing.test.ts`
  - `apps/server/src/code/worktree.test.ts`
  - `apps/server/src/db-ag5.test.ts`
  - `apps/server/src/engine/auth/jwt-principal.ag1.test.ts`
  - `apps/server/src/engine/authz/pdp.ag1.test.ts`
  - `apps/server/src/engine/authz/revocation.ag1.test.ts`
  - `apps/server/src/engine/capabilities/ag4-mt03-package.test.ts`
  - `apps/server/src/engine/execution/ag4-mt01-outcome.test.ts`
  - `apps/web/src/workspaces/apps-launcher/workspaces/intent.test.ts`
