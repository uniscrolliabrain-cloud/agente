# Documentos · Operaciones

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Crear carpeta, subir archivos, mover, renombrar, papelera y previsualizar.

Fuente inspeccionada: apps/web/src/workspaces/documents-explorer/DocumentsExplorer.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Nuevo / Subir archivos / Mover a / Restaurar / Guardar nombre.

## 3. Qué mostrará al iniciar AgntiaPro

**Trabajo documental pendiente**

1. Elegir los documentos vigentes de la empresa.
2. Incorporar el primer archivo real desde Drive.
3. Ordenar por área, proyecto y procedimiento.
4. Vincular documentos a fichas profesionales y tareas.
5. Revisar duplicados y versiones.

## 4. Cómo evolucionará

El trabajo documental se irá convirtiendo en operaciones habituales y sus resultados aparecerán tanto en las fichas como en el explorador.

---

Referencia técnica anterior (fuera de la fase estática):


Persistencia tenant-scoped, permisos, versión, recibo y sincronización; sin fingir carga.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
