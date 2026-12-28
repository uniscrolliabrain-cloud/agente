# Gate 10 — Canal real

Campaña: cerrar el circuito entero, continuación tras auditoría adversarial 2026-12-28.
Simulado. Regla: no perder nada, solo ganar; intervención grande = diagnóstico cruzado.
Cuándo: antes de vender WhatsApp o teléfono.

## Diagnóstico

- WhatsApp solo `sendText`: sin ventana 24h ni plantillas; `send_template` existe en contrato sin motor. Recordatorio o cobro a cliente que no escribió en 24h: Meta rechaza y el sistema lo llama fallo genérico.
- Statuses WhatsApp ignorados: mensaje aceptado puede haber fallado y la memoria dirá que salió. Receipt falso por omisión contra el Gate 5.
- Medios entrantes confirmados a Meta y perdidos en silencio; rebote de correo propio invisible; un dominio/empresa por instalación; caída del servidor = rechazo SMTP definitivo.
- Teléfono sin puerta: Vapi sin webhook, resultado solo por poll; cualquier sesión llama a cualquier número sin aprobación, tope ni idempotencia. Voz/cara sin contador.

## Contrato

1. WhatsApp completo: ventana 24h detectada, plantillas aprobadas como capacidad con motor, estados de entrega alimentando receipt de efecto.
2. Nada se pierde en silencio: medios entrantes guardados o rechazados con registro; rebote visible en bandeja; correo con dominio por empresa y cola ante caída, no rechazo definitivo.
3. Teléfono gobernado: llamada como propuesta con aprobación por riesgo, tope, idempotencia y resultado que vuelve solo por webhook al circuito con causa.
4. Voz y cara dentro del contador de coste del Gate 12.

## Puertas que pueden fallar

- Test: mensaje fuera de ventana sale como plantilla o espera aprobación, nunca fallo genérico.
- Test: status fallido corrige la memoria; ningún recuerdo afirma envío no entregado.
- Test: llamada sin aprobación no marca; resultado vuelve y queda atribuido.

Siguiente: Gate 11, dinero y legal.
