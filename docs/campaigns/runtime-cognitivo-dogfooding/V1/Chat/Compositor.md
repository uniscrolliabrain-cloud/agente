# Chat · Compositor

Estado: preparación documental.

## Qué hace actualmente
Envía texto, adjuntos, dictado, SOP y permite detener respuesta.

Fuente: apps/web/src/components/chat-ux-v2/ChatComposerUX.tsx. Etiquetas y ejemplos del código, no captura de sesión.

## Qué dice ahora
Pregunta lo que quieras o pide que ejecute un SOP... / Adjuntar archivo / Transcribir voz / Detener respuesta.

## Qué proponemos que diga al inicio
Mantener el campo libre. Si hay tarea abierta: Trabajando sobre [tarea]. Adjuntar evidencia · Consultar procedimiento.

## Runtime futuro
Preservar hilo y borrador; validar adjuntos y autorización de ejecución; cancelar según estado real.

Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. No activar ni inventar resultados. Mantener relación con V2 y evidencia.

## Aceptación
Contenido contextual, permisos, fuente y estado verificables; sin fixtures en tenant real. Pruebas y wiring pendientes.
