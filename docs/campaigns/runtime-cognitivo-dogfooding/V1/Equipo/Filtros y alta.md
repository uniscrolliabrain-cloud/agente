# Equipo · Filtros y alta

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Búsqueda, filtro rol/estado, orden, alta mediante modal.

Fuente inspeccionada: apps/web/src/workspaces/team-v1/TeamWorkspace.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
+ Añadir miembro; Todos los roles; Todos los estados; Nombre A–Z; Mayor carga.

## 3. Qué proponemos que diga al inicio
Mantener controles. Mostrar roles humanos y profesionales definidos; alta solo con datos y autorización.

Copy candidato para revisión del owner. No inventar resultados, métricas, fechas ni asignaciones. Si la condición no está verificada, mostrar pendiente.

## 4. Cómo funcionaría en runtime
Alta por servicio de identidad y políticas; no multiplicar personas por rol.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
