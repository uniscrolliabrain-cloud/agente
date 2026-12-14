# MT09 — Publicación gobernada de Procedure V2 y composición con efectos
Estado DESIGN-ONLY, authority:none. Base de código 4b6554ac1f70afbdc3b69dc72490065337731714. Complementa [MT08](08-CASOS-P0-Y-REVISION-TRANSVERSAL.md) y prevalece sobre hipótesis anteriores de composición. No autoriza implementación.

## 1. Qué existe realmente
- kernel-contracts.ts: Procedure V2 de 1–50 pasos, capabilityId no enum legado, input template, when y required. No incluye active, tenantId, owner, approvalId ni publication digest en el schema de procedimiento.
- authority/adapters.ts: busca procedure bajo KERNEL_OWNER, kind procedures, target.sopId. Si parsea, comprueba versión, bundle fresco, capacidades y deniega cualquier requiresApproval. Agrega riesgo/efectos y fija digests; executorRole exige role.sops y allowedTools por paso. Si no parsea, intenta SOP legado del owner. No se observa verificación explícita p.id === target.sopId, estado de publicación ni enlace a aprobación de diseño en esta rama de resolveTarget. No concluir fuga entre empresas sin revisar TenantScopedStore y productores.
- validateInput para SOP/procedure solo plainJson, no schema detallado de intención. Para capacidad individual intenta z.fromJSONSchema si schema declarado; si falta, acepta plainJson. Por tanto el compilador propuesto debe exigir schemas concretos y validación de datos resueltos.
- authority/routes.ts: POST de propuesta humana y POST de decisión de revisión; identidad deriva de sesión. No es ruta de publicación de Procedure V2.
- gate.ts: C5 decide, fija digest de revisión de target/input/rol/principal; para Slow siempre revisión; aprueba con membresía humana y CAS, libera tarea durable exacta. Receipt de decisión no demuestra efecto.
- operations.ts: operationState guarda procedure, digests, input, reads, step, results y requiresApproval global; revalida decisión y usa runner de lectura o efecto; no contiene máquina de revisión individual por paso.
- procedure.ts: intérprete puro, secuencial, referencias a input/steps; checkpoint tras paso; optional step puede omitir algunos fallos. No tiene pausa humana ni subprocedimiento.
- pattern-publication.ts: staging y activación del SOP legado mediante aprobaciones distintas, recompilación, CAS y evento committed; no publica Procedure V2 por sí mismo.
Inspección estática de estos archivos y árbol; no búsqueda exhaustiva de productores, scripts, migraciones o rutas. No afirmar ausencia total de publicación V2. Verificar main vigente antes de implementar.

## 2. Publicación de procedimientos: propuesta de mínima extensión
Aprovechar el patrón existente de draft -> staging -> activation de Pattern Factory y los mecanismos de persistencia/autoridad nativos, pero no reutilizar sopSchema como si fuese procedureSchema. Revisión previa de productores de records KERNEL_OWNER/procedures, aislamiento físico de Store, reglas, roles y consumidores. No crear un nuevo catálogo soberano.
Documento candidato de publicación (no tabla aprobada): tenantId, procedureId, version, procedureDigest, draftDigest, capabilityDigests por id, bundle revision/publicationDigest, lexicon revision, inputSchema digest, policy revision, authorRef, stagingApprovalRef, activationApprovalRef, activationEventRef, state. Separar definición de procedimiento y sobre de publicación para no contaminar el contrato puro. Resolver exclusivamente mediante tenant scope confiable. No leer publicación por id de otro tenant ni aceptar un documento suministrado por el usuario como activo.
 
Flujo:
1. Seleccionar capacidades ya instaladas y publicadas, bundle fresco. Resolver IDs exactos; ningún alias implícito.
2. Compilar a Procedure V2 con schema nativo; validar referencias, tipos y condiciones, pasos únicos y límite. Probar datos faltantes, optional y errores de efecto; exigir required:true en efectos piloto. No usar templates parciales para campos críticos.
3. Persistir candidato inactivo con digest y dependencies, authority:none. Revisar schema de intención y efecto agregado. Ninguna llamada a proveedor.
4. Aprobación técnica de procedimiento exacto, staging por transacción, validar identidad y dependencias nuevamente. No confundir con aprobación de ejecución C5.
5. Activación distinta vinculada al staged digest, CAS, evento y revalidación; asignar rol mediante autoridad de empresa existente. Preservar historial monotónico.
6. Gate resolveTarget debe comprobar identidad exacta, publicación activa, tenant, versión, digest y dependencias; ausencia, corrupción o retiro deniega. Evitar fallback silencioso a SOP legado si el id V2 existe pero está inválido/retirado. La compatibilidad histórica debe tener resolución explícita y tests.
7. OperationExecutor y runner revalidan decisión, publicación/contratos/rol y binding de conexión antes de dispatch y al reanudar. Retirar publicación debe bloquear nuevas admisiones y detener trabajo no despachado conforme a política; conciliar efectos previos.

La activación no otorga permisos sobre todas las capacidades. La aprobación de un draft no es autorización de llamada. Los puertos de aprobación de Pattern Factory son inyectados: hay que identificar autoridad concreta, no asumir que C5 ya admite artifact targets.

## 3. Dos alternativas de composición de efectos
A (recomendada para piloto): conservar rechazo actual de Procedure V2 con requiresApproval. Agrupar lecturas y preparación en procedimiento publicado compatible; cada efecto aprobado se presenta como OperationProposal C4 de capacidad individual, con input final resuelto. Correlacionar por expediente/operación y refs de evidencia autorizadas; humano avanza al siguiente tramo, o trigger registrado con política explícita después de revisar contratos nativos. No construir scheduler ni concatenar tareas por LLM. No reutilizar la aprobación del procedimiento anterior.
B (evolución posterior): extender protocolo nativo OperationExecutor para pausa durable por paso y revisión individual exacta, conservando el mismo TaskWorker, C5, runner y Store. No quitar simplemente if(list.some(requiresApproval)) return null. Requiere diseño y aprobación transversal de C4/C5, operationState, TaskWorker, release, approval binding, CAS/fence, event schemas y reanudación. Alternativa posible es composición por operaciones hijas C4 aceptadas, sin nuevo motor; evaluar sus mecanismos de causalidad y espera existentes antes de elegir. No afirmar que existen suboperaciones durables en código actual.

## 4. Protocolo candidato de pausa/revisión por paso (opción B, no implementado)
Una revisión por efecto debe ligar tenant, principal, rol, parent operation/task, procedure id/version/digest, step id, capability contractDigest, binding de transporte, conexión/generación/asignación, inputs finales canonicalizados, referencias de resultados anteriores autorizados, policy revision y vigencia. El servidor calcula digest; el modelo no asigna reviewId ni identidad. No incluir token.
Estados conceptuales del tramo: ready -> prepared -> awaiting_review -> approved_bound -> dispatching -> confirmed/accepted/unknown/rejected. No sustituir enums existentes sin migración. Step id estable y claim único para la misma revisión. Un cambio de input, cuenta, contrato o dependencia invalida revisión antes de despacho. No recalcular texto aprobado desde datos mutables. Revalidar autorizaciones y evidencia de lectura histórica.
Una tarea retenida debe persistir checkpoint y revisión en transacción consistente; liberar una sola vez por CAS, nunca mantener worker bloqueado esperando humano. Tras crash, recuperar misma tarea/revisión, no crear otra. Un review expirado/rechazado antes del efecto impide despacho. Una revocación después del efecto no reescribe historial. Resultado accepted/unknown detiene dependencias que requieren confirmación; reconciliar antes de avanzar. La cancelación no deshace efecto.
Si el siguiente paso depende de confirmación, conservar evidencia de receipt exacta. Un paso omitido no equivale a completado; no marcar plan completo si un efecto sigue incierto. C5 actual retorna receiptId de decisión, no usarlo como receipt de proveedor.

## 5. Ejemplo: cita y aviso (MT08)
Tramo 1: procedimiento de lectura de disponibilidad con calendar.check_availability reconciliado a C8 y contrato real. Usuario elige slot; el servidor revalida.
Tramo 2: C4 individual calendar.create; revisión de calendario, fecha/hora/zone, cliente y efecto exactos; runner/claim; confirmar referencia de cita. Si accepted/unknown, detener aviso y conciliar.
Tramo 3: nueva C4 individual messaging.send con texto y destinatario resueltos y referencia de cita confirmada. Revisión propia; estado Meta accepted no equivale a entrega. Fallo de aviso no cancela cita.
Piloto A coordina manualmente las tres operaciones mediante UX existente, sin prometer pipeline autónomo. Opción B podría mantener un expediente causal con pausas, tras aprobación del protocolo. LLM opcional para interpretar petición o redactar aviso, nunca para elegir cuenta, confirmar disponibilidad o aprobar.

## 6. Matriz de pruebas obligatorias
- Publicación inexistente, id discordante, tenant ajeno, bundle o lexicon modificado, digest alterado, staging sin activation y evento no comprometido: denegar.
- Procedure V2 retirado no cae al SOP legado homónimo sin decisión explícita.
- Referencias forward/missing, tipo incorrecto, paso optional con efecto incierto, input crítico vacío: bloquear antes de despacho o conciliar.
- Misma revisión con distinto input/cuenta/step/tenant/rol: denegar; dos aprobadores concurrentes y crash de release: una sola tarea.
- Cambio de política, rol, autorización de lectura o conexión al reanudar: revalidar y bloquear si procede.
- Duplicado de claim, timeout antes/después, efecto confirmado sin receipt persistido, webhook duplicado: conservar semántica outcome.ts y CAS.
- C4 individual sigue operativo; regresión SOP legado, Pattern Factory, C8 y dos tenants.
No pruebas ejecutadas en fase diseño.

## 7. Decisiones y actualización del plan
I10/S10 de MT07 se precisan: primero investigar y certificar publicación Procedure V2, después usar composición de lecturas; no abrir enum legado como primer paso. Para efectos aprobados mantener C4 individuales en piloto. Elegir opción B solo si el fundador autoriza extensión de contratos compartidos. Revisar autoridad de release y publicación; no dar por hecho que el permiso actions.approve sirve para ambos. No iniciar programación.
Siguiente MT10 propuesto: cerrar índice maestro, criterios de aceptación y matriz de riesgos/responsabilidades, dejando una especificación lista para revisión del fundador, no certificación.
