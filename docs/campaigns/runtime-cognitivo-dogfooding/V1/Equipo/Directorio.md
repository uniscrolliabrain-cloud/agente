# Equipo · Directorio

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Tarjetas/lista, filtros humanos/agentes, estados; usa demoTeam.

Fuente inspeccionada: apps/web/src/workspaces/team-v1/TeamWorkspace.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Equipo. Humanos y agentes que hacen funcionar tu empresa. Trabajando ahora / Disponibles / En pausa.

## 3. Qué proponemos que diga al inicio
Titular: founder, vendedor y gestor. Perfiles previstos: LAIA, Marcos, Pedro, Antonio, Juan. Estado: asignación y disponibilidad por verificar.

Copy candidato para revisión del owner. No inventar resultados, métricas, fechas ni asignaciones. Si la condición no está verificada, mostrar pendiente.

## 4. Cómo funcionaría en runtime
Separar persona, rol, cuenta, asignación, disponibilidad y estado real.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
