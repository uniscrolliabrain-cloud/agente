# Comunicaciones · Reglas y llamadas

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Pestañas de llamadas/SMS, Slack reservado y reglas ilustrativas.

Fuente inspeccionada: apps/web/src/workspaces/comunicaciones/ComunicacionesWorkspace.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Solicitudes de precio / Intervención humana / Consentimiento; Esta pestaña está reservada. No hay integración activa.

## 3. Qué proponemos que diga al inicio
Reglas candidatas: precio requiere revisión; solicitud humana detiene automatización; campaña requiere autorización. Slack y llamadas: conexión pendiente de verificar.

Copy candidato para revisión del owner. No inventar resultados, métricas, fechas ni asignaciones. Si la condición no está verificada, mostrar pendiente.

## 4. Cómo funcionaría en runtime
Políticas y SOP versionados; no activar por editar UI.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
