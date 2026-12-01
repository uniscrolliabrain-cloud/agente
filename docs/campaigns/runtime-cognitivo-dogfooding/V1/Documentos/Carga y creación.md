# Documentos · Carga y creación

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Crea carpeta local y añade solo metadatos de archivos seleccionados.
Fuente: apps/web/src/workspaces/documents-explorer/ (useExplorer.ts; DocumentsExplorer.tsx).

## Qué dice ahora
Nueva carpeta / Seleccionar archivos / Carpeta de destino / Archivo local: solo metadatos en esta demo.

## Qué proponemos que diga al inicio
Importar los documentos empresariales seleccionados. Mostrar destino, tamaño real, estado de transferencia y resultado. Si solo existe metadata: Contenido pendiente de importar.

## Runtime futuro
Upload/import idempotente, validación de formato, cuotas, almacenamiento y recibo; no declarar archivo cargado antes de persistencia.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
