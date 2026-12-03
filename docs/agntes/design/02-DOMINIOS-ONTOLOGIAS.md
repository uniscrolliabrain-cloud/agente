# M02/08 — Dominios y ontologías taxonomizadas
Rige README AGNTES y M01. Diseño de contenido semántico, no motor nuevo. Lenguaje agéntico válido; runtime ejecuta. Refinamiento A06–09, dependencias ORG04/06.

## Tres clasificaciones complementarias
1. Dominio profesional: qué actividad y conocimiento necesita la empresa y cada agente.
2. Taxonomía ontológica: qué realidad, entidades y relaciones se representan.
3. Familia técnica: qué clase de operación informática se ejecuta.
No son equivalentes ni requieren correspondencia uno a uno. Un documento financiero puede pertenecer a finanzas y operaciones, taxonomías 05/09, familia DOCUMENTS. No duplicar documento ni handler.

## Dominios de partida
FRACTAL ontology-crosswalk.json (sourceCommit be4db95e55b6a9b7e4a381b924b797256013fdcd) contiene 217 declaraciones propuestas: atención 33, comercial 8, finanzas 38, operaciones 71, personas 19, dirección 10, ingeniería 12, marketing 12, seguridad 14. 93 sin familyCandidate; 217 sin semanticIdentity. No son capacidades registradas ni autorizadas. Preservar procedencia; revisar pertinencia profesional, no asignar exclusivamente por workspace. Dirección LAIA, operaciones Marcos, finanzas Antonio, administración Juan, personas Ana, seguridad Pedro; comercial/marketing/atención/ingeniería distribuidos según especialidades revisadas. Gestoría, legal, seguros, formación, diseño, branding, vídeo y comunicación pueden requerir subdominios o dominios adicionales según empresa; no imponer nueve como límite ni equiparar 16 repos a 16 dominios.

## Las 18 taxonomías de Agntia Demo
Fuente histórica conceptual BLUEPRINT-ONTOLOGICO-OPERACIONAL.md, no referencia UX activa. Propuesta de aplicación:
| Nº | Taxonomía | Entidades y relaciones objetivo | Destino funcional |
|---|---|---|---|
|01|Identidad corporativa|empresa, marca, propósito, valores, ubicación; empresa→marca|compilación, perfil, Mi Empresa|
|02|Modelo de negocio|producto, servicio, tarifa, segmento, canal, coste, ingreso; empresa ofrece servicio|oferta, ventas, finanzas|
|03|Estructura organizativa|unidad, equipo, puesto, responsabilidad; actor pertenece a equipo|ORG04, equipo|
|04|Actores y entidades|owner, humano, agente, cliente, prospecto, proveedor, socio; actor tiene rol|ORG02/03, CRM|
|05|Relaciones y conocimiento|documento, concepto, dependencia, memoria; documento describe entidad|Drive, grafo, RAG|
|06|Comercial y marketing|campaña, lead, oportunidad, reunión, propuesta, conversión; lead origina oportunidad|CRM, ventas, marketing|
|07|Clientes y servicio|cuenta, contrato, onboarding, ticket, incidencia, satisfacción; cliente contrata servicio|atención, soporte|
|08|Proyectos y producción|proyecto, hito, tarea, entregable, recurso; proyecto contiene tarea|operaciones, proyectos|
|09|Finanzas y administración|presupuesto, factura, cobro, gasto, cuenta, conciliación; contrato origina factura|finanzas, gestoría|
|10|Personas y recursos|competencia, disponibilidad, calendario, asignación, permiso; actor asignado a tarea|RRHH, agenda|
|11|Procesos y procedimientos|proceso, SOP, trigger, step, excepción, aprobación; proceso produce resultado|Programación, runtime|
|12|Agentes IA|agente, perfil, capacidad, herramienta, supervisión; agente tiene capacidad asignada|Perfil, Inteligencia; autorización separada|
|13|Conversaciones y canales|hilo, mensaje, participante, canal, sesión, transferencia; mensaje refiere entidad|Fast, chat, mensajería|
|14|Memoria y conocimiento agéntico|hecho, fuente, memoria, relación, procedencia, confianza; memoria cita fuente|Cognition V2|
|15|Runtime y ejecución|plan, job, acción, skill, verificación, resultado, error; ejecución instancia de SOP|runtime, Hoy|
|16|Eventos y trazabilidad|evento, correlación, decisión, evidencia, snapshot; evento causado por acción|bus, observabilidad|
|17|Gobernanza y observabilidad|rol, política, consentimiento, riesgo, alerta, métrica; aprobación autoriza acción|kernel, Observabilidad|
|18|Inteligencia y escenarios|KPI, objetivo, forecast, escenario, anomalía, decisión; escenario proyecta KPI|dirección, Evolución|
No convertir cada sustantivo en tabla o evento. Resolver contrato nativo primero. Separar clasificación conceptual de autorización efectiva.

## Familias técnicas
taxonomy.ts declara 15 activas: WEB, RESEARCH, DOCUMENTS, DATA, CONTENT, CREATIVE, COMMUNICATION, SOCIAL, CRM, SALES, MARKETING, SOFTWARE, DATABASE, AUTOMATION, ANALYTICS. FUTURE_FAMILIES incluye CALENDAR, PROJECT_MANAGEMENT, CLOUD, AUTH, PAYMENTS, ECOMMERCE, SUPPORT, KNOWLEDGE_BASE, VECTOR_DB, FILESYSTEM, GIT, API_GATEWAY, NOTIFICATIONS, FORMS, SCHEDULING, COMPLIANCE. No activar todas por simetría ni rellenar las 93 ausencias con etiquetas arbitrarias. M04 determina familia real según actionType y contrato; si no existe, justificar ampliación y consumidores.

## Seis ejes de información
Identidad/pertenencia: tenant y referencias nativas; no imponer owner_id a cada fila. Semántica: sujeto/predicado/objeto cuando proceda. Tiempo: fecha efectiva, registro, vigencia, recurrencia y reloj lógico según contrato. Ciclo de vida: estados nativos y transiciones por dominio, no enum universal. Autoridad/procedencia: política, fuente, evidencia, revisión. Modalidad: editorial, mock, ensayo, real y previsión separados; no convertir ficción en hecho. No obligar a todas las consultas a producir eventos o memoria.

## Código y decisiones
- packages/domain/src/ontology.ts: ontologyBundleSchema, validateAgainstMetamodel, isCanonicalSlug. Preservar vocabulario congelado por tenant; no confundir kinds con schemas de entidades. CognitiveSpec declarado no justifica nuevo motor.
- packages/domain/src/taxonomy.ts: taxonomyFamilySchema y ALL_FAMILIES. Preservar familias; ampliar solo con necesidad operativa comprobada.
- packages/domain/src/semantic-lexicon.ts: semanticIdentitySchema, semanticReferenceSchema, semanticBindingSchema, resolveSemanticBinding, resolveNativeSemanticBinding. Preservar 20 familias semánticas, IDs opacos, revisión, resolución exacta. No segundo léxico ni renombrar IDs con puntos para satisfacer manifest kebab-case.
- scripts/lib/viva-domain-plan.ts: compileTenantDomain. Preservar compilación pura, validación de instancias, capabilityBundle, digest y authority none. Actualmente genera bindings de capacidades; completar otras familias solo donde exista consumidor concreto y publicación compatible. No crear publicador paralelo.
- ontology-instance-validation.ts, representation-ontology.ts, publicación VIVA: reutilización candidata; verificar versión vigente antes de fijar diff.
- Persistencia de entidades: localizar fuente nativa por dominio en M04/M06; grafo relaciona referencias, no reemplaza registros transaccionales.

## Ejemplos de composición
Factura: invoice.create_draft, invoice.issue, payment.register son IDs declarados en crosswalk Holded. Relacionar factura, contraparte, contrato y cobro con referencias nativas; Antonio/Juan comparten perspectiva sobre mismo hecho; importe y moneda proceden del registro económico; Hoy, facturación, tesorería y documentos consumen datos pertinentes. No afirmar handlers operativos solo por declaración.
Agenda: calendar.create tiene familyCandidate null; conservar candidato hasta contrastar acción y contrato. Ana/LAIA pueden representar agenda sin duplicar evento. Disponibilidad no equivale a permiso.
Vídeo: medios, proyecto, entregable y artefacto; Marcos comunica trabajo del runtime; hijo procesa medios, padre conserva procedimiento. No inventar ID de capacidad antes de M05.

## Patchsets SEM01–10
- SEM01 Dominios profesionales: recuperar nueve candidatos y completar mapa por actividad/empresa; ORG04/06. Aceptación: responsabilidad vinculada a dominio pertinente sin exclusividad artificial.
- SEM02 Taxonomías empresariales: materializar contenido revisado de las 18 categorías como documentación/configuración compatible con ontologyBundleSchema; no imponer 18 tablas. Aceptación: empresa selecciona vocabulario necesario sin perder relaciones.
- SEM03 Entidades y fuentes: cruzar entidades objetivo con contratos y persistencia nativos, completar solo carencias; M04/M06. Aceptación: factura/cliente/tarea referencian fuente única, sin registros duplicados.
- SEM04 Relaciones y organización: conectar relaciones empresariales y ORG04 mediante validateOntologyInstances y mecanismos de grafo pertinentes. Aceptación: extremos válidos, rechazo cross-tenant, jerarquía sin grants.
- SEM05 Estados y temporalidad: mapear ciclos nativos, fechas y modalidad de información; M06/M07. Aceptación: previsión no saldo, tarea planificada no completada, ficción no evidencia.
- SEM06 Identidad semántica: resolver manifest refs y nativeIds con semanticBindingSchema; preservar alias explícitos y revisiones. Aceptación: resolución bidireccional exacta, ambigüedad rechazada.
- SEM07 Clasificación de capacidades: reconciliar 217 declaraciones con catálogo real y 15 familias, resolver 93 pendientes según M04, no activar por clasificación. Aceptación: cada declaración tiene decisión justificada, duplicados por fuente identificados.
- SEM08 Compilación de dominio: completar compileTenantDomain y publicación existente según necesidad; ORG01/05. Aceptación: digest reproducible, vocabulario/instancias válidos, sin autoridad implícita.
- SEM09 Conocimiento profesional: enlazar dominios, conceptos y documentos con contexto de agentes; M03. Aceptación: mismo documento autorizado sirve perspectivas pertinentes sin duplicación ni fuga.
- SEM10 Proyecciones semánticas: enlazar referencias de negocio, capacidades, SOPs y superficies existentes apps/web; M06/M07. Aceptación: mismo hecho representado coherentemente en varias vistas, sin convertir lectura en ejecución.
Todos son unidades de resultado, no módulos ni commits obligatorios. Archivos finales y dependencias consolidados M08.

## Evidencia y límites
Leídos ontology.ts, taxonomy.ts, semantic-lexicon.ts, viva-domain-plan.ts y blueprint completos en 379362ba9c0a02724e4d1ae300f228e971aaec79. Crosswalk FRACTAL parseado completo para recuentos; ejemplos visibles. Ruta docs/actors/capabilities/00-README.md devolvió 404; no se usó. No se comprobó HEAD VIVA vigente ni se ejecutaron pruebas. No se modifica código. Los dominios adicionales y mapeos de destinos son propuestas, no contratos aprobados. M03 continúa conocimiento profesional inicial.
