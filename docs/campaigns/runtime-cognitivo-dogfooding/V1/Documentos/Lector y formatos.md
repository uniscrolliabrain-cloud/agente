# Documentos · Lector y formatos

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Previsualiza formato simulado; tablas ficticias para hojas, diapositiva ejemplo, placeholder multimedia, texto y página PDF sintética.
Fuente: apps/web/src/workspaces/documents-explorer/ (DocumentPreview.tsx).

## Qué dice ahora
Vista de demostración / Valores ficticios / Diapositiva de ejemplo / Página 1 · muestra sintética / Solo metadatos del archivo local en esta demo.

## Qué proponemos que diga al inicio
Vista previa del documento real, con versión y origen. Si no se puede renderizar: Vista previa no disponible · Abrir original autorizado. No mostrar tablas ni páginas inventadas.

## Runtime futuro
Obtener bytes o representación autorizada por formato; manejo seguro de archivos, permisos y errores; no simular lectura.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
