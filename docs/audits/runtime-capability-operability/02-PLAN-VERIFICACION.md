# 02 — Plan de verificación profunda

## Orden

### A. Descubrimiento y comprensión
- Seguir CapabilityRegistry y TenantScopedCapabilityRegistry hasta cada prompt/tool schema.
- Comparar contratos nativos, workspaces, paquetes hijos, fichas, patrimonio y render.
- Identificar consumidores de PatternCatalog.snapshot(), capabilityCensus(), agent.capabilities.list() y catálogos Slow.
- Comprobar si el agente recibe precondiciones, outputs, side effects, límites, ejemplos y referencias válidas.
- Verificar que outputs se describen para encadenar pasos.

### B. Rutas de ejecución
- Enumerar IDs registrados y clasificarlos por camino: CapabilityRunner, SOP direct-read, SOP runner adapter, ActionService, workspace dispatcher, servicio especializado u otra ruta.
- Cruzar cada ID con executor real, schema de entrada, salida, política, claim, receipt, retry y cancelación.
- Distinguir legacy_v1, governed_v2, tenant y published.
- Confirmar que no hay capacidades expuestas por UI/LLM cuyo handler sea stub o rechazo permanente.

### C. Administración
- Seguir instalación de paquete: pin, host ports, artefacto y registro.
- Seguir activación en bundle y publicación de dominio.
- Seguir asignación a roles/SOPs y retirada/revocación.
- Verificar rutas/UI para stage/activate/reconcile de patrones.
- Identificar operaciones solo owner y operaciones delegables.

### D. Observabilidad
- Revisar capabilityCensus(), endpoints consumidores y UI.
- Verificar estados independientes: declared, registered, installed, tenant-enabled, role-eligible, route-ready, authorized, executing, confirmed, verified.
- Comprobar que los motivos de bloqueo se devuelven en lenguaje que LAIA/agente pueda explicar.

## Matriz de pruebas

| Prueba | Escenario | Resultado esperado |
|---|---|---|
| CAT-01 | Contrato con input requerido | Planner conoce schema y produce input válido |
| CAT-02 | Schema perdido en bridge | Round-trip detecta pérdida |
| CAT-03 | Rol sin grant | Catálogo lo marca no elegible; PDP sigue denegando |
| CAT-04 | Bundle con capacidad sin executor | No aparece como ejecutable |
| CAT-05 | Executor sin host port | Readiness explica motivo antes de despacho |
| CAT-06 | Workspace command sin binding | UI/agente informa no gobernado |
| CAT-07 | Binding sin adapter | Gate falla en preflight sin propuesta engañosa |
| CAT-08 | Paquete hijo pinned y puerto ausente | Readiness informa paquete concreto |
| CAT-09 | Pattern learned aprobado | Se completa publicación o se explica bloqueo |
| CAT-10 | Revocación tras planificación | Runner deniega antes del efecto |
| CAT-11 | Resultado incierto | No se repite a ciegas; queda reconciliable |
| CAT-12 | Salida de capacidad | Siguiente paso consume output con schema/procedencia |
| CAT-13 | SOP con capability existente pero sin ruta gobernada | Rechazo antes de persistir/enqueue, no fallo tardío del worker |
| CAT-14 | Censo de capacidad en perfiles distintos | El estado de ejecutabilidad coincide con la ruta real y el perfil |

## Restricciones
- No ejecutar cambios de entorno ni encender flags.
- No instalar paquetes ni modificar bundles.
- No crear bindings de workspace por conveniencia.
- No cambiar allowedTools, roles o aprobaciones.
- No usar documentos legacy como evidencia actual sin volver al código del SHA actual.
- Ejecutar pruebas solo en entorno aislado y etiquetar exactamente qué se ejecutó.
- Cualquier fix debe conservar autoridad Kernel y Runtime existentes.

## Prioridad
Primero CAP-01/02 (el agente no comprende el contrato); después CAP-03 (comandos workspace), CAP-04 (administración de patrones), CAP-05 (elegibilidad por rol) y CAP-06 (readiness). Construir inventario ID → contrato → executor → route → owner → estado → test.


## Casos añadidos tras el trazado profundo

| ID | Escenario | Resultado exigido |
|---|---|---|
| CAT-15 | capabilityCensus sin fuente de ejecutores | Estado unknown; no lista vacía interpretada como ausencia de huérfanos |
| CAT-16 | Capacidad POR_OTRA_VIA sin ruta compatible en el perfil | No se presenta como ejecutable; motivo tipado |
| CAT-17 | Learning review con flag apagado | Ruta ausente identificada como feature no montada, no como fallo de autorización |
| CAT-18 | Learning review con flag encendido | La aprobación produce draft revisable; no se muestra active sin staging/activation |
| CAT-19 | Pattern publication con dos aprobaciones distintas | La composición productiva alcanza staged/active y reconcile verifica evento comprometido |
| CAT-20 | Workspace declaration con inputs/outputs | Bridge conserva el contrato y el snapshot devuelve el mismo schema/digest |
| CAT-21 | SOP admitido por contrato pero sin governed path | Rechazo antes de persistir o encolar en tenant/published |
| CAT-22 | CAPABILITY_RUNNER_PROFILE gobernado y efecto | Claim, revalidación, dispatch, settlement y resultado incierto quedan trazables |

## Estado de ejecución

Todos los casos CAT-01 a CAT-22 son escenarios propuestos, no resultados PASS. No se han ejecutado tests, typecheck, builds ni llamadas a proveedores en esta ampliación. La prueba `capacidades-vivas.test.ts` y `viva-pattern-integrity.test.ts` se han leído como fuentes, no ejecutado.


| CAT-23 | Capacidad bootstrap con adapter Zod pero contrato inputs/outputs vacío | Planner recibe contrato suficiente y la validación del adapter coincide con él |
| CAT-24 | code_run registrado sin codeBridge | Estado routeReady=false con motivo; el runner rechaza antes del dispatch |
| CAT-25 | Paquete hijo instalado pero ausente del bundle tenant | Estado installed=true, tenantEnabled=false; no se presenta como invocable |
| CAT-26 | Cinco composites marcados POR_OTRA_VIA | Cada uno muestra routeOwner y superficie real; no se cuentan como SOP tool genérica |
| CAT-27 | Efecto send_email/send_whatsapp/calendar aprobado | Se prueba preparación, aprobación vinculada, dispatch proveedor, receipt y reconciliación por separado |

| CAT-28 | investigar-leads en legacy/tenant/published | Legacy ejecuta; tenant/published bloquea antes del worker si no hay adaptador; UI explica el motivo |
| CAT-29 | investigar-leads con adaptador gobernado futuro | Claim/fence, procedencia de fichas, artifact receipt y replay sin duplicado |
| CAT-30 | Composite send_email/send_whatsapp/create_calendar_event | Confirmar cada binding de los cinco composites hacia OperationExecutor; no inferirlo por nombre o por pertenecer a POR_OTRA_VIA |


### Casos de efectos externos y autorización

| ID | Escenario | Resultado exigido |
|---|---|---|
| CAT-31 | AuthorityGate acepta cualquiera de los cinco composites run_sop/investigar-leads/send_email/send_whatsapp/create_calendar_event | Cada ID resuelve adapter real y alcanza el servicio propietario, o se rechaza antes de encolar; nunca falla tarde por adapter ausente |
| CAT-32 | Miembro autenticado sin actions.approve llama WhatsApp drafts/:id/send | Preparación permitida según su rol, aprobación denegada antes del proveedor; rol con permiso puede aprobar revisión exacta |
| CAT-33 | Email Google/Resend y calendario Google por ActionService | Aprobación, conexión/generación, dispatch intent, receipt tipado, estado unknown y reconciliación coherentes; sin confundir accepted con delivered |
| CAT-34 | WhatsApp Meta/Evolution por ruta especializada | Flag/conexión/allowlist, revisión, ledger, attemptId, providerId, replay y conciliación verificados con transporte simulado |


CAT-01 a CAT-34 son escenarios propuestos, no resultados PASS. No se han ejecutado tests ni llamadas a proveedores.

| CAT-35 | Target capability `run_sop` frente a reacción `run_sop` | Distinguir target compuesto de la ruta que crea una tarea `kind: sop`; sin adapter, denegar antes de encolar |
| CAT-36 | Target capability `investigar-leads` frente a `LEAD_INVESTIGATION_SOP` | No confundir el composite del catálogo con el worker SOP especializado; probar cada ruta y su perfil por separado |

CAT-01 a CAT-36 son escenarios propuestos, no resultados PASS. No se han ejecutado tests ni llamadas a proveedores.
