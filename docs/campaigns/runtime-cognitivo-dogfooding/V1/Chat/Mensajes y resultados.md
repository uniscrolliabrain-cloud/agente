# Chat · Mensajes y resultados

Estado: preparación documental.

## Qué hace actualmente
Markdown seguro, herramientas, adjuntos, copia y lectura del historial.

Fuente: apps/web/src/components/chat-ux-v2/MessageBubbleUX.tsx; MessageListUX.tsx. Etiquetas y ejemplos del código, no captura de sesión.

## Qué dice ahora
Copiar mensaje / Copiado; texto de conversación dinámico.

## Qué proponemos que diga al inicio
Gmail: lectura del proveedor probada; falta mostrar el primer hilo real. [Abrir tarea] [Consultar evidencia]. Ejemplo de respuesta candidata, no mensaje enviado.

## Runtime futuro
Usar envelope y referencias reales; reutilizar componentes autorizados, preservar historial y no fingir tool calls.

Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. No activar ni inventar resultados. Mantener relación con V2 y evidencia.

## Aceptación
Contenido contextual, permisos, fuente y estado verificables; sin fixtures en tenant real. Pruebas y wiring pendientes.
