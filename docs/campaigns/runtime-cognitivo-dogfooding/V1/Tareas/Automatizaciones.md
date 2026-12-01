# Tareas · Automatizaciones

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Editor gráfico de nodos, conexiones, configuración, webhooks y ejecuciones simuladas.

Fuente inspeccionada: apps/web/src/workspaces/tasks-automations-v1/AutomationStudio.tsx + model.ts. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Nuevo lead ACME; Feedback cliente; Factura pagada; POST /demo/acme · no operativo.

## 3. Qué proponemos que diga al inicio
Flujo candidato: nuevo lead → comprobar fuente y criterios → preparar auditoría → revisión humana → guardar evidencia. Estado: diseño, no activo.

Copy candidato para revisión del owner. No inventar resultados, métricas, fechas ni asignaciones. Si la condición no está verificada, mostrar pendiente.

## 4. Cómo funcionaría en runtime
Compilar SOP y triggers al runtime existente; validar capacidad, política, aprobación, reintentos y recibo.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
