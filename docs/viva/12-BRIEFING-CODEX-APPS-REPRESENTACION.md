# Briefing de contexto para Codex — Apps, workspaces y representación semántica

## Naturaleza de este documento

Este documento es una transferencia de conocimiento, no un plan de ejecución obligatorio. El owner está satisfecho con tu método actual. Conserva tu criterio, tu metodología, tus gates, tu organización de commits y tu forma de contrastar el código. No se prescribe un orden de implementación, un número de sprints ni una solución técnica concreta. El código vigente y los contratos canónicos prevalecen sobre las descripciones de este briefing.

## 1. Objetivo de producto

AgntiaPro es una megaapp agéntica empresarial multiworkspace. Los agentes son interlocutores y representaciones de capacidades; la autoridad y ejecución residen en kernel, políticas, runtime determinista, SOPs y skills. El LLM propone, el sistema dispone. Las interfaces son capacidades de representación de la empresa compilada, no fuentes independientes de verdad empresarial.

El owner quiere consolidar el trabajo que ya has realizado en apps y los 34 workspaces, relacionándolo con el núcleo y los contratos semánticos VIVA. No solicita rediseño visual ni conexión de datos reales en esta fase.

## 2. Superficies que existen y alcance

- 34 workspaces demo en apps: preservar diseños, escenarios, navegación y componentes.
- 18 espacios del app principal: inventariar según el código actual, sin confundirlos con los 34 ni con los previews históricos de UI Lab.
- Tres metaapps accesibles desde perfil: identificar nombres, rutas y composición reales; no inferir una lista de tres desde documentación histórica.
- UI Lab es laboratorio de representación y demo, no tenant real.
- Launcher, escritorio, drawer, búsqueda, transiciones y escenarios constituyen infraestructura de acceso a capacidades visuales.
- Las superficies estáticas, adaptativas y servidas deben poder compartir un vocabulario semántico.
- No conectar APIs de negocio, cuentas de clientes, datos reales, proveedores ni credenciales ahora.
- No reemplazar diseños aprobados, duplicar workspaces o convertir demos en aplicaciones productivas por defecto.

## 3. Estado de ramas conocido

Repositorio uniscrolliabrain-cloud/agente. Rama VIVA integration/viva-codex. La última comparación realizada mostró main con un commit exclusivo y la rama de integración con 219 commits exclusivos en ese instante; no tratar estos números como HEAD actual. Contrastar refs y procedencia antes de integrar. El delta de main incluía:
- apps/ui-lab/src/apps-launcher/AppDrawer.tsx
- AppTransition.tsx
- AppsLauncher.tsx
- DesktopIcons.tsx
- LauncherHome.tsx
- launcher-catalog.ts
- launcher-search.ts
- launcher-state.ts
- launcher.css
- workspaces/WorkspaceDemo.tsx
- workspaces/scenarios.ts
- workspaces/workspace-demo.css
- apps/web/src/ux/useOrderedList.ts

No se ha confirmado que todos los cambios sean de Codex ni que esta lista abarque su trabajo en otras ramas. La campaña campaign/actors-fractal-consolidation pertenece a otro agente: respetar sus superficies de escritura y coordinar mediante contratos. No merge a main ni despliegue sin autorización del owner.

## 4. Referencias de contexto

docs/viva/01-VISION-CONCEPTUAL.md, 02-DISTRIBUCION-CONCEPTUAL.md, registros 03, informe 04, contraste 05, planes 06-VIVAxx, 09-ENTREGA-FINAL-CODEX.md, 10-INFORME-INTEGRACION-CODEX.md, 11-CIERRE-IMPLEMENTACION-REPRESENTACION.md. Verificar existencia y versión en las refs pertinentes. README general, campaña canónica, documentación de UI Lab y README-VIEW-SPEC son referencias prioritarias.

Las doce líneas VIVA: baseline, observability, cognitive-evidence, slow-observer, fast-agents, owner-compiler, domains, propagation, sop-factory, verticals, served-views, dogfooding.

El gate histórico de Codex fue 10/10, 1180 PASS, 0 FAIL, 25 SKIP, 5 TODO sobre candidato anterior; no certifica los cambios posteriores. La certificación operativa seguía NO_GO. Los 73 commits adicionales de la pasada posterior no han sido sometidos a pruebas por este agente.

## 5. Contratos semánticos construidos

packages/domain/src/semantic-lexicon.ts (c10de773, export 46761cec):
- Familias tenant, domain, entity, actor, capability, skill, pattern, sop, pipeline, event, card, app, metaapp, workspace, view, component, intent, interaction, ui-state, evidence.
- semanticIdentitySchema: family + key canonical slug.
- semanticReferenceSchema: semantic + tenantId + instanceId + revision.
- semanticKey: family:key.
- semanticBindingSchema: semantic + source + nativeId.
- semanticLexiconSchema: schemaVersion 1.0, revision positiva, máximo 10000 bindings, unicidad por fuente/familia/nativeId y fuente/identidad.
- resolveSemanticBinding devuelve nativeId o null.
- El vocabulario es una propuesta implementada, no una obligación de renombrar IDs nativos. Reconciliar con ontologías existentes, evitar identidades paralelas y revisar límites y cardinalidades.

packages/domain/src/representation-ontology.ts (da5df268, export 5c2e033d):
- Superficies app/metaapp/workspace/view/component, revision, mode static/adaptive/served, viewKind opcional.
- Relaciones contains, represents, supports-intent, offers-interaction.
- Contención acíclica, referencias declaradas, tipos de extremos validados.
- represents puede apuntar a domain/entity/capability/skill/sop/card/evidence/ui-state.
- discoverRepresentations es descubrimiento declarativo, sin autoridad.
- No existe todavía inventario completo de superficies reales ni relaciones verificadas con capacidades reales.

## 6. Publicación, bus y grafo

apps/server/src/engine/cognition/v2/representation-publication.ts (64dfa448):
- RepresentationPublication recibe Store, EventBus y assertApproved.
- Manifiesto validado, digest canónico, aprobación vinculada, actor/tenant del scope.
- Revisión monotónica, idempotencia, histórico representation-revisions, activo representation-ontologies/active.
- Evento ui.representation.published (types.ts 16b3a72e, schemas.ts 3e204c87): revision, lexiconRevision, manifestDigest, approvalId; envelope causal existente.
- El publicador requiere que bus y Store compartan transacción real. El puerto de aprobación no está compuesto con el sistema real. Revisar compatibilidad con TenantScopedStore, sinks, RLS, hooks afterCommit, rollback y commit desconocido.
- No hay consumidor específico de propagación materializada de esta capa. No afirmar que existe.

CognitiveGraphQuery.representations en graph.ts (10c78919, 0882b8fe):
- Consulta tenant-scoped del manifiesto activo, valida digest y evento durable en system-events, revisión, aprobación referenciada y revocación.
- Revalida antes de devolver hasta 50 superficies y truncated.
- La capa es declarativa; no es una nueva memoria cognitiva ni un segundo motor de grafos.
- Retención del evento, revocación, límites, orden, paginación y permisos de descubrimiento requieren contraste con contratos existentes.
- No confundir relaciones declarativas con aristas cognitivas materializadas. No introducir JSX/DOM como tarjetas cognitivas.

representation-selection.ts (916cf656, 13d3de12):
- Solicitud target, preferred opcional, modes ordenados.
- Descubrimiento, filtro, orden determinista, canRepresent, revalidación.
- Devuelve surface, provenance, decisionDigest, authority none.
- Procedencia: tenantId, actorId, publicationEventId, manifestDigest, lexiconRevision, ontologyRevision, target, surface, surfaceRevision, mode, selectionRule, requestDigest, truncated.
- canRepresent es puerto pendiente de política real; no hay persistencia de decisión ni integración Slow/Observer/renderizador.
- Truncamiento previo a selección puede omitir candidatos; no interpretar ausencia parcial como ausencia global.
- Digest no equivale a autorización. Selección no equivale a renderizado ni ejecución.

## 7. Inventario que interesa al owner

Para cada superficie real interesa poder conocer, cuando exista evidencia: ID nativo estable, identidad semántica, fuente y ruta de código, app/metaapp/workspace padre, composición, componente reutilizado, modo de representación, revisión, viewKind, escenarios demo, capacidades representadas, entidades conceptuales, intenciones, interacciones declaradas, permisos requeridos, contratos ViewSpec/ViewEnvelope, estado demo/live, procedencia y límites. No inventar relaciones para completar una tabla. Distinguir declarada, inferida, verificada y pendiente.

Interesa especialmente detectar aliases, duplicaciones reales frente a reutilización legítima, rutas inaccesibles, catálogos divergentes, diferencias entre demo y app principal, componentes legacy y versiones vigentes. No eliminar ni renombrar por similitud visual sin evidencia.

## 8. Contratos existentes que condicionan la integración

workspace-spec.ts: WorkspaceSpec, ViewSpec, viewKind, secciones, acciones, dataSource, provenance.
views.ts y ViewEnvelope: contrato de vista servida, freshness, permisos, procedencia. workspace-adapter.ts y useViewResolver ya tienen trabajo de VIVA sobre parseo estricto, estados forbidden/empty, guardas de sesión y separación demo/live. No crear un renderer alternativo si el actual sirve.
FullAppPreview, CompanyApp, catálogos UI Lab, launcher y app principal: comprobar composición real. Históricamente se mezclaban previews, componentes y espacios; no convertir un recuento histórico en inventario actual.
La interfaz adaptativa puede proponer una representación; el sistema valida superficie, contexto y permisos. Una vista servida es declarativa, no código React arbitrario generado por un LLM.
Los eventos de UI deben representar hechos semánticos relevantes, no cada render, gesto o animación. No transportar prompts, secretos, payloads de clientes ni telemetría de alta cardinalidad innecesaria.

## 9. Contexto del resto de VIVA

- HumanTurnJournal vincula turno humano, tenant, actor, thread/run y evento durable.
- TurnEvidenceReader agrega prompts, recibos, origen Slow, propuestas, tarjetas, pensamientos, grafo, recibos runtime y auditoría kernel según evidencia disponible.
- Slow jobs admiten origin threadId/runId/inputEventId y revalidan origen; correlación causal no sustituye identidad.
- Observer independiente: metadata por defecto, conversación semántica bajo consentimiento específico, Gemini separado, historial durable y contexto revalidado. No tiene autoridad operativa.
- Observabilidad: batch sink acotado, ciclo de vida, OTLP, contadores y timeouts; no confundir métricas agregadas con evidencia cognitiva.
- Compilador empresarial: owner existente, preflight de identidad, instalación versionada, planes de dominio, publicación de capacidades. No crear otro owner ni aprovisionar clientes reales.
- PatternCompiler, PatternDraftStore, stageApprovedPattern: borradores y SOPs inactivos, aprobación vinculada, no activación implícita.
- CapabilityRunner: revalidación antes de despacho, distinción not_dispatched frente a outcome desconocido, idempotencia y fencing.
- ACTORS desarrolla identidades, perfiles, roles y representaciones; persona visible no equivale a principal autenticado.
- Hay código pendiente de composición y verificación de tipos en estos subsistemas; este briefing no certifica que funcionen juntos.

## 10. Criterios de resultado, no instrucciones de método

El owner espera que tu trabajo existente de apps y workspaces quede integrado con la arquitectura real, que las superficies sean reconocibles por el lenguaje semántico, que no se dupliquen sistemas, que se conserve el diseño y que las decisiones puedan auditarse cuando se activen. La conexión de datos queda fuera de alcance.

Interesa evidencia de qué está integrado, qué sigue siendo demo, qué es contrato sin wiring, qué tests se ejecutaron y qué falta. Los criterios relevantes son compatibilidad de contratos, identidad estable, aislamiento, no escalada de autoridad, trazabilidad, revisión/revocación, preservación visual, navegación, build/typecheck y ausencia de regresiones. Tu criterio determina cómo obtener esa evidencia.

Si encuentras una solución mejor que la propuesta VIVA, contrástala con el código y explica la decisión. No tienes que conservar una abstracción redundante por haber sido creada por otro agente. Conserva los invariantes y el trabajo aprobado del owner, no necesariamente cada implementación provisional.

No hay mandato de seguir los seis macroturnos sugeridos en el chat. No se exige un formato de reporte ni una secuencia de commits. Continúa con tu método.
