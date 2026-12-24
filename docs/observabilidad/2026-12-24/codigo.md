# Informe de desarrollo del código · últimos 1 día(s)
Generado 2026-12-24T10:53:21.464Z · desde 2026-12-23T10:53:21.270Z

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

## main · 30 commit(s)
- `7a43c80ca` Chat con forma: párrafos cortos, listas, tablas y títulos en vez de bloques de texto (Claude)
- `c25f92fd8` Sprints del runtime: a su hora sin nadie delante, con los datos de la empresa y sin perder trabajo (Claude)
- `f114a0721` Junta sops-empresa e informes-sprints con main (copia de revisión) (Claude)
- `c4fdc2b74` Merge remote-tracking branch 'origin/campaign/sops-empresa' into junta-freebuff (Claude)
- `7b839fa7f` fix(chat): la tarjeta se ve al salir, la llamada contesta antes y LAIA sabe la hora (Claude)
- `77cc0c765` Junta las pantallas del chat, las llamadas y la publicación automática (Claude)
- `79571a6de` Junta los arreglos de las llamadas a la rama instalada (uniscrolliabrain-cloud)
- `adb54f462` feat(agentes): sin nadie delante, el trabajo de fondo no gasta modelos (uniscrolliabrain-cloud)
- `564ffef2a` Junta las llamadas con voz y cara a la rama que se instala (Claude)
- `8811b003f` docs: lo que hace el runtime lo ha hecho el agente (Claude)
- `49ca371d9` docs: el runtime hace siempre el sprint; el agente lo vive si se sigue con él (Claude)
- `7d3f1c432` docs: recuerdos vividos con el fundador y RAG propia de cada profesional (Claude)
- `217a9725f` docs: los popups también son referencia de diseño (Claude)
- `f4be9985f` docs: campaña de pantallas servidas en el chat (Claude)
- `96f904d95` Guardar cambios de sprints desde el chat con tarjetas (Claude)
- `8f50cd18d` docs(campaña): catálogo de procedimientos para la empresa completa (Claude)
- `92107e729` docs(campaña): los sprints los hace el runtime y los agentes los recuerdan (Claude)
- `4dc6fd601` docs(campaña): activar los sprints con informes de Slow (Claude)
- `0576227b8` Merge remote-tracking branch 'origin/fix/servidor-worker-lockfile' into claude/computer-grande (Claude)
- `05f160e24` feat(modelos): Lucas usa Muse Spark contributor por OpenRouter (Claude)
- `bd5f2d46a` feat(equipo): Lucas, creación de videojuegos (Claude)
- `7cb8a6206` feat(equipo): cada profesional conoce su plan de sprints como grafo (Claude)
- `29f950664` feat(computer): tamaño configurable y ajuste sin perder el espacio de trabajo (Claude)
- `5cd31a718` fix(rag): la búsqueda por significado en Postgres convertía mal el vector (uniscrolliabrain-cloud)
- `70bee79ad` fix(slow): conservar la nota cuando una estimación opcional llega mal escrita (uniscrolliabrain-cloud)
- `9f1a06744` Merge origin/main en fix/servidor-worker-lockfile (uniscrolliabrain-cloud)
- `110ea6e3e` fix(servidor): navegador, Computer y puente de codigo en servidor propio (uniscrolliabrain-cloud)
- `120ddd7b1` docs(readme): índice de ramas importantes para no perderlas (Claude)
- `c60c42d04` fix(github): aceptar la clave personal de Composio (Claude)
- `7522b3a58` feat(chat): los profesionales consultan datos reales mientras hablan (Claude)

## Ramas activas con trabajo fuera de main · 4
| Rama | Commits en el periodo | Por delante | Por detrás |
| --- | --- | --- | --- |
| `claude/guardar-sprints` | 21 | 21 | 0 |
| `campaign/welabs` | 9 | 55 | 0 |
| `ideas/app-ventana-y-agentes` | 2 | 2 | 63 |
| `campaign/task-planner-20261222` | 3 | 48 | 92 |

## Zonas más tocadas
- `docs/agentes/operacion-14-dias`: 137
- `apps/web/src`: 100
- `apps/server/src`: 42
- `apps/server/src/engine/cognition`: 28
- `docs/campaigns/pendientes`: 20
- `clientes/agntia/sops`: 19
- `clientes/agntia/personas`: 18
- `apps/server/src/engine/agents`: 17
- `docs/campaigns/sops-empresa`: 12
- `.env.example`: 11
- `docs/campaigns/task-planner-20261222`: 11
- `docs/campaigns/informes-sprints`: 9
- `docs/manual/09-COGNICION.md`: 7
- `apps/server/src/engine/conversation.ts`: 7
- `docs/manual/12-INTEGRACIONES.md`: 7

## Autores
- Claude: 56
- uniscrolliabrain-cloud: 35
- welabs-sync[bot]: 9

## Salud de pruebas
- Ficheros de test ejecutados por la suite: 585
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
