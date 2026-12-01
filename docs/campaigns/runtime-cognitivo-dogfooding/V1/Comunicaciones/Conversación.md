# Comunicaciones · Conversación

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Historial de mensajes y contexto; la variante real no inventa resumen ni recibos.

Fuente inspeccionada: apps/web/src/workspaces/comunicaciones/ComunicacionesWorkspace.tsx + RealWhatsAppInbox.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
HOY · DATOS SINTÉTICOS; EVENTO DEL RUNTIME · SIMULADO; Conversación bajo supervisión humana.

## 3. Qué proponemos que diga al inicio
Mostrar texto, remitente, hora y origen reales. Contexto: sin ficha de cliente vinculada hasta que se identifique.

Copy candidato para revisión del owner. No inventar resultados, métricas, fechas ni asignaciones. Si la condición no está verificada, mostrar pendiente.

## 4. Cómo funcionaría en runtime
Relacionar mensajes, contacto y expediente mediante IDs verificados.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
