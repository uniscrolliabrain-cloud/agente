# Gate 10 — Canales externos: entrega y efecto verificables

Campaña: extensión del circuito. Simulación documental en `Muse`; nada construido.
Se activa por canales realmente usados o aprobados para activación; no es una orden de vender/implementar todos los canales.

## Diagnóstico a revalidar

La auditoría reportó límites de ventana/plantillas/estados de WhatsApp, medios entrantes, rebotes de correo, colas ante caída y gobernanza de llamadas. Freebuf debe distinguir código presente, credenciales configuradas, webhook montado, proveedor real y pruebas de integración.

## Contrato

1. Todo canal externo usa el Kernel y políticas de autorización existentes. Un agente no envía directamente.
2. Enviar/aceptar por proveedor no equivale a entregado/leído. Los estados de proveedor actualizan el receipt de efecto con evidencia y causa.
3. WhatsApp respeta ventana de conversación y plantillas aprobadas por Meta; fuera de ventana se propone plantilla/espera autorización, no se disfraza de fallo genérico.
4. Correo y medios entrantes quedan persistidos o en error visible; nunca confirmación de recepción seguida de pérdida silenciosa.
5. Llamadas requieren propuesta, permiso, límites de coste/frecuencia, idempotencia y resultado de proveedor enlazado al circuito. Sin autorización no se inicia llamada.
6. Locale del destinatario y plantillas se rigen por la campaña de traducción; voz/TTS/STT es capacidad separada.
7. Solo implementar el canal que Alfonso haya priorizado y para el que existan credenciales, contrato y pruebas.

## Puertas

- Status fallido del proveedor cambia el receipt; no se conserva una memoria que afirme entrega.
- Caída tras aceptación externa produce unknown y reconciliación, no reenvío ciego.
- Webhook duplicado es idempotente y conserva el evento original.
- Canal sin autorización no genera efecto.
