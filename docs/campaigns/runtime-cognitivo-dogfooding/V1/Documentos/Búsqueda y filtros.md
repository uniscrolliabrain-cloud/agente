# Documentos · Búsqueda y filtros

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Búsqueda normalizada de nombre, autor, body y ruta; filtro por autor/formato, orden.
Fuente: apps/web/src/workspaces/documents-explorer/ (useExplorer.ts; DocumentsExplorer.tsx).

## Qué dice ahora
Buscar archivos, carpetas o contenido / Filtros / Recientes / Nombre A–Z / Mayor tamaño / Ver resultados.

## 3. Qué mostrará al iniciar AgntiaPro

**Buscar archivos, carpetas o contenido**

Accesos sugeridos: DOGFOODING · Gmail · WhatsApp · Brandbook · Auditoría · LAIA.

Filtros: ubicación, autor y formato. Orden: recientes, nombre o tamaño.

Sin resultados hasta disponer de documentos incorporados a la búsqueda.

## 4. Cómo evolucionará

Las búsquedas encontrarán tanto documentos como su contenido cuando esté disponible. El usuario podrá guardar consultas y localizar materiales por proyecto.

---

Referencia técnica anterior (fuera de la fase estática):


Índice tenant-scoped; paginación, extracción por formato, fragmentos y procedencia; preservar filtros.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
