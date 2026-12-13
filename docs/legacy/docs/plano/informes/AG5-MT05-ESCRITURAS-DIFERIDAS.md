# AG5 · MT05 / A18 — Escrituras gobernadas: auditoría y cableado diferido

Fecha 2026-12-11. Base inspeccionada: 66e1171fb1164e7c01615133e0341f40e4b6dfe2. Alcance documental por decisión founder de diferir cableado empresarial hasta core e interfaces terminados. No cambios funcionales, nuevas conexiones, efectos externos ni activación de flags. Inspección estática focal, no certificación.

## Patrimonio y fronteras
- C4 operation-proposal.ts (73ea6b0a): OperationProposal distingue humano/Slow, tenant, target SOP versionado o capability contractDigest, input, evidencia, idempotencyKey y authority:none. El servidor reconstruye identidad desde sesión, no confía en actor/tenant del navegador.
- C5 engine/authority/contract.ts (cc8c1954): AuthorityPort.authorize y decide con reviewId/revision. Existe interfaz en este candidato; no se acredita aquí la implementación integrada de A05. accepted incluye receiptId, no prueba de ejecución final.
- C6 actions.ts: ActionService histórico, revisión vinculada a contenido, aprobación, conciliación y cancelación. No sustituir por servicio paralelo; verificar adaptación C6 del productor AG1 antes de cablear.
- governed-command-port.ts (9dc51097): lookup cerrado, autoriza, delega runtime y audita. governed-command-map.ts (2ef66a2c): BINDINGS vacío deliberadamente; no llenar a mano por nombre ni invocar module.handle directamente. Solicitar a AG1/AG3/AG4 correspondencia publicada y acreditada.
- web/api/actions.ts (8e3f85a9): decideAction(id,hash,approve|deny), reconcileAction, cancelAction; conservar como patrimonio legacy, no asumir equivalencia hash/revision o deny/reject.
- ApprovalModal.tsx (6a6f009c): presenta hash, proveedor, caducidad, firmas, conciliación y cancelación. Carga inicial selecciona primera acción awaiting_review por taskId, de modo que ramas scheduled/outcome_unknown no son alcanzables por esa carga. Propuesta: revisión exacta por ID, estado actualizado y fence de sesión; verificar consumidor efectivo antes de tocar. No duplicar ApprovalInbox.
- api/client.ts (b322e33a): scope por sesión, X-Tenant-Id, assertCurrent y no-store. Reutilizar, añadir pruebas de cambio de sesión antes de cualquier efecto diferido.
- TasksAutomationsWorkspace.tsx (ba5695be): separación live/demo; LiveTaskBoard lectura y automatización no conectada. Preservar.
- ViewEnvelope y workspace-adapter: canAct vacío, frescura desconocida; no habilitar botones por declaración de manifest. FormTemplate anuncia borrador de solo lectura aunque campos editables; propuesta futura aclarar estado y no prometer guardado.

## Inventario de circuitos futuros (no endpoints nuevos)
| Superficie | Intención humana | Mecanismo que debe consumir | Estado / condición |
|---|---|---|---|
| Tareas/Kanban | crear, asignar, mover, cancelar | C4/C5/C6, capacidad instalada y revisión de tarea | no promover drag local a éxito |
| Automatizaciones | diseñar/publicar/activar SOP | C4 target SOP versionado, C7, compiler | separar draft/publicación/activación |
| Cartera | crear proyecto, editar entidad | C4 capacidad con digest, CAS, receipt | IDs canónicos, no nombres |
| Documentos | subir, mover, editar, borrar | servicio artifact autorizado y recibo | bytes confirmados, ACL, revisión |
| Equipo | alta, rol, pausa | C9, política vigente, C4/C5 cuando operación aplicable | no mutar persona ni membership por skin |
| Apps/workspaces | comando declarado | governed-command-port, binding real, runner | mapa vacío en base; no cableado |
| Chat/contextual | aceptar propuesta o acción de tarjeta | mismo circuito que navegación humana | Slow sin autoridad; Fast comunica |
| WhatsApp | aprobar envío/rechazar | circuito existente, reconciliación y recibo | proveedor y F gates; no envío |
| Code | ejecutar, cancelar, aprobar operación | B09 y autoridad existente | preservar recibos/lease, no permiso general |
| Mi Empresa | guardar borrador, publicar, activar, rollback | compiler, C9 y gates de publicación | no activar por conversación |
| Observer | investigar | read-only | jamás conceder efectos |

## Contrato de UX propuesto, no nuevo schema
Gesto → borrador local sin autoridad → solicitud identificada y autorizada desde sesión → OperationProposal C4 → AuthorityPort C5 → revisión C6 si procede → runtime/runner → recibo → proyección y refresco. Mostrar con claridad pendiente, denegada, aceptada/encolada, ejecutada confirmada, fallida, cancelada, resultado incierto. No equiparar accepted a done ni aprobación a efecto. No reintentar automáticamente outcome_unknown. Reintento idéntico reutiliza clave solo conforme a política del productor. Cambio de payload, contrato, revisión o identidad exige nueva decisión. No usar texto del modelo como comando ejecutable ni permisos del envelope como PDP.

## Secuencia de reanudación
1. AG1 acredita A04/A05/A06 y C4–C6, pruebas negativas, estado y recibos. AG3 aporta capacidad instalada con contrato exacto. AG4 aporta publicación C9 cuando corresponda. AG2 aporta intención A17.
2. Founder autoriza cableado después de terminar core y mecanismos funcionales de interfaz. Verificar SHA y CI actuales.
3. Elegir un circuito pequeño de tarea; conservar diseño. Crear propuesta por vía existente acreditada, revisión exacta, recibir resultado y refrescar. No crear endpoint por conjetura.
4. Repetir por superficie de la tabla, con inventario de cada acción, capabilityId real, digest, riesgo, productor, consumidor, prueba y estado.
5. Convergencia y certificación integral; no activar por un caso aislado.

## Pruebas a preparar (no ejecutadas)
- Dos empresas y dos actores en una empresa: cross-tenant, permiso revocado, rol incorrecto, sesión cambiada antes de submit/response, no efecto.
- Capacidad no instalada, digest/version obsoleto, payload inválido, binding ausente, denegación PDP, no dispatch.
- Aprobación exacta, revisión modificada, expiración, doble firma si aplica, rechazo, cancelación, replay/doble clic concurrente.
- Accepted no se pinta como ejecutado; receipt ausente o timeout posterior a dispatch queda incierto; conciliación sin reenvío automático.
- Kanban/formulario no simula guardado; error y rollback de estado visual, refetch del resultado durable.
- QA canónica sin fixtures ni escrituras accidentales al navegar, PG17 RLS en persistencia, test:capacidades, test:arquitectura, typecheck, CI, C11 si afecta Fast. Recorridos de tres empresas antes de entrega.
- Auditar ramas históricas y dependencias pendientes antes de implementación; este inventario es focal, no exhaustivo de cada botón ni prueba de que una dependencia esté ausente en otras ramas.

## Entrega
MT05 cerrado únicamente como propuesta documental; implementación, cableado y certificación diferidos. No autoriza merge ni despliegue. Mantener MT04 como decisión de founder; AG1 sigue dueño de autoridad y ejecución.
