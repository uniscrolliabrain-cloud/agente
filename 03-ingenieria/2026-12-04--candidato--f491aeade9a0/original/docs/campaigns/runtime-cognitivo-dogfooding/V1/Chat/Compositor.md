# Chat · Compositor

Estado: preparación documental.

## Qué hace actualmente
Envía texto, adjuntos, dictado, SOP y permite detener respuesta.

Fuente: apps/web/src/components/chat-ux-v2/ChatComposerUX.tsx. Etiquetas y ejemplos del código, no captura de sesión.

## Qué dice ahora
Pregunta lo que quieras o pide que ejecute un SOP... / Adjuntar archivo / Transcribir voz / Detener respuesta.

## 3. Qué mostrará al iniciar AgntiaPro

**Cuéntame qué quieres preparar…**

Adjuntar documento · Dictar · Enviar

Ejemplos de entrada:
- «Organiza el trabajo de conexiones antes de preparar captación».
- «Desarrolla la ficha de la auditoría gratuita».
- «Revisa qué documentos necesitamos para empezar».

## 4. Cómo evolucionará

El compositor admitirá consultas, ediciones, propuestas de organización y peticiones relacionadas con las fichas visibles. Se conservará el contexto del trabajo.

---

Referencia técnica anterior (fuera de la fase estática):


Preservar hilo y borrador; validar adjuntos y autorización de ejecución; cancelar según estado real.

Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. No activar ni inventar resultados. Mantener relación con V2 y evidencia.

## Aceptación
Contenido contextual, permisos, fuente y estado verificables; sin fixtures en tenant real. Pruebas y wiring pendientes.
