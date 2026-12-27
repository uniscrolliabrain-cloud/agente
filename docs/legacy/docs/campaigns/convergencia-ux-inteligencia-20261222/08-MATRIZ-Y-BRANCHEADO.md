# Propuesta de convergencia: no duplicar interfaces ni trabajo
Esta es una síntesis nueva del chat, no mandato de implementación ni contrato vigente. Antes de programar reconciliar contra código actual y planes de Claude [09](09-RELACION-CON-CLAUDE.md). No crear una cuarta arquitectura.
## Correspondencia inicial (no matriz certificada)
| Unidad UX | Desempeño de sprints |
|---|---|
| P01 presentador | lenguaje, informes y hechos explicables para todos |
| P02 calculadora | finanzas, ventas, marketing, dirección |
| P03 Kanban | TaskPlanner de todos |
| P04 agenda | ocho ventanas, relaciones, jornada |
| P05 decisiones/recibos | autoridad y evidencia |
| P06 explorador | File Manager, expedientes |
| P07 editor | informes, ofertas, documentos, contenido |
| P08 búsqueda/navegación | recuperar objetos y contexto |
| P09 conversación | continuidad y colaboración |
| P10 comunicaciones | Marcos/Carla y resto |
| P11 biblioteca | Juan, conocimiento común |
| P12 expediente | cartera, clientes, equipo |
| P13 aprendizaje | formación y aprendizaje de trabajo real |
| P14 procedimientos | catálogo SOP y disponibilidad |
| P15 desarrollo | Pedro / Code cuando esté operativo |
| P16 diagnóstico | observabilidad/LAIA |
| P17 composición | actualización transversal |
## Matriz de trazabilidad candidata
sprintId original, jornada, profesional, objetivo/criterio, workspaceId, miniappId Pxx, capabilityUX_ID original (no asignar sin leer MT01–15), acción/lectura/versión, SOP/capabilityRef, steps tipados (L/D/C/S/K/A/P, E/A/N), schemas, sourceRefs, productor, consumidor, handoff, permisos/autoridad, idempotencia, checkpoint, resultado/receiptRef/revisión, proyección, memoria/aprendizaje, prueba y estado (diseñado/implementado/conectado/probado/operativo), GAP/owner. Ejemplo M-01-3 → Marcos/cualificación → Cartera/P03 (consumo propuesto) → UX ID por comprobar → investigar-leads → ficha tipada → OpportunityHypothesis Zod candidato → validación → ranking → handoff Pedro → autoridad nativa y evidence refs → TaskPlanner/LAIA. No inventar el ID UX exacto, estado de proveedor ni dato empresarial.
## Ocho líneas transversales propuestas en la conversación
1. Base semántica: registro/interfaces/acciones/contexto.
2. Trabajo y planificación: agenda, task planner, Kanban y dependencias.
3. Contexto y cognición: Global Workspace, JEV, memoria y RAG.
4. Colaboración: encargos, entregas, handoffs y comunicación.
5. Información empresarial: documentos, conocimiento, cartera y expedientes.
6. Inteligencia operacional: SOPs, skills, pasos LLM y pipelines.
7. Representación: Presenter, bloques vivos, chat y navegación.
8. Observabilidad y autoridad: evidencia, aprobaciones, bitácora y certificación.
No son las ocho ramas MT16/MT58; no abrirlas como mandato. En empresa viva Claude propone verticales extremo a extremo y dependencias, por lo que las líneas son familias de propiedad, no silos ni orden de despliegue. Ocho perspectivas profesionales consumen una sola agenda, task planner, runtime y persistencia. No 784 pantallas ni siete aplicaciones.
## Disciplina de brancheado
Base fijada desde main real; inventario/contraste antes de diseño; propietario único por archivo/contrato; evitar sincronización continua y dependencias circulares; reutilizar módulos reales; contract-first (Zod/TS/Pydantic), ramas paralelas contra puertos congelados, WIRING.md y cableado.patch de montaje separados; integrador único, preserve concurrent work, no sobrescritura, fast-forward only, no force. Lecturas y operaciones comunes, lenguaje empresarial, catálogos y fichas semánticas no duplican autoridad. WeLabs para estética/variantes. No mezclar experimentación, backend nuevo y despliegue sin revisión.
## Puertas de aceptación
1. Censo 198 IDs (sin duplicados) y 784 sprints (sin regenerarlos), clasificación E/A/N, distinguir historia de hechos. Confrontar productores/consumidores actuales y evitar duplicar 34 módulos genéricos.
2. Conexión vertical mínima: fuente canónica/identidad/revisión → vista → acción tipada (clic, chat o agente) → Kernel/Runtime → resultado/recibo → evento durable → proyecciones y memoria; validaciones y permisos.
3. Cálculos deterministas; LLM solo interpretación/propuesta con esquema y evidencia, unknowns. Un hecho no nace de un texto. No reintento incierto ciego. CAS, lease, fence, idempotencia, revocación, caída/reinicio, conflicto, cambios de actor/ámbito.
4. Mismos datos en móvil/claro/oscuro, chat, agenda, tareas, cartera, documentos; vacío/desconocido/parcial/error diferenciados. Contexto pequeño; relevancia y latencia medidas. Pruebas tipo/gates/focal/E2E OPPO PostgreSQL real autorizado; mocks no acreditan proveedor. No merge ni despliegue sin aprobación.
5. Validar día 1 antes de multiplicar. Handoffs directos, trabajo independiente y aprendizaje de resultados reales. Criterios de cada sprint, recibo, siguiente paso; no métricas ficticias ni avances por historia.
