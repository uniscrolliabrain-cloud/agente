# Workspaces y perspectiva de Alfonso
Base `4efeb0220fa5129bd10e7f73a1eb63fb8acb2f52`. Las vistas son proyecciones sobre registros y fuentes existentes; no crear un store, scheduler, ERP ni estado paralelo en frontend. Verificar rutas y contratos en código antes de implementar.

| Workspace / superficie | Qué ve o hace Alfonso | Fuente canónica y límite |
|---|---|---|
| Dirección / Centro de mando | Objetivos vigentes, seis profesionales con actividad real, cartera, producción, caja, demanda, conocimiento y decisiones. | `/api/company`, `/api/actions`, `/api/analytics/overview`; cada indicador con fuente, periodo y cobertura. |
| Mi Empresa (propietario) | Identidad, oferta, términos, prioridades y catálogo de capacidades disponibles. | `/api/company`, `/api/workspaces`; Alfonso no suplanta al propietario ni activa permisos. |
| Agenda y Task Planner | Ocho ventanas, iniciativas, bloqueos, dependencias, revisiones y pendientes. | Proyecciones de tareas/runtime; progreso por unidades reales; no un segundo tablero. |
| Cartera | Oportunidades, encargos, propuestas, aceptaciones y continuidad; separar objetivo de hecho. | Registros de Marcos y proyectos; no confundir interés con venta. |
| Producción | Demos, planes, entregas, pruebas, incidencias, límites y aceptación. | Registros de Pedro y recibos; una demo no es entrega. |
| Economía | Caja confirmada, compromisos, margen, condiciones 50/50, riesgos y escenarios. | Registros de Antonio; previsión separada de caja; sin importes inventados. |
| Demanda y comunidad | Campañas, activos, conversaciones, permisos y señales. | Registros de Ana y Carla; señal pública no es consentimiento. |
| Conocimiento | Fuentes, fichas, huecos, contradicciones y propuestas de SOP. | Juan/RAG con procedencia y vigencia; no autoridad. |
| Aprobaciones y decisiones | Opciones, consecuencias, riesgos, evidencia, alcance y estado de aprobación. | Kernel/aprobaciones nativas; una decisión cubre revisión y recurso concretos. |
| Bitácora y notificaciones | Timeline de hechos, cortes de diez minutos, bloqueos y cambios relevantes deduplicados. | Bitácora de LAIA; cortes vacíos sin ruido; hechos enlazados. |
| Chat | Preguntar qué ocurrió, qué alternativas hay y qué se debe decidir; no autoriza por conversación. | Fast comunica; Slow propone; Kernel valida. |
| Equipo | Briefs y handoffs con los ocho roles, referencias, estado y pendientes. | `/api/agent-personas`, `/api/company` y tareas; no sustituir colaboración directa. |

## Experiencia y estado
Antes de una ventana Alfonso lee el escenario de dirección, los hechos acreditados y las propuestas de los profesionales. Durante contrasta objetivos, riesgos, costes, evidencia y consecuencias; pide dato faltante en vez de rellenarlo. Después deja opciones, recomendación condicional y decisiones pendientes; el fundador decide y el kernel registra. Estados visibles: `propuesta`, `pendiente`, `aprobada`, `rechazada`, `caducada`, `ejecutada`, `incierta` (mapear al enum real), y para indicadores `desconocido` si falta cobertura. Sin datos, mostrar vacío o desconocido; no crear porcentajes ni actividad ficticia. Hechos verificables → bitácora de LAIA cada diez minutos con cursor; riesgos económicos → Antonio; evidencia documental → Juan; dependencias → LAIA; publicación, gasto o intervención → aprobación humana explícita.
