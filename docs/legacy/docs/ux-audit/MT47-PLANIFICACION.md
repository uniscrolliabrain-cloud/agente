# MT47 — Planificación empresarial
Base aa1e398e05b6692b6e7fb831bc22a67286044891.
Inspeccionados projects-routes.ts, portfolio-routes.ts, code-campaign-store.ts, business-schema.ts, company-schema-store.ts, product/work y LivePortfolio.
## Hallazgos
- Project tiene cuatro estados de ciclo de vida (active/paused/completed/archived). No equivalen a AgentTask ni a etapas genéricas de planificación.
- PATCH /api/projects/:id y PUT blocks aceptan expectedUpdatedAt opcional, comprueban antes de db.put, no CAS atómico en handler; comentarios WITH_WRITE no prueban autorización o atomicidad. No conectar arrastre a esas rutas. Revisar todos los escritores del registro para evitar sobrescritura, no solo el nuevo.
- CodeCampaignStore implementa transición con versión, compareAndSwap e idempotencia para campañas de desarrollo; su esquema exige repositorio, rama y baseline. No reutilizar esos registros para trabajo empresarial general.
- BusinessSchemaV2 permite declarar estados y relaciones; no demuestra instalación efectiva ni puerto autorizado de edición de instancias. No crear un almacén paralelo.
## Entrega
Tablero de ciclo de vida de proyectos de solo lectura sobre la cartera real, filtros y paginación existentes; archivo y tests. No simula trabajo ejecutado, drag, cambios de estado o progreso. No activa Estudio. Mantener el Kanban de runtime independiente. Se ha elegido mostrar ciclo de vida de proyectos en lugar de mapear active a running, pues esa equivalencia no es cierta.
## Cierre backend requerido
Responsable de infraestructura debe determinar entidad canónica de planificación general y su esquema declarado, y utilizar el almacenamiento existente. Autorizar creación, lectura y transición con scope, PDP/FieldFilter, estados y transiciones publicados; revisión obligatoria y CAS atómico, idempotencia y recibo durable según kernel. Rechazar un cambio que se pretenda sobre AgentTask. No atribuir éxito empresarial a etapa final. Entregar allowedMoves según permiso y estado, no inferidos por la UI. Reusar WorkBoard y createMoveController cuando el contrato esté certificado; reconciliar resultado incierto por consulta autorizada, nunca reintento automático. Tests concurrencia, tenant/actor, permisos revocados, revisión obsoleta, replay, error ambiguo y ausencia de efectos runtime. No merge sin pruebas.
