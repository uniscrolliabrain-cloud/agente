# 03 — Hallazgos concretos de código y convergencia de campañas
Lectura estática al 2026-12-02. No modifica código ni define una campaña nueva. Prioridades propuestas para convergencia; no certificación de runtime desplegado.

## H01 — Correo local presentado como envío
Fuente: DOGFOODING packages/workspaces/01-gmail/src/application/commands.ts, blob 06b4c416. sendMessage valida payload, genera IDs locales, usa ctx.owner como from, establece sentAt, inserta ws-gmail-messages y emite email.sent. No invoca GoogleClient ni un ejecutor externo en ese handler. En contract.ts (d6c18b3) email.send figura como capacidad y email.sent como evento publicado. En paralelo packages/integrations/src/google.ts contiene cliente real y tool-executors.ts prepara propuestas mediante service.actions.propose.
Riesgo: conectar proveedor al workspace sin separar proyección local y efecto puede producir falso positivo, duplicados o envío sin aprobación.
Convergencia: distinguir borrador, propuesta, despacho, aceptación, confirmación y reconciliación; mapear email.send y send_email existentes sin crear alias con permisos divergentes; registrar ID externo; actualizar mensaje/hilo solo por evidencia; emitir email.sent solo con semántica confirmada. Test: envío denegado no genera sentAt; timeout genera unknown; replay no reenvía; webhook confirmatorio actualiza una sola entidad.

## H02 — CRM con semántica genérica
Fuente: packages/workspaces/03-hubspot/src/application/commands.ts (f67c9de), queries.ts (0829f11). Los ocho comandos examinados validan payload genérico opcional, persisten por clase ws-hubspot-crm.*, y emiten lead.created incluso para mover etapa, registrar actividad o listar segmentos. QUERIES solo expone hubspot.empty. El manifest declara eventos específicos opportunity.created, opportunity.stage.changed y sales.activity.logged.
Riesgo: consumidores y analítica contarían un lead por operaciones no equivalentes; lectura que genera escritura y evento.
Convergencia: tipar contratos por acción; normalizar empresa/contacto/oportunidad; separar query; emitir evento correspondiente al cambio real y deduplicar por cuenta/objeto/revisión; reconciliar contrato y handlers; evitar afirmar que el módulo tiene conexión HubSpot por status implemented.
Test: mover etapa no crea lead; listar segmentos no escribe; dos CRM pueden representar la misma oportunidad mediante mapping explícito; conflicto de edición se hace visible.

## H03 — Pago pending y evento succeeded
Fuente: packages/workspaces/21-stripe/src/application/commands.ts (7b395fe), recordPayment persiste status pending y emite payment.succeeded; issueRefund persiste pending y emite refund.issued. No hay llamada al proveedor dentro de esos handlers. packages/integrations/src/stubs/stripe.ts (c7a4d66) sí posee StripeClient con fetch.
Riesgo: ingresos, KPI, factura, conciliación y mensaje de Antonio basados en una intención local.
Convergencia: separar registro/intención de pago confirmado, pending/accepted/unknown y liquidado/reembolsado; confirmar vía evidencia de proveedor y reconciliar webhook autenticado; mantener moneda y comisiones sin contar doble. No efectuar cobros de prueba reales sin aprobación.
Test: pago pending no suma ingresos confirmados; duplicado de webhook no suma dos veces; refund pending no se presenta como reembolso efectuado.

## H04 — Bridge y dispatcher
Fuente: engine/workspaces/bridge.ts (03a628f), dispatcher.ts (9efe6d0), routes/workspaces.ts (c185d3c), domain/capability.ts (cc0069a). El bridge genera contratos con inputs/outputs/permisos vacíos, write genérico y risk/aprobación declarados; dispatcher llama handler.handle; rutas requieren tenant. No es evidencia de autorización de cada efecto.
Convergencia: inventariar todas las entradas (chat, UI, SOP, tareas, webhooks y CODE); verificar PDP y vínculo de aprobación en cada una; mantener queries sin efectos; no reemplazar runtime por dispatcher; pruebas de equivalencia de autoridad entre entradas.

## H05 — Mi Empresa y CODE son superficies diferentes en distintos estados
Fuente: apps/web/src/workspaces/company-v2/CompanyApp.tsx (648acb3), usa COMPANY_DATA y SEED_CHATS, localStorage de versión y sendMessage con temporizador. apps/web/src/api/company.ts (542f756) sí contiene GET /api/company y POST /api/company/members; no se ha demostrado que CompanyApp consuma dichos endpoints para todos sus bloques. code-v1/CodeApp.tsx (fabee63c) usa estado local para repo/entorno, lo que no prueba provisión real. No confundir estas superficies con el backend de ramas avanzadas.
Convergencia: alimentar bloques de Mi Empresa con plan/bundle/estado de conexiones, y CODE con inventario/operaciones/recibos reales; mantener UX y sustituir fuentes de datos de manera explícita, no duplicar bases empresariales.

## H06 — Compilación empresarial ya tiene una primitiva reutilizable
Fuente: viva/06-owner-compiler scripts/lib/vertical-slice-bundle.ts (96b194d). Bundle contiene perfil, personas, membresías, asignaciones, automatizaciones y referencias de conexión; excluye secretos y planifica sin efectos. Extender el plan para expresar requisitos de capacidades y conexiones faltantes. Aprovisionar solo después de autorización; compilar no es contratar, conectar ni ejecutar.
Integraciones meta: GitHub, Vercel, Google Admin, Supabase pueden dar recursos a un plan. Integraciones tenant: OAuth delegado y prueba de alcance. Replicar patrón a otra empresa no replica credenciales ni datos.
Test: mismo slug con distinta plantilla no reasigna empresa; plan determinista no escribe; conexión requerida no autorizada bloquea operación.

## H07 — CODE aporta patrón de evidencia que conviene reutilizar
Fuente: campaign/code-implementation engine/execution/code-onboarding-capability.ts (ce59f42), code-onboarding-executor.ts (1c22dc1). code.repository.onboard declara permisos, riesgo alto, aprobación, at-most-once y revisión inmutable. Executor valida task/key, planDigest, tenant, repositorio/revisión, revisión humana; reclama etapa, vuelve a comprobar guard, verifica evidencia de instalación y build/test, registra recibos, exige reconciliación en estados no confirmados. En esa versión el executor bloquea planes con inspección incompleta o unidades python.
Propagación futura: GitHub/GitLab aportan inventario y revisión; proveedores de sandbox/CI/deploy son adaptadores diferentes; Sentry aporta incidencias correlacionadas; coste y resultado alimentan las vistas. No afirmar que toda instalación está soportada ni que el patrón está integrado en DOGFOODING.
Test: SHA distinto, digest distinto, lock distinto, falta aprobación y resultado ambiguo bloquean; recibo confirmado no repite etapa.

## H08 — Publicación, SOP y cognición no son autoridad
Fuente: integration/viva-codex domain-publication.ts (22bc764), business-receipts.ts (6c95e17), projector.ts (20b2b68); actors-fractal pattern-compiler.ts (8c65a6c). La publicación valida integridad y deriva catálogo; compiler genera SOP inactivo authority:none; receipts distinguen aceptación y confirmación; projector prohíbe propuestas verified_fact. Aprovechar los cuatro contratos en vez de abrir un catálogo directo de tools al LLM.
Test: esquema manipulado, digest desactualizado, evidencia cross-tenant y fuente revocada son rechazados; la UI no convierte authority:none en permiso.

## H09 — Vistas y frescura
Fuente: workspace-adapter.ts (7b03450). Construye vistas a partir de items, limita filas, categoriza estados por patrones, asigna provenance workspace/query y freshness generatedAt/stale:false. El tiempo de render no certifica la frescura de datos externos y los labels heurísticos no certifican el estado de un efecto.
Convergencia: exponer última sync, antigüedad, cobertura, fuente, estado confirmado/pendiente y permiso efectivo. RAG y memoria deben preservar revocación y políticas. No indexar indiscriminadamente datos personales ni secretos.

## Orden de convergencia sugerido (no patchsets nuevos aprobados)
A. Reconciliar contratos y autoridad existentes en candidato integrado; congelar inventario de IDs y revisar rutas. B. Resolver binding de cuenta y lifecycle de conexión, verificación de scope y pruebas cruzadas. C. Normalizar outcomes y eventos para Gmail/CRM/Stripe antes de escalar. D. Conectar grafo, consultas y vistas reales, con trazabilidad de origen. E. Integrar compiler y CODE con las mismas referencias y recibos. F. Validar un recorrido completo de lanzamiento con datos autorizados y presupuesto. G. Ampliar por proveedor según utilidad; no bloquear lanzamiento por el catálogo completo.

## Límites
Se inspeccionaron archivos seleccionados y árbol de DOGFOODING sin truncamiento, y se compararon ramas con main. No se ha clonado ni ejecutado el monorepo, no se verificó despliegue, no se auditó cada uno de los 48 SDK ni todos los handlers. Las ramas avanzadas están divergentes y los hallazgos de baseline deben revalidarse sobre el candidato convergente; no se afirma que sigan presentes en todas las ramas. Las propuestas son análisis conceptual basado en código, no cambios aplicados.
