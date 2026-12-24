# Workspaces y perspectiva de Juan
Base `4efeb0220fa5129bd10e7f73a1eb63fb8acb2f52`. Las vistas son proyecciones sobre Files, store, RAG y registros existentes; no crear un gestor documental, store o scheduler paralelo. Verificar rutas y contratos en código antes de implementar.

| Workspace / superficie | Qué ve o hace Juan | Fuente canónica y límite |
|---|---|---|
| File Manager / Documentos | Originales, derivados, versiones, revisión, permisos, capturas y restauración. | `files.ts` y `/api/documents`; hash y procedencia visibles; no binarios en fichas. |
| Conocimiento / RAG | Fichas pequeñas, fuentes, vigencia, tipo epistemológico, contradicciones y revocación. | RAG/store con permisos; descripción, no autoridad; no presentar historia como hecho. |
| Captura | Grabar audio/vídeo o importar archivo, elegir destino y ver estado de subida/procesado. | Files/Computer/OPPO; captura local si falla red; no afirmar subida sin confirmación. |
| Expedientes | Cliente, oportunidad, encargo, propuesta, permisos, documentos, pruebas y pendientes. | PG/Files y referencias de tareas; no sustituir aceptación ni cobro. |
| Obligaciones | Requisitos, fuente oficial, fechas y revisión profesional pendiente. | Documentos y agenda; no inventar impuestos ni plazos. |
| Procedimientos | SOP narrativo, plantillas, referencias técnicas y propuestas de aprendizaje. | Fuentes versionadas; no activar SOP ni capacidad. |
| Agenda y Task Planner | Ocho ventanas, inventario, procesado, expedientes y prioridades con dependencias. | Proyección de tareas/runtime; múltiples ejecuciones por ventana. |
| Aprobaciones | Publicación de fuente, acceso, revocación, restauración o activación de SOP. | Kernel/aprobaciones nativas; propuesta no autoriza. |
| Chat | Explicar qué fuente existe, versión, vigencia, hueco o contradicción y qué falta. | Fast comunica; Slow propone; Kernel valida. |
| Equipo y Centro de mando | Handoffs con todos los profesionales, resumen de patrimonio y bloqueos. | `/api/company`, `/api/agent-personas`, `/api/actions`; referencia y estado explícitos. |
| Mi Empresa / Apps | Identidad, permisos y catálogo de capacidades; no confundir catálogo con instalación. | `/api/company`, `/api/workspaces`; Alfonso decide acceso y publicación. |

## Experiencia y estado
Antes de una ventana Juan lee objetivo, permisos y fuentes disponibles. Durante preserva originales, registra revisión y procesa por elementos; no completa huecos con texto generado como si fuera fuente. Después deja fichas, expediente y pendientes enlazados. Estados visibles: `recibido`, `procesando`, `extraído`, `revisión`, `aprobado`, `indexado`, `fallido`, `obsoleto`, `revocado`; expediente `incompleto`, `listo`, `pendiente decisión`, `cerrado` (mapear al enum real). Sin datos, mostrar vacío o cobertura parcial. Aprendizajes generalizables → propuesta revisada por Juan y decisión de Alfonso; dependencias y decisiones → LAIA (bitácora cada diez minutos con hechos, cursor y deduplicación); documentos económicos → Antonio; activos y permisos → Ana/Carla/Marcos/Pedro.
