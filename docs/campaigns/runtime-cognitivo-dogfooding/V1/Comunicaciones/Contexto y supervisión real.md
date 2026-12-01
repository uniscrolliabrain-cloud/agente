# Comunicaciones · Contexto y supervisión real

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Panel de canal, mensaje seleccionado y control humano; no genera resumen, asignaciones ni aprobaciones.
Fuente: apps/web/src/workspaces/comunicaciones/ (RealWhatsAppInbox.tsx). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
CANAL / WhatsApp Business / MENSAJE DE ENTRADA / CONTROL HUMANO / Envío deshabilitado en esta vista.

## Qué proponemos que diga al inicio
Remitente y origen reales. Vinculación comercial: pendiente si no hay contacto identificado. Salida pendiente de validar circuito de respuesta supervisada.

## Runtime futuro
Vincular contacto por identidad autorizada, conservar evidencia de entrada; mantener restricciones actuales hasta gates.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.
