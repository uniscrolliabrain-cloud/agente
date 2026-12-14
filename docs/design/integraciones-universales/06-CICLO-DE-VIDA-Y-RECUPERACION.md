# MT06 — Ciclo de vida, drift, retirada y recuperación
Estado: propuesta documental, authority:none. Base 4b6554ac1f70afbdc3b69dc72490065337731714. Complementa [arquitectura](README.md), [fábrica](02-FABRICA-COGNITIVA-Y-COMPOSICION.md), [transportes](03-TRANSPORTES-Y-CONEXIONES.md), [catálogo](04-CATALOGO-SEMANTICO-Y-PIPELINES.md) y [compilador](05-COMPILADOR-CONTRATOS-Y-ADAPTADORES.md). No autorización de implementación, despliegue, modificación de secretos o datos.

## 1. Contraste con código vivo
| Fuente | Comportamiento observado y consecuencia |
|---|---|
| apps/server/src/engine/capabilities/domain-publication.ts | Comprueba publicación activa, historial, bundle, lexicon y digests de contrato; relee publicación para detectar concurrencia. No fija explícitamente identidad del adaptador remoto. |
| apps/server/src/engine/capabilities/package-loader.ts y registry.ts | Instalación estática y colisión de IDs; no se presupone convivencia de dos versiones con mismo ID. |
| apps/server/src/engine/execution/capability-runner.ts | Claims durables, CAS, fence, attemptId, comprobación de revisión, resultado confirmado estructurado ligado a contrato y binding de operación. Accepted/unknown bloquean nuevo envío. No confundir bindingDigest actual de operación con digest candidato de transporte externo. |
| apps/server/src/engine/authority/operations.ts | Guarda digests por capacidad, resultados y step en checkpoint; comprueba decisión y revisión antes de dispatch. En la base permite conservar resultados de lectura en checkpoint y serializa extractos de evidencia. Requiere revisión de consumidores y reconciliar protecciones AG7 antes de ampliar integraciones. |
| apps/server/src/engine/authz/tenant-permissions.ts | Owner/admin/member son roles de empresa, separados de plataforma; member no aprueba. Membership fresca y suspensión. No deducir permiso de release de actions.approve. |
| apps/server/src/engine/events/replay.ts | Replay histórico acotado a 199 resultados con indicador truncated; no es cursor durable ni reejecución. |
| apps/server/src/google-auth.ts | Generación de conexión, scopes, membresía, CAS refresh/reconnect; modelo inicial para invalidación. |
| apps/server/src/engine/execution/sop-fence.ts | Fence de bundle, publicación y digests; no ampliar SOPs por mera instalación. |

Inspección estática, no prueba de ejecución real. Las ramas concurrentes pueden resolver algunos gaps; verificar main vigente antes de implementar.

## 2. Cuatro ejes de estado independientes
Paquete: draft -> reviewed -> tested -> approved -> release_ready -> installed -> retired. Estos estados son conceptuales, no un enum nuevo aprobado. Publicación de empresa: ausente, candidata, publicada, sustituida o retirada; utilizar revisión monotónica e historial nativos. Conexión: active, suspended, revoked, reconnect_required (ver MT03). Operación: estados nativos de tarea/decisión/claim; no sustituir por estado de paquete. Una quinta dimensión descriptiva es evidencia real (NOT_RUN/PASS/FAIL/SKIP con entorno y SHA). No usar un booleano integrationEnabled como sustituto de estos ejes.

## 3. Identidad de una release y cambio de contrato
Congelar capabilityId, capabilityVersion, contractDigest, bindingDigest de transporte (nuevo concepto), manifestDigest, artifact/build identity, compilerVersion, sourceDigest, sourceActionRef/version, revisión de pruebas y aprobación. No incluir credenciales. Para garantizar que cambiar solo el mapping no conserva autorización anterior, el diseño debe ligar binding de transporte a un contrato/revisión publicado o a un campo de digest consumido por C5 y runner. Alternativa preferida para primer piloto: nuevo contract version/digest ante cualquier cambio semántico de binding, con bindingDigest explícito dentro de metadatos de contrato revisados por consumidores; no confiar solo en manifestDigest. Decisión pendiente de aprobación, no modificación de C8 existente. Cambios de credencial o asignación no son cambios de binario, pero invalidan la referencia de conexión y revisión operativa correspondiente.

Clasificación propuesta:
| Cambio | Acción |
|---|---|
| Texto documental sin cambio de contrato ni binding | actualizar procedencia, no cambiar executor; verificar digests |
| Campo opcional adicional de proveedor ignorado por normalizador | comprobar equivalencia y fixtures; no activar si incertidumbre |
| Campo obligatorio, tipo, enum, output o mapping | nueva revisión candidata, análisis de consumidores, tests y aprobación |
| Scope, cuenta, recurso, efecto, confirmación, idempotencia | revisión de seguridad obligatoria; nueva versión si cambia contrato/binding; nunca ampliar scopes automáticamente |
| Endpoint/tool retirado, identidad o schema incompatible | bloquear nuevos despachos afectados, mantener evidencia y conciliación |
| Vulnerabilidad o pérdida de credencial | suspensión local inmediata conforme autoridad existente, sin esperar revisión del catálogo |

## 4. Detección de drift
Usar un trabajo de descubrimiento read-only autorizado (manual primero; frecuencia configurable solo tras aprobación) que compara snapshot normalizado con release fijada. No llamar acciones de negocio para detectar catálogo. Diferenciar error de descubrimiento, catálogo parcial, acción ausente y cambio demostrado. No tratar falta de respuesta como retirada confirmada.
Algoritmo de diseño: adquirir fuente fijada -> verificar autenticidad, completitud y límites -> normalizar -> comparar digests y diff semántico -> categorizar -> emitir evidencia por EventBus -> proponer revisión o suspensión según política -> validar y aprobar candidato. No autoactualizar manifest, registry, credenciales ni bundle. En dispatch, comprobar binding vigente y versión efectiva cuando proveedor lo permita; si no es posible demostrar versión/compatibilidad, política conservadora de bloqueo para efectos, y no certificar compatibilidad de lecturas. El detector no es autoridad ni segundo scheduler.
Preservar pruebas negativas: catálogo reordenado, campos no semánticos, snapshot parcial, 429, schema malicioso, versión sin pin, proveedor que ignora versión, cambio de significado sin cambiar schema. La ausencia de diff no demuestra equivalencia semántica; exigir pruebas documentadas y reales.

## 5. Rollout, convivencia y rollback
Registry actual no admite dos contratos diferentes con mismo ID. Por tanto no prometer canary por tenant con dos versiones simultáneas del mismo id en un proceso. Primera estrategia candidata: ventana coordinada para tenants consumidores, bloquear admisión de la capacidad afectada mediante publicación/política autorizada, inventariar SOPs y tareas dependientes, drenar trabajo seguro, mantener vía de reconciliación para efectos inciertos, instalar release exacta en API y workers, verificar arranque y registro, publicar nuevo bundle con historial y revalidar SOPs. Una tarea antigua no puede ejecutarse contra el nuevo contrato silenciosamente. Si se requiere convivencia real, estudiar aislamiento de despliegues o nuevos IDs versionados y sus consumidores; no adoptar sin decisión.
Antes de publicar comprobar misma matriz de pins/artefactos entre procesos, integridad de build, catálogo/ejecutor y configuración tenant. Ventana de indisponibilidad es preferible a mezcla insegura. No activar todos los tenants por defecto.
Rollback: retirar admisión de revisión nueva, reconciliar efectos en vuelo, restaurar artefacto compatible y publicar una NUEVA revisión monotónica que refiera contrato previo (no rebobinar historial ni restaurar base indiscriminadamente). Revalidar conexiones, permisos, SOPs y claims; no reutilizar automáticamente aprobaciones anteriores. Si el proveedor ya no acepta versión previa, rollback técnico no restaura funcionalidad; mantener bloqueado.

## 6. Revocación, retirada y migración de conexiones
Revocación: fence local primero (generación/estado), negar nuevas resoluciones y revalidar lectura antes de exponer output. Intentar revocación remota autorizada y registrar éxito o fallo separado; no asumir que cancelar HTTP revierte efecto. No registrar tokens. Los checkpoints de lectura quedan sujetos a ACL y vigencia; si no hay reautorización verificable, bloquear reanudación. Los receipts y evidencia mínima de efectos deben conservarse bajo política de acceso y retención, incluso tras retirada del paquete.
Migración de cuenta: nueva conexión autorizada, verificación de cuenta y scopes, nueva asignación revisionada, invalidar aprobaciones/inputs que dependían de cuenta anterior; nunca mover automáticamente claim o externalRef a otra cuenta. Migrar datos solo por operación explícitamente autorizada. Mantener recursos externos referenciados al namespace de cuenta original.
Retirada definitiva: identificar consumidores, publicar retirada y revocar asignaciones, desactivar triggers pertinentes, drenar tareas no despachadas/seguras, conciliar efectos inciertos, conservar historial/recibos y retirar pin únicamente tras comprobar que no se pierde capacidad de conciliación. Si conciliación requiere acceso revocado, escalado humano autorizado sin reactivar por defecto. No borrar conexiones o datos por el simple uninstall.

## 7. Recuperación operativa por punto de fallo
| Punto de fallo | Recuperación propuesta |
|---|---|
| Antes de aprobación | corregir borrador, nuevo digest, repetir revisión dependiente |
| Release aprobado, instalación parcial | no publicar, rollback o completar montaje bajo operador autorizado |
| Cambio de bundle entre admisión y dispatch | revalidar, denegar contrato/revisión obsoletos |
| Claim reservado pero no despachado | usar recuperación nativa fenced, solo retry_safe confirmado por runtime |
| Crash/timeout durante dispatch | conservar outcome_unknown; reconciliar, nunca reenviar a ciegas |
| Accepted con referencia externa | consultar estado o webhook autorizado, ligado a cuenta y claim original |
| Confirmed pero receipt no persistido/consumible | reconciliar efecto y evidencia; no fabricar recibo ni repetir |
| Lectura completada y conexión revocada | no exponer ni reutilizar checkpoint sin nueva autorización |
| Webhook duplicado/fuera de orden | dedupe durable, validar transición y correlación; no iniciar efecto por duplicado |
| Worker o API con pins distintos | detener disponibilidad afectada, corregir composición antes de republicar |

Reconciliación: una observación read-only del proveedor o revisión humana basada en evidencia verificable; no operación de escritura disfrazada. Vincular tenant, cuenta, capability/version, contractDigest, binding original, claim, attempt/fence, externalRef y evidencia. Si no se puede atribuir inequívocamente el efecto, mantener unknown. No cambiar estado del claim mediante un nuevo endpoint sin revisar protocolo CAS/autoridad actual. El runner actual bloquea accepted/unknown, pero no se ha certificado un reconciliador universal ni su capacidad para reanudar automáticamente cada proveedor. Implementar solo después de contrastar puertos específicos. Si el efecto se demuestra ausente, la decisión de reintento corresponde al runtime y nueva revisión cuando aplique, no al modelo.

## 8. Observabilidad y operación humana
Tres vistas propuestas sobre proyecciones/eventos existentes: catálogo y drift (fuente, revisión, diff y estado de pruebas), conexiones y publicación (tenant, cuenta enmascarada, generación, scopes, vigencia y bundle), operaciones pendientes de conciliación (claim, referencia externa autorizada, edad, outcome, evidencia y siguiente acción humana). No añadir store o panel independiente sin revisar superficies existentes. Métricas candidatas: tiempo de espera, fallos por fase, rate-limit, latencia, drift, revocaciones, claims inciertos, antigüedad de conciliación y coste observado. Usar etiquetas de baja cardinalidad; IDs, cuerpos, números y tokens fuera de métricas. Registrar correlación en eventos con esquema explícito y ACL. Replay histórico acotado no garantiza reconstrucción completa ni concede autorización para despachar.
El observador puede detectar anomalías y generar propuestas, no mutar permisos ni aprobar actualizaciones. Una alerta no equivale a fallo confirmado. Definir tiempos de respuesta operativos por clase de efecto antes de producción, no inventar SLA.

## 9. Gates de release y matriz adversa
Matriz de evidencia por SHA: validación de schemas, compilador determinista, C8 pin y artefacto, registry collision, runner/PDP, identidad multitenant, cuenta múltiple, revocación, cancelación, pérdida de lease, dos workers, resultado incierto, callback firmado, duplicado, drift y rollback. Fixtures reproducibles primero; entorno aislado con persistencia real y proveedor sandbox autorizado después. Verificar instalación y arranque de procesos, publicación real y operación de lectura/efecto con evidencia. No contar prueba de un SHA para otro. En esta fase todos los tests NOT_RUN.
Gates bloqueantes: autorización faltante, dependencia no verificada, contrato sin digest, resultado crítico abierto, cuenta ambigua, pruebas requeridas fallidas/omitidas, pins inconsistentes o incapacidad para reconciliar el efecto elegido. Excepciones requieren decisión humana explícita y alcance limitado, nunca desactivar invariantes.
Decisiones requeridas: binding de transporte en contrato/publicación, mecanismo de suspensión y admisión, ventana rollout vs convivencia, autoridad de conciliación, política de evidencia/retención, frecuencia de descubrimiento y SLO. No aprobación implícita de ninguna.

## 10. Continuidad y handoff
MT07 propuesto: cerrar decisiones de arquitectura en ADRs, mapa productor-consumidor actualizado frente a main y plan de implementación por sprints con contratos, dependencias, gates y no-go. Separar diseño aprobado de tareas futuras. Antes de programar, reconciliar PR AG7 #75 y convergencia de hijos, comprobar main y solicitar aprobación de cambios compartidos. Este MT no ha verificado nuevos endpoints externos ni modificado código, secretos, permisos o infraestructura.
