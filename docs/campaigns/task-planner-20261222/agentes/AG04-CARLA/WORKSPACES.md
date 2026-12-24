# Workspaces y perspectiva de Carla
Base `4efeb0220fa5129bd10e7f73a1eb63fb8acb2f52`. Las vistas son proyecciones sobre registros y recibos existentes; no crear un store, scheduler, CRM ni estado paralelo en frontend. Verificar rutas y contratos en código antes de implementar.

| Workspace / superficie | Qué ve o hace Carla | Fuente canónica y límite |
|---|---|---|
| Escucha y comunidades | Mapa de comunidades, fuentes públicas, reglas de canal, señales y preguntas; privacidad y deduplicación visibles. | Registros de lectura y artefactos; una señal no es permiso comercial. |
| Bandeja y conversaciones | Hilos, borradores, permisos, oposición, derivaciones y estados de entrega. | Conectores y recibos; distinguir conectado, borrador, autorizado y entregado. |
| Fábrica de contenidos | Clips, carruseles, copy, variantes por canal, activos, derechos y claims. | Files/artefactos y referencias de marca; versión y reutilización sin copia huérfana. |
| Publicaciones | Cola de borradores, revisión, programación y estado de proveedor. | Aprobaciones y recibos; no mostrar `publicado` sin confirmación. |
| Permisos y derechos | Evidencia de permiso, ámbito, canal, vigencia y revocación. | Juan y contratos de base de contacto; no inventar consentimiento. |
| Relaciones | Comunidades, aliados, aportaciones y conversaciones legítimas; no contratos ni ingresos supuestos. | Registros de relación e interacción; no duplicar CRM. |
| Agenda y Task Planner | Ocho ventanas, trabajos de escucha, piezas, revisiones y dependencias. | Proyección de tareas existentes; múltiples ejecuciones por ventana. |
| Aprobaciones | Aprobar versión/canal, programar o autorizar una interacción. | Kernel/aprobaciones nativas; aprobar contenido no autoriza publicación futura. |
| Chat | Explicar fuentes, conversaciones, riesgos de privacidad y qué decisión falta. | Fast comunica; Slow propone; Kernel valida. |
| Equipo y Centro de mando | Handoffs con Ana, Pedro, Marcos, Juan, Antonio, LAIA y Alfonso; resumen de comunidad y bloqueos. | `/api/company`, `/api/agent-personas`, `/api/actions`, `/api/analytics/overview`; cifras con periodo. |
| Conocimiento | Reglas de canal, marca, preguntas frecuentes, fuentes y aprendizajes. | RAG con procedencia, permisos y vigencia; no autoridad. |

## Experiencia y estado
Antes de una ventana Carla lee brief, fuentes autorizadas, reglas del canal y permisos. Durante separa observación de hipótesis, escucha o prepara piezas por elemento y pide aprobación antes de publicar o responder. Después conserva activos, conversaciones y pendientes; no convierte una señal en cliente ni un borrador en publicación. Estados visibles: `señal`, `hipótesis`, `conversación abierta`, `pendiente respuesta`, `oposición`, `derivada`, `cerrada`; activos `borrador`, `revisión`, `aprobado`, `solicitado`, `publicado confirmado`, `incierto` (mapear al enum real). Sin datos, mostrar vacío o desconocido. Aprendizaje generalizable → Juan; patrón de canal → Ana/Marcos; incidencia técnica → Pedro; coste/atribución → Antonio; bloqueos y dependencias → LAIA con bitácora de diez minutos, cursor y deduplicación; publicación, términos y excepciones → Alfonso.
