# M01/08 — Composición empresarial, agentes y empleados humanos
Base de diseño: c7e8ce4114fdd8fad73cb3d4db012a54024ab697. No código funcional ni certificación. Rige README de AGNTES, incluido doble plano profesional/técnico. A01–05 y A13–15 se concretan aquí; los demás macroturnos completarán semántica, conocimiento, procedimientos, hijos, wiring y UX. No congelar contratos prematuramente.

## Resultado empresarial
Una empresa compilada reúne identidad empresarial, actividad, objetivos, departamentos, empleados humanos, agentes, responsabilidades, competencias, capacidades, procedimientos, conocimiento, conexiones y superficies. El owner configura una organización real, no un roster fijo obligatorio. Una misma persona puede pertenecer a empresas distintas con funciones distintas. Un mismo arquetipo de agente puede instalarse en distintas empresas sin compartir datos privados. El catálogo de agentes es reutilizable; su composición empresarial es particular. El trabajo humano lo realizan personas; el informático el runtime común. Los agentes reciben mérito y comunican en primera persona resultados reales de su perspectiva. Usar lenguaje agéntico normalmente en producto y diseño; no convertirlo en ejecución autónoma.

## Modelo de composición (conceptual, no nuevos schemas)
- Empresa: identidad, actividad, objetivos, oferta, zona/horario, organización, recursos y configuraciones. Separar plantilla, instancia tenant y revisión publicada.
- Departamento: agrupación de responsabilidades y participantes, objetivos y relaciones con actividad empresarial. No autoridad implícita.
- Puesto: función profesional, competencias necesarias, objetivos y responsabilidades. Puede estar ocupado por humano, agente o composición mixta; no equivale a rol JWT.
- Humano: identidad laboral, membresía, puesto(s), competencias, disponibilidad, responsabilidades y tareas. Separar identidad autenticada y perfil laboral por empresa; no guardar secretos en definición.
- Agente: identidad editorial, profesión, personalidad, dominios, capacidades y SOPs asignados, conocimiento, relaciones, jornada y seis espacios. Separar arquetipo, manifest revisado, persona instalada y contexto de ejecución. No proceso, worker, memoria física o LLM independiente por agente.
- Asignación: relacionar responsabilidad, participante profesional, procedimiento/capacidad y empresa. En humanos, tarea real y resultado aportado. En agentes, atribución profesional y selección contextual del trabajo del runtime. Asociación no grant.
- Relaciones: supervisor, peer, mentor, colaborador y narrativa según contrato. La jerarquía permite representar coordinación y escalado; no exige llamadas recursivas ni permisos heredados. El owner puede hablar directamente con especialista autorizado.
- Ciclo de vida: borrador, revisión, publicación, activación, cambio de puesto/asignación, desactivación y revocación según mecanismos nativos; distinguir historial de estado actual.

## Roster de referencia, no plantilla universal
Fuente: campaign/actors-fractal-consolidation/docs/actors/MASTER-INTEGRATION-HANDOFF.md, snapshot declarado e085796d9a38413c35ee7de5b69059c0849ac94e. 24 candidatos organizados + 1 en cuarentena. Propuesta de composición:
| Manager | Especialistas candidatos | Dimensión |
|---|---|---|
| LAIA | Alex, Leo, Sofia, Ana ventas, OpenMuse (provisional) | Supervisión transversal |
| Marcos | Omar, Raul, Manu | Operaciones |
| Antonio | Victor, Juan histórico | Finanzas |
| Juan gestoría | Martin, Carmen | Gestoría |
| Ana RRHH | Elena, Marta | Personas |
| Pedro | Lorenzo, Clara, Bruno, Lola | Seguridad |
Juan Martín Robles en cuarentena. No fusionar por nombre, no inventar profesiones individuales, biografías ni IDs. Recuperar organization-candidate.json, identity-reconciliation.json y dossiers exactos antes de materializar. Los 12 legacy se preservan; no se activan por defecto. Agntia Demo es referencia conceptual; ACME empresa específica. No exigir 24 agentes por cliente.

## Decisiones sobre código existente
| Superficie contrastada | Decisión |
|---|---|
| packages/domain/src/actor.ts: humanActorSchema, agentActorSchema, agentActor | Preservar contratos de identidad/autorización. runtimeId es identificador técnico, no prueba de runtime por agente. No crear ActorRegistry. |
| packages/domain/src/agent-persona.ts: agentPersonaSchema, agentCapabilitiesSchema, agentStatsSchema | Preservar identidad estática, personalidad, relaciones y representación. Completar asociaciones profesionales mediante manifest y bindings nativos; no usar domains/all, knowsEveryone o crossTenant como permisos. Stats narrativos no son evidencia operativa. |
| packages/domain/src/actors/manifest.ts: actorManifestSchema, professionalComponentSchema, relationshipSchema, actorImportRequestSchema | Preservar seis componentes y procedencia. Completar contenido revisado. Referencias kebab-case requieren resolución de IDs nativos, no renombrar capacidades. |
| packages/domain/src/actors/compiler.ts y fractal.ts | Reutilización candidata según FRACTAL/VIVA; comprobar presencia y montaje en base vigente antes de editar. No segundo compilador. |
| apps/server/src/engine/actors/service.ts: ActorService.resolve | Preservar resolución JWT/User/membership. Perfil laboral no sustituye principal. Primer acceso y revocación última membership requieren contrastar VIVA antes de tocar; no ampliar esta campaña a rediseño auth. |
| apps/server/src/engine/agents/personas/registry.ts: register, resolveIdentity, canStartWork, remove | Preservar cache por tenant, binding exacto y activación owners/sopIds. No confundir canStartWork con PDP ni cache con autoridad durable. |
| scripts/lib/vertical-slice-bundle.ts: VerticalSliceBundle, parseVerticalSliceBundle, findSecretPaths | Preservar plantilla, operationKey opaca, personas, memberships, automatizaciones y conexiones sin secretos. Bundle observado no expresa por sí solo todo el perfil laboral ni organización; localizar estructuras empresariales nativas antes de ampliar. |
| apps/web | Conectar perfiles, equipo y seis espacios existentes; no UI Lab ni rediseño. Rutas concretas en M07. |

## Patchsets de composición (candidatos definitivos de alcance; archivos finales tras convergencia M08)
Cada unidad incluye resultado, intervención mínima, dependencia y aceptación. No ejecutar todavía.
- ORG01 Composición empresarial: preservar bundle y preflight/publicación VIVA; completar definición de actividad, objetivos y referencias a organización usando estructuras nativas. Depende de base VIVA vigente. Prueba: plan determinista, misma operación no duplica tenant; colisión de slug no reasigna empresa.
- ORG02 Perfil laboral humano: localizar UserService, TenantService y persistencia empresarial; completar profesión, responsabilidades, competencias, jornada y relaciones por membership/tenant, no en JWT global. Depende ORG01. Prueba: mismo humano en dos empresas con perfiles diferentes, revocación no conserva acceso.
- ORG03 Catálogo y reconciliación de agentes: recuperar FRACTAL/dossiers y resolver identidades por ID/procedencia, mantener cuarentena y legacy. Destino manifest.ts/compiler.ts y fuentes clientes/agntia/personas. Prueba: homónimos no fusionados, conflicto no activado, revisión reproducible.
- ORG04 Composición de departamentos y puestos: reutilizar ontología y fractal nativos; expresar organización mixta, objetivos y responsabilidades sin nuevo motor. Depende ORG02/03 y M02. Prueba: relaciones resolubles, ciclos de supervisión inválidos, narrativa no concede autoridad.
- ORG05 Instalación de agentes por empresa: integrar manifests revisados con camino VIVA de publicación/activación y personas-bootstrap/registry. Depende ORG01/03. Prueba: misma identidad en dos tenants aislados; digest/revisión incorrectos rechazados; desactivación conserva definición.
- ORG06 Competencias y asignaciones: asociar competencias humanas y capacidades/SOPs de agentes a funciones y empresa; reutilizar professionalComponent, PersonaActivation y bindings. Depende ORG04/05, M02/M04. Prueba: competencia humana sin handler válida; capacidad no disponible no se ejecuta; asociación no concede permiso.
- ORG07 Trabajo mixto: enlazar tareas humanas, resultados aportados, procedimientos del runtime y atribución profesional. Reutilizar task/SOP/approval nativos, símbolos finales en M04/M06. Prueba: espera humana, revisión, resultado y continuación; no simular trabajo humano ni duplicar efecto.
- ORG08 Contexto y selección profesional: conectar actorProfessionalContext, conversation-profile y selección autorizada Fast/Slow. Depende ORG05/06 y M03. Prueba: cambio de perspectiva sin nuevo runtime, contexto correcto y sin fuga.
- ORG09 Ciclo de vida: cambios de puesto, asignación, revisión, desactivación y revocación propagados a cache, contexto, planificación y vistas mediante VIVA. Depende ORG02/05/06. Prueba: no iniciar nuevo trabajo revocado; historial preservado; no repetir efecto en curso.
- ORG10 Manifestación de empresa y equipo: conectar apps/web a organización, perfiles, actividad y seis espacios, estados reales/editoriales/simulados. Depende ORG04/07/08/09 y M07. Prueba: misma actividad representada en varios espacios sin duplicación, estado vacío honesto.

## Ejemplo transversal de aceptación (no simulación masiva)
Owner compila una empresa con un empleado humano y Marcos/LAIA como agentes seleccionados. El humano aporta grabación y briefing. Slow propone un procedimiento audiovisual, kernel autoriza, runtime ejecuta operaciones del hijo y conserva artefacto/estado. Marcos comunica el resultado en primera persona; LAIA lo presenta en supervisión. Hoy, documentos y observabilidad muestran perspectivas del mismo resultado. Si se requiere revisión humana, el estado permanece pendiente hasta recibirla. No afirmar que este vertical está elegido comercialmente ni disponible hoy. El ejemplo prueba composición, no limita AGNTES a vídeo.

## Dependencias hacia los siguientes macroturnos
M02 resuelve entidades/relaciones y bindings; M03 contenido profesional y contexto; M04 capacidades, SOPs y trabajo mixto; M05 operaciones de hijos; M06 datos y estados; M07 proyecciones reales; M08 consolida archivos, símbolos, pruebas, ramas y orden de implementación. ORG01–10 son refinamiento de A01–05/A13–15, no diez módulos ni diez commits obligatorios. Evitar duplicar VIVA. Mantener objetivos de producto por encima de hallazgos locales.

## Evidencia y límites
Leídos en base indicada actor.ts, agent-persona.ts, manifest.ts, ActorService, PersonaRegistry completos; vertical-slice-bundle.ts primeros 6500 caracteres; README AGNTES primeros 6500 y patchsets primeros 3500; handoff FRACTAL completo visible. No se verificó HEAD VIVA actual, rutas apps/web ni totalidad de dossiers en este macroturno. No se ejecutaron pruebas ni cambios funcionales. Decisiones de alcance propuestas; no nuevos schemas ni permisos aprobados.
