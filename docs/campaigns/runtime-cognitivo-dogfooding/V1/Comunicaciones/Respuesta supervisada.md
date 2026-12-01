# Comunicaciones · Respuesta supervisada

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Compositor local y aprobación simulada, sin envío.

Fuente inspeccionada: apps/web/src/workspaces/comunicaciones/ComunicacionesWorkspace.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
RESPUESTA SUPERVISADA · Solo demo; Aprobación registrada en la demo; no se ha enviado ninguna propuesta.

## 3. Qué proponemos que diga al inicio
Envío no disponible. Pendiente: preparar borrador, validar destinatario, autorizar y enviar por el worker. [Ver requisito]

Copy candidato para revisión del owner. No inventar resultados, métricas, fechas ni asignaciones. Si la condición no está verificada, mostrar pendiente.

## 4. Cómo funcionaría en runtime
Slow propone texto; kernel valida destinatario, consentimiento y permiso; runtime envía y registra recibo.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
