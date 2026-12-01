# Documentos · Operaciones

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Crear carpeta, subir archivos, mover, renombrar, papelera y previsualizar.

Fuente inspeccionada: apps/web/src/workspaces/documents-explorer/DocumentsExplorer.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Nuevo / Subir archivos / Mover a / Restaurar / Guardar nombre.

## 3. Qué proponemos que diga al inicio
Importar documentación empresarial autorizada desde Drive. Crear estructura DOGFOODING; revisar archivos sin clasificar. Mostrar acción sólo si disponible.

Copy candidato para revisión del owner. No inventar resultados, métricas, fechas ni asignaciones. Si la condición no está verificada, mostrar pendiente.

## 4. Cómo funcionaría en runtime
Persistencia tenant-scoped, permisos, versión, recibo y sincronización; sin fingir carga.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
