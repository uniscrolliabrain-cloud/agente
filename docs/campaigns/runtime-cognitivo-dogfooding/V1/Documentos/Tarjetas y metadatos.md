# Documentos · Tarjetas y metadatos

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Muestra nombre, ruta, autor IA/humano, fecha, tamaño, favoritos y menú; arrastre.
Fuente: apps/web/src/workspaces/documents-explorer/ (ExplorerParts.tsx; model.ts).

## Qué dice ahora
Nombre y ubicación / Autor / Modificado / tamaño; Propuesta comercial — ACME.pdf; Informe financiero mensual.xlsx.

## Qué proponemos que diga al inicio
Ejemplos de documentos a importar: matriz de coherencia, dossier LAIA, plan DOGFOODING, brandbook y ficha de oferta. Mostrar nombre, fuente, autor y tamaño solo desde registro real; borrador si aún no existe archivo.

## Runtime futuro
Separar autor real de presentador; metadatos del proveedor y versión; no inventar tamaños, fechas ni archivos.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
