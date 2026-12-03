> **Evidencia histórica, no mandato de implementación.** Los nombres nativos Actor, AgentActor, persona y actorId describen contratos observados, no entidades autónomas. El runtime común ejecuta el trabajo informático; los personajes representan y comunican. Las referencias P01–P33 y los pendientes de auditoría son históricos, no obligaciones. UI Lab no es referencia activa. Consultar [misión vigente](../README.md).

> **Nota de lectura posterior — subordinado a [misión AGNTES](../README.md).** Elegir patrones por utilidad profesional; no convertir todos los candidatos en SOPs ni imponer el compilador a todo trabajo. Evidencia y propuestas locales no fijan prioridades globales. Revalidar contra código actual cuando sea necesario; no asumir ejecución ni crear infraestructura duplicada.

# M08 — Pattern Factory y skills
Fuente VIVA 956f5ed54faf5a16d0162181bc015eb57cbdcb9f. Revisión estática.
- pattern-catalog.ts 83608bb5573040e216b193a4b0ff64bd54c77d99: snapshot fresh, digest, sopCompatible por enum, reconcileInventory/reconcileCandidates, sin autoridad.
- pattern-compiler.ts bc7841e151fd902d93838c87ca19dac49489fed0: composición secuencial, referencias a pasos previos, 50 pasos, profundidad 8, 200 definiciones, prohíbe reutilizar misma revisión en una expansión; SOP inactiva. No DAG nuevo.
- pattern-drafts.ts a700cb1ff3cf70c73b257a9923f4f43e15161fe5: persistencia por digest y actor, recompile y auth.
- pattern-publication.ts 121ca5d61dfaadd880a29d1b2a5e19871b1f1d8c (parcial): staging inactivo y activación separada, lock, revisión de dependencias, evento sop.pattern.activated staged. Verificar montaje y rutas CRUD antes de afirmar cobertura.
- capability-inventory.ts 995bcd1f22c1210650f2ed40a6c1d098b20f5c5a (parcial): coteja declaraciones exactas de workspaces, candidatos y residual, bindings explícitos, drift. Reutilizar para matriz AGNTES; no confundir declaraciones con ejecución.
- skills/marketplace.ts c9310929da6b86cbd9cdc94b73a4fd89ba8ffb5c: catálogo local de paquetes, install persiste metadatos, no instalación de código.
- skills/routes.ts d2fb600354007132ae757d6b17754090c8636f02: CRUD skill, entrypoint, requirements, prompt; instalación manual 501, comentario remite a ensureSkill en SOPExecutor, verificar implementación.
- skills/sop-routes.ts 50840046ec2ff7f8d86fc50eb2b435429668f98f (parcial): endpoint compile owner, propuesta inactiva; CRUD genérico permite active y version en schema. Verificar guardas externas y fences antes de concluir bypass.
P09–13: reutilizar; reconciliar inventario real, no implementar 36 SOPs ni 216 capacidades de golpe. Pipelines/boilerplates especializados y adaptadores pendientes de inspección; árbol consultado no muestra módulos con esos nombres en server/domain. No inferir ausencia global. Sin tests ni cambios funcionales.
