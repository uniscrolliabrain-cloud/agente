# F01 — segunda pasada: contratos y consumidores
Base 68394f2b433d7ad0386cce781186f69efc75fdc8. 19 fuentes acumuladas; inventario parcial, no certificación. 
## Correspondencias verificadas
- AgentTask: nueve estados, tabla explícita de transiciones; assignedTo distinto de assignedBy, tenantId obligatorio, goalId, parentTaskId, actionId, threadId, artifactIds, evidence, outcome. No sumar padre e hijo como dos objetivos. Goal legacy distinto del contrato Business OS.
- ActionProposal: awaiting_review, scheduled, executing, succeeded, failed, outcome_unknown, denied, cancelled, expired. Aprobación no equivale a ejecución. Hash, expiresAt, executeAt, capabilityId, effectReceipt. Ausencia de binding deniega según comentario del contrato; no se verificó runner.
- CalendarEvent: dos modelos, dominio general timeZone y workspace timezone. eventDraftSchema exige offset para eventos horarios, fechas simples para allDay, zona válida y fin posterior al inicio. Defaults divergentes America/Los_Angeles y Europe/Madrid. F03 fijará zona explícita.
- SystemEvent: tenantId, owner, emittedAt, source, correlationId, causationId, actorId/actorKind, causalKind, seq opcional. seq orden de commit, no hora efectiva. personaId es presentación, no principal. Registry rechaza versión desconocida. Tipos declarados no prueban emisión; sop.step.completed aparece dos veces en lista.
- AgentMemory: categorías empresa/cliente/proceso/preferencia/rrhh/producto/otro y cuatro rol-*. AgentRole usa identidad/dominio/preferencias/historial. No confundir con seis clases editoriales FRACTAL. expiresAt opcional; no asumir que recall filtra caducidad. RecallResult separa hechos versionados, recuerdos privados, memorias y RAG. Fragmento inspeccionado: filtro de rol opcional; no certificar aislamiento completo. 
- TeamMember: load solo demo; active se proyecta disponible/pausa, no presencia; firstTask toma primera coincidencia reciente sin filtrar estado; join por nombre lower-case puede colisionar. activity real vacío. CompanyOverview agrega tareas globales, no jornada individual. AgentRole web expone objetivo, SOPs y memorias, no prueba permisos.
## Ejemplo causal documental (no evento emitido)
Escenario agntia-demo, tarea demo-t-001, propuesta demo-a-001, persona LAIA como representación, principal ficticio separado. 08:00 queued; 08:05 running; 08:20 waiting_approval; 09:00 decisión simulada; 09:01 queued; 09:02 running; 09:10 succeeded con evidencia ficticia. Las transiciones de tarea están permitidas por tabla. La decisión no prueba efecto; el resultado requiere evidencia separada. Proyección Hoy muestra una tarea completada; Programación muestra propuesta y decisión; Evolución puede contar resultado una sola vez; Inteligencia referencia evidencia autorizada. No inventar payload de SystemEvent.
## Gates
G1 parcial: 19 fuentes, hash knowledge recuperado; faltan payload schemas, consumidores de aprobación y trazas, fixtures de equipo y fuentes de identidad vigentes.
G2 parcial: contratos principales localizados, no cobertura exhaustiva.
G3 parcial: distinciones de identidad y estados documentadas.
G4 parcial: reglas y divergencias de calendario identificadas, reloj pendiente.
G5 parcial: ejemplo revisado contra tabla de transiciones, no pruebas ejecutadas.
G6 diff/CAS de dos archivos documentales.
No modificaciones de código, no datos reales, no merge.
