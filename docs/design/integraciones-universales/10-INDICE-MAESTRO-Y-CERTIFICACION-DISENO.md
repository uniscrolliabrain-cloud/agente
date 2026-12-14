# MT10 — Índice maestro, riesgos y aceptación del diseño
Estado: DESIGN-ONLY / pendiente de aprobación del fundador. authority:none.
Base de diseño: 4b6554ac1f70afbdc3b69dc72490065337731714.
Último contraste de main (MT07): 02510d9b6d4210931eb4c7828a044026081239bf.
No autoriza programación, publicación, merge, despliegue, conexión ni efectos.

## 1. Índice normativo de la campaña
| Documento | Responsabilidad |
|---|---|
| [01 Arquitectura](README.md) | Tesis, límites, cartografía y fábrica universal |
| [02 Fábrica cognitiva](02-FABRICA-COGNITIVA-Y-COMPOSICION.md) | Diseño/revisión LLM, prompts, evidencia, aprobación y composición |
| [03 Transportes](03-TRANSPORTES-Y-CONEXIONES.md) | Composio, API directa, MCP, multicuenta y webhooks |
| [04 Catálogo](04-CATALOGO-SEMANTICO-Y-PIPELINES.md) | Inventarios, identidad semántica y lotes empresariales |
| [05 Compilador](05-COMPILADOR-CONTRATOS-Y-ADAPTADORES.md) | Schemas, mappings, factories, pruebas y ejemplos |
| [06 Ciclo de vida](06-CICLO-DE-VIDA-Y-RECUPERACION.md) | Drift, rollout, revocación, retirada y recuperación |
| [07 ADR y handoff](07-ADR-Y-HANDOFF.md) | 12 decisiones candidatas, 12 sprints y gates |
| [08 Casos P0](08-CASOS-P0-Y-REVISION-TRANSVERSAL.md) | Captación, citas, documentos y corrección de composición |
| [09 Procedure V2](09-PUBLICACION-PROCEDURE-Y-APROBACIONES.md) | Publicación, límites y aprobación de efectos |
| 10 Índice maestro | Cierre, riesgos y aceptación |

Orden de interpretación: invariantes y contratos vivos del repositorio prevalecen sobre cualquier propuesta documental; MT08–09 corrigen las hipótesis previas de composición y precisan I10/S10. Un ADR candidato no se transforma en decisión aprobada por aparecer en este índice. Contradicción futura: detener cambio afectado y revisar con fundador. No declarar el diseño normativo del repo hasta su aprobación.

## 2. Arquitectura consolidada
Tres circuitos independientes: fábrica de artefactos, conexión/publicación empresarial y ejecución gobernada. El catálogo externo nunca es el registro ejecutable. El contrato C8 y su binding privado, versionado y revisado, son el resultado de compilación. La instalación estática y publicación de empresa no conceden autoridad de despacho. Fast comunica; Slow propone; Kernel valida; Runtime ejecuta. LLM opcional para diseño, revisión o tarea cognitiva; no obligatorio para operaciones deterministas ni autorizado a generar código ejecutado en producción. No duplicar runtime, kernel, Store, EventBus, catálogo, claims, approvals ni scheduling.
 
Procedure V2 ya admite capabilityId registrado y pasos secuenciales; el enum legado SOP no limita todo el kernel. No abrir el enum como primer paso. La ruta de resolución actual rechaza procedimientos que incluyen requiresApproval; usar operaciones C4 individuales para tales efectos en piloto. Publicación V2 y pausa por paso son propuestas pendientes, no funcionalidades certificadas. Composio, APIs y MCP son transportes. Mantener el proveedor fuera de la decisión de autoridad.

## 3. Matriz de riesgos
Impacto cualitativo de diseño, sin probabilidades inventadas. Responsables funcionales propuestos, no asignaciones de personas ni roles productivos.
| Riesgo | Impacto | Control y gate | Responsable funcional |
|---|---|---|---|
| R01 credencial/cuenta cruzada | crítico | tenant/owner/actor/role, cuenta exacta y generación, dos tenants/dos cuentas | integración + seguridad |
| R02 tool o URL arbitraria | crítico | binding cerrado, DSL acotada, hosts permitidos, rechazo de drift | compilador + seguridad |
| R03 ejecución sin autoridad | crítico | C4/C5, bundle y PDP actuales, runner y tests negativos | kernel/runtime |
| R04 duplicación de efecto | crítico | claim CAS/fence, accepted/unknown, reconciliación | runtime + adaptador |
| R05 release con binding cambiado | alto | versión/digest, pin y pruebas exactas, no fallback | release + C8 |
| R06 publicación inválida de Procedure | alto | identidad, estado, versión, dependencias, aprobación, no fallback a legado | publicación + kernel |
| R07 aprobación de input mutable | crítico | revisión del contenido final y binding exactos; revalidación previa | autoridad |
| R08 fuga de datos en logs o prompts | alto | minimización, ACL, refs, TTL, exclusión de secretos | cognición + seguridad |
| R09 falso éxito por HTTP 200 | alto | semántica confirmada por acción, receipt real, estado separado | adaptador + runtime |
| R10 inventario confundido con ejecución | alto | estados por evidencia y reconciliador existente | catálogo |
| R11 pins distintos entre procesos | alto | comparar build/manifest, detener admisión afectada | release |
| R12 migración destruye evidencia | alto | historial, reconciliación y rollback monotónico | operación + datos |
| R13 coste/latencia no controlados | medio/alto | límites por tenant y cuenta, presupuesto, medición real | operación |
| R14 dependencia AG7 no integrada | alto | S00 antes de extender; consultar main/PR actuales | convergencia |
| R15 dos autoridades o schedulers | crítico | reutilizar puertos existentes, revisión arquitectónica | fundador + arquitectura |
| R16 proveedor cambia semántica sin schema | alto | fuentes y pruebas por acción, suspensión ante incertidumbre | integración |

Cada riesgo requiere una evidencia y aceptación del control antes de liberar el tramo correspondiente; no afirmar que todos estén mitigados por este documento.

## 4. Responsabilidades y fronteras
Fundador: aprueba decisiones arquitectónicas y alcance de campaña. Responsable técnico: revisa diseño, diff, tests, manifest/artefacto y release exactos. Responsable empresarial autorizado: publicación, roles y configuración dentro de tenant. Titular/autorizante: consentimiento de conexión y scopes permitidos. Humano con autoridad vigente: revisión de operación cuando corresponda. Slow diseñador/revisor: propuestas sin autoridad. Compilador: validación pura y construcción de candidato. Kernel: admisión/revisión. Runtime: ejecución durable, claims, checkpoints y resultados. Adaptador: transporte y evidencia de outcome, no permiso. Observer: detección/proyección, no autoaprobación.
 
Los responsables técnicos y de publicación no se equiparan automáticamente a owner/admin/member ni a actions.approve; comprobar contratos de autoridad. No introducir permisos nuevos por esta descripción.

## 5. Criterios de aceptación
| Gate | Evidencia necesaria | Estado en diseño |
|---|---|---|
| D1 integridad documental | diez documentos y diff exclusivamente docs | verificable por GitHub |
| D2 coherencia de diseño | correcciones MT08/09 y riesgos documentados | propuesta completada |
| D3 aprobación de arquitectura | decisión explícita I01–I12 y alcance | PENDING |
| E1 convergencia | AG7 integrado, montaje/pin/CI exactos | NOT_VERIFIED |
| E2 compilador | fixtures deterministas, schemas y rechazos | NOT_RUN |
| E3 integración | C8 registrado, procesos montados, bundle y rol | NOT_RUN |
| E4 lectura | resultado tipado, cuenta/tenant y revocación verificadas | NOT_RUN |
| E5 efecto | revisión exacta, claim, outcome/receipt y conciliación | NOT_RUN |
| E6 fábrica cognitiva | prompt y output vinculados, revisión y pruebas | NOT_RUN |
| E7 composición | Procedure V2 publicado y gobernado; efectos individuales | NOT_RUN |
| E8 dogfooding | caso P0 real autorizado, evidencia y recuperación | NOT_RUN |

D1-D2 no son certificación productiva. Toda evidencia futura identifica SHA, comando, entorno, fecha y resultado; no transferir pruebas entre SHAs. No declarar DONE de integración por un documento, manifest, mock o resultado HTTP.

## 6. Handoff y orden de implementación
Mantener los 12 sprints de MT07, con S10 precisado por MT08/09: investigar productores/publicación Procedure V2 antes de cambiar contrato; composición de lecturas y C4 de efectos individuales en piloto; extensión de pausas por paso solo tras aprobación específica. Prioridad P0: Google Drive lectura, una acción Composio read-only, una herramienta MCP read-only, un efecto externo individual aprobado y conciliable. Casos comerciales y citas después de esas pruebas. Los 217 pares de declaración, 216 IDs, 36 candidatos y 96 residuales recuperados en MT04 son inventario editorial, no objetivo de instalación masiva. Preservarlos y reconciliar live.
 
Antes de implementar: leer AGENTS/README/manual vigente, resolver main SHA, comprobar PR #75 y convergencia, revisar cambios compartidos y presentar propuesta de sprint. No comenzar por crear repos nuevos ni por reemplazar código de AG7. No programar simultáneamente contratos incompatibles. Mantener rama de diseño como referencia, no mezclar con implementación sin autorización.

## 7. Verificación y límites
Antes de crear este documento se consultó compare_commits entre base fija y composio-y-api: 9 commits ahead, 0 behind, exactamente nueve archivos añadidos bajo docs/design/integraciones-universales, ninguno ejecutable. Esa verificación corresponde al estado previo a MT10; repetir tras guardar para certificar el diff final.
Inspección estática selectiva del código, revisión documental y recuento de inventarios. No auditoría exhaustiva de todos los archivos/consumidores, no verificación de disponibilidad de cada acción externa ni de costes, no pruebas, conexiones ni efectos reales. El último estado observado de PR #75 era abierto/no fusionable (MT07), no afirmación de estado presente. Consultar de nuevo al retomar implementación.
 
La campaña documental queda cerrada como propuesta revisable. No iniciar nuevos macroturnos de implementación por una señal S sin cambio explícito del mandato de solo diseño. Si se amplía diseño, definir alcance concreto (UX, catálogo de acciones, política o ADR) y preservar esta entrega.
