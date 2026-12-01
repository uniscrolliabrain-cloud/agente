# Tareas · Tablero

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Kanban, timeline, calendario, mi trabajo; filtros y edición local.

Fuente inspeccionada: apps/web/src/workspaces/tasks-automations-v1/TaskBoard.tsx + model.ts. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Revisar propuesta ACME; Validar factura Verifactu; Preparar propuesta ACME Q4; Informe Beta — revisión; Conciliar cobros Delta.

## 3. Qué proponemos que diga al inicio
Pendiente: conectar lectura Gmail; importar documentos Drive; cerrar ficha de auditoría gratuita; definir criterios de cualificación; consolidar brandbook. Revisión: verificar circuito WhatsApp de salida (cuando exista).

Copy candidato para revisión del owner. No inventar resultados, métricas, fechas ni asignaciones. Si la condición no está verificada, mostrar pendiente.

## 4. Cómo funcionaría en runtime
Generar backlog y sprint propuesto desde V2; fechas, asignaciones y estados sólo al persistirlos.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
