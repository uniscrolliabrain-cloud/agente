# Workspaces y perspectiva de LAIA
Base `4efeb0220fa5129bd10e7f73a1eb63fb8acb2f52`. Las vistas son proyecciones sobre tareas, eventos, recibos, aprobaciones y registros existentes; no crear un store, scheduler ni estado empresarial paralelo. Verificar rutas y contratos en código antes de implementar.

| Workspace / superficie | Qué ve o hace LAIA | Fuente canónica y límite |
|---|---|---|
| Dirección / Centro de mando | Objetivos vigentes, seis profesionales con actividad real, cartera, producción, caja, demanda, conocimiento y decisiones. | `/api/company`, `/api/actions`, `/api/analytics/overview`; cada indicador enlaza fuente y cobertura. |
| Agenda y Task Planner | Ocho ventanas, iniciativas, dependencias, bloqueos, trabajo independiente y estados operativos. | Proyecciones de tareas/runtime; no un segundo task store ni DAG inventado. |
| Bitácora empresarial | Timeline viva, resumen de novedades, actividad por profesional, avances, bloqueos y decisiones pendientes. | Cortes versionados con cursor, hechos y cobertura; hora del último corte visible; cortes vacíos sin spam. |
| Equipo | Personas, handoffs directos, referencias y estado de respuesta; LAIA no es peaje obligatorio. | `/api/agent-personas`, `/api/company` y tareas; no copiar estados ni inventar consentimiento. |
| Aprobaciones | Decisiones humanas pendientes, alcance, riesgos y consecuencias; estado de aprobación. | Kernel/aprobaciones nativas; propuesta no autoriza ni caduca por sí sola. |
| Cartera y producción | Oportunidades, encargos, demos, entregas, aceptación y bloqueos técnicos. | Registros de Marcos/Pedro; no confundir actividad con venta ni demo con entrega. |
| Economía | Caja confirmada, compromisos, presupuestos y riesgos; previsión separada. | Registros de Antonio; una proyección no sustituye cierre económico. |
| Conocimiento | Fichas, fuentes, huecos, contradicciones y propuestas de aprendizaje. | Juan/RAG con procedencia y permisos; no autoridad. |
| Chat | Explicar situación, alternativas, dependencias y qué decisión humana falta. | Fast comunica; Slow propone; Kernel valida; chat no es autoridad ni canal único. |
| Notificaciones | Cambios relevantes deduplicados por evento y destinatario; enlaces al hecho. | Contratos de notificación existentes; sin autoridad, canales configurados; no alertar cortes vacíos. |

## Experiencia y estado
Antes de una ventana LAIA lee objetivo, hechos, recibos y dependencias; no usa el reloj como barrera. Durante relaciona, contrasta y propone handoffs o prioridades sin duplicar tareas ni bloquear trabajo independiente. Después deja un corte con hechos, huecos y decisiones pendientes. Estados visibles: `propuesta`, `pendiente`, `aprobada`, `rechazada`, `caducada`, `ejecutada`, `incierta` para decisiones (mapear al enum real); para actividades, estado operativo de tareas. Sin datos, mostrar desconocido o cobertura parcial. Hechos verificables → bitácora cada diez minutos con cursor y deduplicación; bloqueos y dependencias → responsables; caja → Antonio; documentos → Juan; decisiones humanas → Alfonso sin simular su voluntad. Aprendizajes generalizables → Juan; patrones comerciales → Marcos/Ana.
