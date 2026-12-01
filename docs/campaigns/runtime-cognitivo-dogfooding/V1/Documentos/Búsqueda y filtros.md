# Documentos · Búsqueda y filtros

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Búsqueda normalizada de nombre, autor, body y ruta; filtro por autor/formato, orden.
Fuente: apps/web/src/workspaces/documents-explorer/ (useExplorer.ts; DocumentsExplorer.tsx).

## Qué dice ahora
Buscar archivos, carpetas o contenido / Filtros / Recientes / Nombre A–Z / Mayor tamaño / Ver resultados.

## Qué proponemos que diga al inicio
Buscar: WhatsApp, OAuth, auditoría gratuita o identidad LAIA. Resultados solo de fuentes indexadas y accesibles; distinguir coincidencia en título/contenido.

## Runtime futuro
Índice tenant-scoped; paginación, extracción por formato, fragmentos y procedencia; preservar filtros.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
