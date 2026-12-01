# Documentos · Acciones y papelera

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Selección múltiple, mover, renombrar, favoritos, papelera/restauración locales.
Fuente: apps/web/src/workspaces/documents-explorer/ (useExplorer.ts; ExplorerParts.tsx; DocumentsExplorer.tsx).

## Qué dice ahora
Mover a papelera / Añadir a favoritos / Mover a / Restaurar / Renombrar / Guardar nombre.

## Qué proponemos que diga al inicio
Conservar etiquetas. Aplicar sobre documento real; identificar destino y si el cambio afecta a Drive o solo al espejo. Confirmar según política; mostrar resultado.

## Runtime futuro
Comandos con IDs, permisos, versión esperada, recibo y reconciliación proveedor; favoritos personales; no borrar fuentes por mover una proyección.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
