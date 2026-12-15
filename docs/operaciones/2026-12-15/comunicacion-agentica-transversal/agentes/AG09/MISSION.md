# AG09 — Chat transversal y transferencias
Estado NO_INICIADO; 5 MT. Leer [prompt maestra](../../PROMPT-MAESTRA.md), [contratos](../../CONTRATOS.md), [patrimonio](../../PATRIMONIO-RECUPERABLE.md), [aceptación](../../ESCENARIOS-ACEPTACION.md) e investigación íntegra. La base funcional auditada es 0ce7b12e; fijar base vigente al inicio.

## Macroturnos
- MT01: Reconciliar chat operativo con patrimonio visual UI Lab, sin datos demo.
- MT02: Completar selección manual y por lenguaje natural con AG01/08.
- MT03: Materializar estados de contacto/conexión y retratos publicados, sin demora artificial.
- MT04: Recuperar siete commits UI CORE12 y conectar revisiones, resultados y artefactos.
- MT05: Completar continuidad visual y funcional, sesión y errores/replay.

## Ámbito de escritura candidato
- `apps/web/src/hooks/useChat.ts`
- `apps/web/src/components/ChatPanel.tsx`
- `apps/web/src/components/PersonaSelector.tsx`
- `apps/web/src/components/MessageList.tsx`
- `apps/web/src/components/chat-ux-v2/`
- `apps/web/src/components/ApprovalModal.tsx`
- `apps/web/src/components/TaskDetailModal.tsx`
- `apps/web/src/components/command-center/`
- `apps/web/src/api/chat.ts`
- `apps/web/src/api/chat-stream.ts`
- `apps/web/src/api/operations.ts`
- `apps/web/src/workspaces/command-center-editorial/`
Verificar paths reales antes de editar. Ownership compartido según CONTRATOS.md prevalece. Si falta firma, entregar parche candidato al propietario.

## Fuentes obligatorias
MT01/05/06/07/11/12; UI Lab chat-transversal-v3 handoff; e9e8a6de,5f6d82eb,f7b50bb9,72ce38a5,41657d4e,6c385d9e,1359941d; core-07/chat-sse.

## Aceptación y límites
E01,E02,E04,E08,E09,E10,E11,E12. No simulación factual. App.tsx AG12.
Cada MT debe producir código mínimo verificable o evidencia de equivalencia/bloqueo, regresiones y recibo con SHA, pruebas reales, pendientes, coordinación y siguiente paso. No declarar PASS sin ejecución. Sin merge/deploy ni efecto externo no autorizado.
