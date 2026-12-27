# CHAT EDITABLE — MT00
Base: main. Rama: chat-editable.
Objetivo: respuesta viva inline, sin Canvas ni panel adicional.
## Inventario
App.tsx comparte useChat entre ChatPanel, SidebarChat y MobileChatSheet. MessageBubble y MessageList son puntos de integración prioritarios; ChatPanelUX/MessageBubbleUX son variante a comprobar. CompanyApp y ObservabilityApp contienen MetaChats condicionados a demo; CodeApp desactiva sesión live, conservar e integrar al recuperar ruta gobernada. Revisar WhatsApp (solo borradores), Comunicaciones, login y UI Lab; no habilitar edición de mensajes externos históricos.
## MT01
Acciones pequeñas, copiar, editar, compartir, escuchar, hablar sobre esta respuesta. Editor inline preserva formato y selección; solo respuestas terminadas. Compartir texto mediante hoja nativa o copia explícita, sin enlaces públicos ni exposición automática.
## MT02
Persistencia de revisiones separada de contenido original y recibos del runtime. Identidad tenant/thread/message, revisión esperada, autorización, idempotencia, concurrencia, restauración, historial. No sobrescribir evidencia original. Revisar saveThreadMessages y CAS real antes de conectar.
## MT03
Edición selectiva por IA: Slow propone patch, Kernel valida, Runtime ejecuta, Fast comunica. Anclar bloque y revisión; no interpretar texto de respuesta como instrucción autorizada. Voz contextual usa capacidades existentes, referencia a mensaje/revisión, consentimiento micrófono, cancelar y volver al chat. Escuchar es acción independiente; no activar micrófono automáticamente.
## MT04
Integrar superficies reales, probar móvil/escritorio, aislamiento, streaming, recarga, conflictos, accesibilidad y errores. No simular guardado ni voz bidireccional. No desplegar ni mergear sin certificación.
## Evidencia MT00
Leídos MessageBubble, MessageList, MessageBubbleUX y useChat en rama. El streaming se renderiza aparte; useChat guarda historial con expectedUpdatedAt y bloquea ante recibo incierto. No se ha certificado CAS servidor ni motor de voz. Primer incremento: acciones locales de compartir texto y lectura explícita, sin mutar historial.
