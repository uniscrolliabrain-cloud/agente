# Conocimiento · Editor

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Edición de bloques text, heading, link, note, list, quote y referencias.

Fuente inspeccionada: apps/web/src/workspaces/knowledge-v1/KnowledgeWorkspace.tsx + model.ts. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Nueva página; Añadir bloque; Referencias entrantes.

## 3. Qué proponemos que diga al inicio
Página: Auditoría digital gratuita. Objetivo: detectar carencias comprobables. Fuentes: web, GBP y redes. Pendiente: definir plantilla y criterio de calidad.

Copy candidato para revisión del owner. No inventar resultados, métricas, fechas ni asignaciones. Si la condición no está verificada, mostrar pendiente.

## 4. Cómo funcionaría en runtime
Versionar bloques y enlaces; actualización con control de permisos y procedencia.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
