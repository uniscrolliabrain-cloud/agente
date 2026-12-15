# AG09 — Chat transversal y transferencias
Estado R2 provisional, BLOQUEADO hasta MT00; 5 MT. Leer [prompt maestra](../../PROMPT-MAESTRA.md), [contratos](../../CONTRATOS.md), [patrimonio](../../PATRIMONIO-RECUPERABLE.md), [aceptación](../../ESCENARIOS-ACEPTACION.md) e investigación íntegra. La base funcional auditada es 0ce7b12e; fijar base vigente al inicio.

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

## Revisión R2 vigente (prevalece sobre el alcance anterior)
Trabajar sobre chat operativo, no resucitar un segundo chat UI Lab. MT01 compara componentes posteriores a Codex; MT02–05 materializan transferencia, retrato y estados, revisión y resultados a partir de proyecciones/recibos existentes, con continuidad. Recuperar los siete commits históricos solo si no equivalentes. No mostrar instalado como autorizado ni preparado como publicado; distinguir estado de contacto de presencia real.
Leer ../../R2-DOGFOODING.md, ../../MT00.md y ../../MAPA-RONDAS.md. Cada MT entrega equivalencias y evidencia de montaje; no ejecutar trabajo ya resuelto.
## R3 vinculante — entrega integrada
Circuitos documentales: C02,C04,C07,C10,C11,C12,C13,C15. Coaceptar con productores del backend; probar chat operativo con backend del padre en fixture, no mock como único consumidor.
Leer ../../PROTOCOLO-ENTREGA-INTEGRADA.md y ../../MATRIZ-CIRCUITOS.md. En cada MT acordar contrato y contraparte, entregar código y conexión, pruebas focales e integrada desde padre, commits y recibo único; convergente integra candidato y ambos dueños verifican SHA. No declarar completo sin coaceptación. Si falta dependencia, bloquear circuito y asignar dueño, no transferir desarrollo pendiente a AG12/convergente. MT00 fija símbolos, pruebas y límites definitivos.