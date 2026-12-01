# Chat · Perfiles y sugerencias

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Chips por rol en composición alternativa; selector de rol.

Fuente inspeccionada: apps/web/src/components/ChatPanel.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Resumen de mi negocio / Redactar un email / Analizar un documento; Analizar un lead / Preparar propuesta.

## 3. Qué proponemos que diga al inicio
Preparar lectura Gmail / Revisar la oferta de auditoría / Consultar coste de APIs / Organizar documentación. Adaptar al contexto y rol.

Copy candidato para revisión del owner. No inventar resultados, métricas, fechas ni asignaciones. Si la condición no está verificada, mostrar pendiente.

## 4. Cómo funcionaría en runtime
Sugerencias desde tareas elegibles, permisos y capacidades; no comandos automáticos.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
