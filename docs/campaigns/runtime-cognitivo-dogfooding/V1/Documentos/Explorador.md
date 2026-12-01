# Documentos · Explorador

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Árbol, recientes, favoritos, compartidos, búsqueda y filtros.

Fuente inspeccionada: apps/web/src/workspaces/documents-explorer/DocumentsExplorer.tsx + model.ts. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Empresa / Equipo humano / Agentes IA / Proyectos / Clientes / SOPs; Propuesta comercial — ACME.pdf; Informe financiero mensual.xlsx.

## 3. Qué proponemos que diga al inicio
Empresa: identidad y organización; Proyectos: DOGFOODING y lanzamiento; SOPs: atención WhatsApp, lectura Gmail, auditoría y onboarding (borradores); Clientes: vacío hasta incorporar datos reales.

Copy candidato para revisión del owner. No inventar resultados, métricas, fechas ni asignaciones. Si la condición no está verificada, mostrar pendiente.

## 4. Cómo funcionaría en runtime
Indexar documentos existentes y propuestos por separado; nombre, tamaño, autor y fecha desde metadatos reales.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
