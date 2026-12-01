# Chat · Conversación

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Usa chat real y ChatPanelUX por defecto; adjuntos y streaming.

Fuente inspeccionada: apps/web/src/components/ChatPanel.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Composición alternativa: ¿En qué te ayudo hoy?; texto de portada activa pendiente de inspección.

## 3. Qué proponemos que diga al inicio
¿Qué quieres avanzar? Continuar conexión Gmail / revisar pendientes WhatsApp / preparar ficha de auditoría.

Copy candidato para revisión del owner. No inventar resultados, métricas, fechas ni asignaciones. Si la condición no está verificada, mostrar pendiente.

## 4. Cómo funcionaría en runtime
Mismo hilo, contexto tenant y archivos autorizados; no duplicar conversación.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
