# UPDATE-KERNEL · revisión 2 · 2026-12-12

Base técnica: main c80ec7f23141e13dc2391158fa5b9933b86e966b. Este documento y adendas de 35 MT prevalecen sobre instrucciones anteriores de esperar C4/C5/C8. Los siete MT, límites, propiedad y método se mantienen. Leer docs/plano/convergencia-5-agentes/DISENO-KERNEL.md §§10–11, packages/domain/src/{kernel-contracts,operation-proposal,capability-package}.ts, apps/server/src/engine/authority/*, engine/capabilities/package-tools.ts, tests/kernel/*.

## Disponible, no reconstruir
C4 v2 (target SOP id/version o capacidad id/digest; executorRoleId obligatorio para admisión efectiva; system trigger; authority none), C5 AuthorityGate.authorize/decide montado, policy allow/review/deny, procedureSchema v2, runProcedure, OperationExecutor, task operation en TaskWorker existente, readWithResult/runWithResult, packageExecutorTool e installCapabilityPackages y agent.toolExecutors, operationDraftSchema y proposeFromSlow (falta consumidor real del worker AG2). No crear otra puerta, registro o cola. Review es indeterminación resuelta por humano, no tercer polo axiomático; 18 axiomas no aprobados.

## Contrato de AG5
POST /api/operations con schemaVersion 2,id,target,input,rationale,evidence,idempotencyKey,executorRoleId,surface; servidor pone tenantId,proposer,authority,createdAt. POST /api/operations/reviews/:reviewId/decide {revision,decision}. NO GET de revisiones pendientes al corte; Claude se quedó ahí. K-REV01 pide listado paginado con tenant/actor autorizado, contenido exacto mínimo necesario, revisión, expiración y revalidación. No inventar ruta ni sustituir por listado Google. Mostrar unavailable hasta entrega. C5 accepted/receiptId es admisión/ID de decisión; taskId identifica tarea, no efecto. Memoria y UI consumen recibo terminal real.

## Pendientes de Claude
Extracción paquete base 17 herramientas, equivalencia 35 SOP v1, paquete Google/ActionService completamente genérico, trigger automático F2, listado revisiones y certificación integral. Procedimientos v2 con pasos requiresApproval propio se deniegan. Instalación C8 real no acreditada. No asumir aprobación de patrón por revisión C5. Mantener legacy. K1–K6 bajo Claude. F2/F10/F6/F12 no se presuponen.

## Peticiones al dueño (hipótesis estáticas, no defectos certificados)
K-REV01 P1 listado de revisiones (AG5). K-REC02 P0 probar enqueue antes de decisión persistida, release/crash y carreras approve/reject (gate.ts); K-REC03 P0 comprobar binding de revisión por política cuando target.requiresApproval=false, guardas de lectura y resultados omitidos/inciertos (operations.ts); K-SEC04 P0 revalidación de contexto antes de replay, rol/trigger al aprobar, evidencia real Slow; K-C8-05 P1 cancelación, atomicidad instalación y outcome del adaptador C8. AG1 reproduce pruebas de frontera y comunica a Claude; no modificar kernel unilateralmente. Bloquear solo circuito afectado.

## Continuidad
Corte: AG1/AG2/AG5 371a99a3; AG2 MT01 reservado. AG3 seis commits hasta 2d32f24a, MT01 iniciado; AG4 doce hasta c09fb0fd, MT01 parcial NOT_RUN, siguiente MT02 con residuales. Conservar informes, código y reservas; leer ledger, git log y bitácora remota. Actualización incorpora main sin force, preservar cambios locales inéditos, no reset --hard; si rama avanzó, reconciliar. Continuar desde MT activo/siguiente, no reiniciar. Maitreya ahora en main: preservar su PMV, perfiles y alta restringida, prueba no regresión, no absorberlo como campaña. Exclusiones: Composio, conexiones, 100 SOPs, hijos, producción y jardinería destructiva. CI previa no acredita nuevo SHA.
