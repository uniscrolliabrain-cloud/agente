# Documentos · Carga y creación

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Crea carpeta local y añade solo metadatos de archivos seleccionados.
Fuente: apps/web/src/workspaces/documents-explorer/ (useExplorer.ts; DocumentsExplorer.tsx).

## Qué dice ahora
Nueva carpeta / Seleccionar archivos / Carpeta de destino / Archivo local: solo metadatos en esta demo.

## 3. Qué mostrará al iniciar AgntiaPro

**Nuevo** · Subir archivos · Nueva carpeta

Destino inicial sugerido: Empresa / Proyectos, según el contenido.

Primer lote por seleccionar: documentación de arquitectura y campañas, materiales de marca, conversaciones con decisiones empresariales y procedimientos de conexión.

## 4. Cómo evolucionará

El titular irá incorporando archivos y creando documentación desde las distintas actividades. Se podrá clasificar y reorganizar cada archivo después de revisarlo.

---

Referencia técnica anterior (fuera de la fase estática):


Upload/import idempotente, validación de formato, cuotas, almacenamiento y recibo; no declarar archivo cargado antes de persistencia.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
