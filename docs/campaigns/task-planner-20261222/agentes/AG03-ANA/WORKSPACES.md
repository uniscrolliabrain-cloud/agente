# Workspaces y perspectiva de Ana
Base `4efeb0220fa5129bd10e7f73a1eb63fb8acb2f52`. Las vistas son proyecciones sobre registros canónicos; no crear otro store, scheduler, CRM ni estado paralelo en frontend. Verificar rutas y contratos en código antes de implementar.

| Workspace / superficie | Qué ve o hace Ana | Fuente canónica y límite |
|---|---|---|
| Campañas y segmentos | Hipótesis, briefs, campañas, familias creativas, versiones, presupuestos y criterios de parada. | Tareas, artefactos y aprobaciones existentes; separar propuesto/autorizado/comprometido/gastado. |
| Activos creativos | Copy, guiones, landings, previews y piezas con versión, derechos, claim y CTA. | Files/artefactos y referencias de marca; no publicar desde la vista. |
| Documentos | Briefs, auditorías, investigaciones y evidencias con versión y fuente. | `/api/documents` y Files; no copiar originales sin referencia. |
| Analítica y medición | Impresiones, clics, consultas, oportunidades, propuestas y aceptaciones con periodo y denominador. | `/api/analytics/overview` y eventos; caja solo confirmada por Antonio. |
| Agenda y Task Planner | Ocho ventanas, producción creativa, revisiones, experimentos y dependencias. | Proyección de agenda/tareas existentes; múltiples ejecuciones por ventana. |
| Aprobaciones | Revisión de pieza, canal, términos, presupuesto y gasto. | Kernel/aprobaciones nativas; aprobación de contenido no autoriza gasto. |
| Chat | Explicar demanda, hipótesis, evidencia, alternativas y qué falta para decidir. | Fast comunica; Slow propone; Kernel valida. |
| Equipo | Handoffs con Marcos, Pedro, Carla, Antonio, Juan, LAIA y Alfonso sin depender de LAIA. | `/api/company`, `/api/agent-personas` y tareas; referencia y estado explícitos. |
| Centro de mando | Resumen de campañas, embudo acreditado, piezas pendientes y riesgos. | `/api/company`, `/api/actions`; no métricas de actividad como ventas. |
| Conocimiento | Catálogo, marca, argumentos, aprendizajes y fuentes. | RAG con procedencia, permisos y vigencia; no autoridad. |
| Mi Empresa / Apps | Oferta vigente, identidad y capacidades disponibles; catálogo no es instalación. | `/api/company`, `/api/workspaces`; Alfonso decide términos y prioridades. |

## Experiencia y estado
Antes de una ventana Ana lee objetivo, oferta, marca y evidencia disponible. Durante separa observación de hipótesis, produce variantes independientes y pide revisión antes de publicar o gastar. Después conserva activos versionados, resultados y preguntas abiertas. Estados visibles: `hipótesis`, `brief`, `producción`, `revisión`, `aprobado`, `publicación solicitada`, `publicado confirmado`, `incierto`, `pausado`, `archivado` (mapear al enum real). Sin datos, mostrar vacío o desconocido, nunca métrica ficticia. Aprendizaje generalizable → Juan; patrón de canal → Carla; coste y atribución → Antonio; oportunidad → Marcos; bloqueos y dependencias → LAIA (bitácora de diez minutos con cursor y deduplicación); decisiones de alcance, canal o gasto → Alfonso.
