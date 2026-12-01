# Comunicaciones · Canales y modos

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Selecciona WhatsApp, teléfono o Slack; separa bandeja real permitida de simulación.
Fuente: apps/web/src/workspaces/comunicaciones/ (ComunicacionesWorkspace.tsx). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
WhatsApp real · solo lectura / Simulación · sin conexiones externas / Slack · Esta pestaña está reservada. No hay integración activa.

## Qué proponemos que diga al inicio
WhatsApp: recepción real cuando se autorice. Llamadas/SMS y Slack: sin conexión verificada. Gmail se incorpora por su integración correspondiente, sin fingir pestaña operativa.

## Runtime futuro
Resolver disponibilidad por cuenta, tenant y capacidad; impedir mezcla demo/real; no activar canales por su presencia visual.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.
