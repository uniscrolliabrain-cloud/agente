# AG10 — Contexto situacional, voz y multimedia
Estado R2 provisional, BLOQUEADO hasta MT00; 5 MT. Leer [prompt maestra](../../PROMPT-MAESTRA.md), [contratos](../../CONTRATOS.md), [patrimonio](../../PATRIMONIO-RECUPERABLE.md), [aceptación](../../ESCENARIOS-ACEPTACION.md) e investigación íntegra. La base funcional auditada es 0ce7b12e; fijar base vigente al inicio.

## Macroturnos
- MT01: Completar workspace→referencia autorizada→contexto con AG02/09/12.
- MT02: Conectar entidades/documentos/representaciones y vigencia.
- MT03: Completar adjuntos, binarios y artefactos sin meter secretos o rutas privadas en prompt.
- MT04: Reconciliar montaje coordinador voz y Fast, consentimiento, barge-in.
- MT05: Completar continuidad texto/voz/navegación y entrega autorizada.

## Ámbito de escritura candidato
- `apps/server/src/engine/views/`
- `apps/server/src/routes/views.ts`
- `apps/server/src/engine/workspaces/shared-projection.ts`
- `apps/server/src/engine/voice-v2/`
- `apps/web/src/hooks/useViewResolver.ts`
- `apps/web/src/components/ContextualPanel.tsx`
- `apps/web/src/components/FloatingDictation.tsx`
- `apps/web/src/components/MobileVoiceButton.tsx`
- `packages/domain/src/view-envelope.ts`
- `packages/workspaces/src/contracts/workspace-context.ts`
Verificar paths reales antes de editar. Ownership compartido según CONTRATOS.md prevalece. Si falta firma, entregar parche candidato al propietario.

## Fuentes obligatorias
MT07/11; MASTER voz, UI Lab handoff; trans03-voice-binding, cognition-v2-voice, voice-v2-media-lifecycle.

## Aceptación y límites
E03,E05,E11,E12. No otro harness ni envío indiscriminado de pantalla.
Cada MT debe producir código mínimo verificable o evidencia de equivalencia/bloqueo, regresiones y recibo con SHA, pruebas reales, pendientes, coordinación y siguiente paso. No declarar PASS sin ejecución. Sin merge/deploy ni efecto externo no autorizado.

## Revisión R2 vigente (prevalece sobre el alcance anterior)
Reutilizar voz, ViewEnvelope, referencias y adaptadores vigentes tras Codex. MT01–05 cierran exclusivamente workspace autorizado→contexto, multimedia, artefactos, voz y continuidad que no estén conectados. Google read vigente solo lista/lee metadata y texto: no asumir descarga binaria o escritura. Coordinar con AG11 capacidades faltantes, no simularlas. Mantener consentimiento y aislamiento.
Leer ../../R2-DOGFOODING.md, ../../MT00.md y ../../MAPA-RONDAS.md. Cada MT entrega equivalencias y evidencia de montaje; no ejecutar trabajo ya resuelto.
## R3 vinculante — entrega integrada
Circuitos documentales: C04,C12. Coaceptar workspace y voz/multimedia con AG02/09/11/12; probar sesión, referencia y artefacto desde superficie real, sin efecto externo no autorizado.
Leer ../../PROTOCOLO-ENTREGA-INTEGRADA.md y ../../MATRIZ-CIRCUITOS.md. En cada MT acordar contrato y contraparte, entregar código y conexión, pruebas focales e integrada desde padre, commits y recibo único; convergente integra candidato y ambos dueños verifican SHA. No declarar completo sin coaceptación. Si falta dependencia, bloquear circuito y asignar dueño, no transferir desarrollo pendiente a AG12/convergente. MT00 fija símbolos, pruebas y límites definitivos.