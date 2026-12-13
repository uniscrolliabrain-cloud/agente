# Chat · Mensajes y resultados

Estado: preparación documental.

## Qué hace actualmente
Markdown seguro, herramientas, adjuntos, copia y lectura del historial.

Fuente: apps/web/src/components/chat-ux-v2/MessageBubbleUX.tsx; MessageListUX.tsx. Etiquetas y ejemplos del código, no captura de sesión.

## Qué dice ahora
Copiar mensaje / Copiado; texto de conversación dinámico.

## 3. Qué mostrará al iniciar AgntiaPro

**Conversación nueva**

No hay mensajes ni resultados que mostrar.

Ejemplo de ficha que podría aparecer tras trabajar sobre una consulta: Auditoría digital gratuita — alcance, criterios, fuentes, entregable y decisiones pendientes. No se representa como respuesta ya emitida.

## 4. Cómo evolucionará

Las respuestas podrán contener información editorial, documentos y componentes de otros workspaces. El titular podrá abrir el contexto y continuar trabajando sobre el resultado.

---

Referencia técnica anterior (fuera de la fase estática):


Usar envelope y referencias reales; reutilizar componentes autorizados, preservar historial y no fingir tool calls.

Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. No activar ni inventar resultados. Mantener relación con V2 y evidencia.

## Aceptación
Contenido contextual, permisos, fuente y estado verificables; sin fixtures en tenant real. Pruebas y wiring pendientes.
