# MT07 — Comunicaciones
Base: 410be41a962fd566844ac7ff350326c4a1e6c5fe. Auditoría estática, sin Spatial ni código funcional. Automatizaciones avanzadas diferidas.
## 1. Superficie real
apps/web/src/workspaces/comunicaciones/ComunicacionesWorkspace.tsx: WhatsApp, Llamadas/SMS y Slack. En modo real monta RealWhatsAppInbox; otros canales muestran aviso de construcción. En demo, bandeja de cinco contactos ficticios, conversación, composición, contexto, reglas, aprobación y pausa locales. TelefonoWorkspace es íntegramente simulación. No trasladar fixtures a producción.
| Componente | Existe | Carencia |
|---|---|---|
| RealWhatsAppInbox | lectura paginada de mensajes, conexión y borradores | no escritura, no actualización automática |
| Bandeja | agrupa provider+from, orden de última recepción | identidad incompleta: falta cuenta de origen |
| Conversación | mensajes entrantes y fecha | no mezcla salidas confirmadas, no estado de entrega |
| Inspector | conexión, proveedor, taskId y todos los borradores | falta contexto específico de contacto y decisión |
| Compositor | textarea deshabilitada | conectar preparación y revisión, no envío directo |
| Demo | filtros, contacto, resumen, etiquetas, intervención humana | operaciones locales no persistentes |
| Teléfono | registro, audio visual, transcripción, SMS, agenda, marcador, revisión | no telefonía, audio ni SMS reales |
| Slack | pestaña reservada | ninguna integración demostrada en este UX |

## 2. Código aprovechable
- apps/web/src/api/whatsapp.ts: list/get connection, inbox, drafts, prepareWhatsAppReply(inboxId,text,intentKey), prepareWhatsApp(to,text,intentKey), getWhatsAppDraft, decideWhatsApp(draft,send/reject), reconcileWhatsApp. Existen funciones separadas realWhatsAppRead para piloto de lectura. No usar modo sintético para escritura.
- apps/server/src/whatsapp-routes.ts: webhook Meta autenticado HMAC, Evolution secreto por instancia; valida binding de cuenta y scope antes de encolar. Rutas autenticadas con TenantScopedStore e identidad de actor: GET inbox, connection, drafts, draft; POST inbox/:id/draft, drafts, drafts/:id/send/reject/reconcile. No se verificó despliegue ni autorización completa en middleware externo.
- engine/whatsapp-inbound.ts: deduplicación por tenant, owner, proveedor, cuenta e ID externo; binding y SOP configurado; aceptar entrada no acredita respuesta.
- engine/whatsapp-outbound.ts: clave idempotente por intención, revisión incluye texto/destinatario/canal/generación/expiración; borrador caduca a 30 minutos, aprobación exacta y comprobación de canal; status dispatching/accepted/rejected/failed/outcome_unknown. accepted requiere aceptación e ID de proveedor, no entrega. Reconciliación registra evidencia y resultado. No sustituir este circuito por envío directo desde navegador.
- whatsapp-read-model.ts traduce estados, pero usa jerga de conciliación y despacho. Preservar distinción de estados.
## 3. Defectos priorizados
P0: agrupación provider+from omite accountId; inboxPage no proyecta accountId al cliente aunque lo usa para canReply. Dos cuentas del mismo proveedor pueden parecer una conversación; ampliar proyección segura con identidad de canal opaca o cuenta autorizada antes de habilitar respuesta. Nunca usar el último mensaje de un grupo ambiguo como destinatario.
P0: borradores del ámbito completo aparecen dentro del inspector de cualquier contacto. Filtrar mediante inboxId y canal/destinatario verificados, o bandeja separada de decisiones; no asociar por nombre o teléfono solamente.
P0: recepción, preparación, aprobación, aceptación proveedor y entrega son hechos distintos. No mostrar doble check, enviado/entregado ni respuesta automática sin evidencia. No reintentar outcome_unknown o dispatching incierto. canReply y outboundEnabled no sustituyen autorización ni políticas del proveedor.
P1: refresh solo recarga inbox/conexión, no borradores. draftPage y nextPage pueden repetir cursor; validar páginas y avance, conservar datos anteriores con aviso cuando falla actualización dentro de mismo scope. Selección cae silenciosamente a primer grupo; evitar cambio de destinatario con borrador abierto. No usar comparación lexicográfica de fechas heterogéneas sin validar.
P1: no existe contador real de sin leer, asignación LAIA/humano, resumen, notas, etiquetas o consentimiento en proyección actual. No reconstruirlos a partir de llegada de mensajes. Localizar fuentes reales antes de activar filtros. No mostrar identidad de contacto por coincidencia de nombre.
P1: errores crudos, provider, taskId, providerId y terminología técnica visibles. El header de canal no WhatsApp en real dice simulación aunque muestra reserva; distinguir no disponible de demo.
P1: reglas de supervisión de demo no aplican políticas reales. Pausar LAIA requiere control durable y verificación del SOP/ejecutor, no toggle local. No automatizar campañas en esta fase. Respetar autorización, consentimiento y restricciones del proveedor aplicables; no certificar cumplimiento legal en este MT.
P2: TelefonoWorkspace reproduce ondas ficticias sin audio, dial/hangup y SMS locales, aprendizaje y aprobación locales; no exponer como disponible. Slack sin fuente. Investigar integraciones existentes antes de crear cualquier backend; fuera de primera implementación si no acreditadas.
## 4. Miniprogramas
| ID | Programa | Materialización |
|---|---|---|
| CO01 | Bandeja real | paginación de inbox, agrupación por identidad canal+contacto, orden y dedup; refresco y filtro autorizado; no totales globales de páginas parciales |
| CO02 | Conversación | mensajes recibidos y salidas asociadas verificadas; fecha, autoría y estado real; conservar selección y borrador por conversación |
| CO03 | Preparar respuesta | usar prepareWhatsAppReply sobre inboxId exacto y canReply; guardar intención idempotente; texto revisable, no enviar al preparar |
| CO04 | Revisión y envío | getWhatsAppDraft, revisión exacta vigente, destinatario y texto visibles; decideWhatsApp solo con autorización y canal verificado; bloquear doble clic; actualizar por respuesta confirmada |
| CO05 | Seguimiento y comprobación | consultar borrador/operación, distinguir aceptación y entrega; reconciliación con evidencia autorizada, nunca reintento automático de resultado incierto; reutilizar CH07 |
| CO06 | Contexto de cliente | vínculo explícito con Cartera y tarea autorizada; nombres, datos y notas solo de fuente real; resumen basado en mensajes con fecha y cobertura, no inventar intención |
| CO07 | Atención y supervisión | decisiones y solicitudes humanas reales; integrar CM02/TA07; asignación, leído y pausa solo si mecanismo persistente verificado; diferir automatización |
| CO08 | Canales y disponibilidad | estado de conexión por canal/cuenta autorizado; enlace a configuración existente si disponible; distinguir consulta y respuesta; sin exponer secreto, instancia ni generación |
| CO09 | Registro telefónico y SMS (condicionado) | recuperar UX teléfono solo con proveedor, registro, audio/transcripción y permisos reales; no grabación ni envío ficticio; acciones de aprendizaje por circuito de conocimiento autorizado |
| CO10 | Conversaciones Slack (diferido) | reutilizar bandeja si se acredita conector y canales autorizados; no construir integración nueva en primera fase |

CO01–05 prioridad WhatsApp; CO06–08 dependencias de Cartera, Equipo y conexiones. CO09 condicionado, CO10 diferido. No diez servicios separados. Un mismo registro de decisiones/resultados sirve a Centro de mando, Chat y Tareas. Refresco inicial/manual y tras mutación; posterior invalidación por eventos existentes verificados, sin nuevo bus.
## 5. Reglas de impresión
| Hecho | Impresión |
|---|---|
| Mensaje entrante persistido | conversación y hora real, sin afirmar lectura humana |
| Contacto vinculado | nombre y empresa autorizados; si no, número |
| Identidad canal ambigua | separar o bloquear respuesta hasta resolver |
| Borrador preparado | «Respuesta preparada para revisar», texto y destinatario |
| Borrador caducado | «Prepara una nueva respuesta», no enviar revisión antigua |
| Revisión válida | «Enviar este mensaje» / «Descartar», acciones explícitas |
| Envío en curso | «Esperando confirmación del envío» |
| Aceptación proveedor | «Aceptado para envío», no entregado |
| Entrega confirmada | «Entregado» solo con evidencia específica |
| Rechazo | «Respuesta descartada» |
| Fallo confirmado | «No se ha podido enviar», acción válida si existe |
| Resultado incierto | «Todavía no puedo confirmar si se ha enviado»; comprobar |
| Conexión faltante | «WhatsApp no está conectado» solo si confirmado; enlace válido |
| Error consulta | «No he podido actualizar los mensajes», no confundir con vacío |
| Solicitud de humano | «Solicita atención de una persona» solo con evidencia; sin afirmar pausa |
| Tarea relacionada | título y enlace autorizado, no ID |
| Página parcial | «Conversaciones cargadas», cargar anteriores |
| Canal reservado | «Todavía no disponible» o retirar pestaña de uso operativo |
| Llamada real sin audio | registro real, sin botón de reproducción |
| Cambio de tenant | limpiar mensajes, borradores y selección, cancelar peticiones |
## 6. Lenguaje y controles
ComunicacionesWorkspace: WORKSPACE → eliminar; «Simulación · sin conexiones externas» solo en laboratorio; canal no disponible no es demo. RealWhatsAppInbox: «Conexión provisionada» → «WhatsApp conectado» solo con evidencia de conexión, de otro modo «Configurado»; «Salida configurada en el servidor...» → «Respuestas todavía no disponibles»; «Estado de entrada: [status]» → etiqueta de recepción; «Tarea: [ID]» → nombre/enlace; «Referencia del proveedor» → diagnóstico autorizado; «BORRADORES Y DECISIONES · SOLO LECTURA» → Respuestas por revisar, cuando se conecte revisión. whatsapp-read-model: «requiere conciliación» → «Hay que comprobar el envío»; «Despacho en curso» → «Esperando confirmación»; «Operación fallida» → «No se ha podido enviar». Mantener significado de accepted sin prometer entrega. Un compositor, una acción preparar/enviar según etapa, revisión contextual, contexto accesible; sin botones de aprobación, pausa, leído o nueva conversación hasta disponer de efecto real. Teléfono: conservar diseño, retirar ondas/reproductor ficticio de real. No eliminar términos empresariales como consentimiento.
## 7. Implementación posterior
A. Verificar scope, tests de WhatsApp, contrato de identidad de canal y estado de conexión. B. RealWhatsAppInbox y whatsapp-read-model, api/whatsapp: lectura segura, selección, filtros y actualización, separación de borradores. C. Conectar prepareReply/getDraft/decide/reconcile existentes tras certificar permisos, exactitud, expiración e idempotencia. No modificar proveedores para simular éxito. D. Contexto de Cartera/Equipo, decisiones y resultados compartidos; sin automatizaciones nuevas. E. Teléfono/Slack solo cuando se acrediten fuentes, no activar demos.
Aceptación: dos tenants, dos cuentas mismo proveedor y remitente, entrada duplicada, páginas/cursor, cambio de sesión, respuesta a inbox exacto, doble clic, revisión modificada/caducada, conexión cambiada, rechazo, aceptación sin entrega, timeout e incertidumbre, reconciliación documentada, permisos revocados, borrador aislado por contacto, historial después de recarga, no envío real durante tests unitarios, pruebas E2E controladas con destinatario autorizado, móvil/teclado, no fixtures ni jerga. No se ejecutaron pruebas ni se envió mensaje alguno.
## Cierre
10 miniprogramas, 20 reglas. Código de WhatsApp aprovechable y desconexión del UX constatados estáticamente; no verificados despliegue, entrega real, telefonía/SMS, Slack ni políticas completas de autorización. Sin nuevas ramas ni cambios funcionales. Siguiente MT08 Documentos.
