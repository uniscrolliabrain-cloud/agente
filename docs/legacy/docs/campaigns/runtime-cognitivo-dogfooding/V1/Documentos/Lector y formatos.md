# Documentos · Lector y formatos

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Previsualiza formato simulado; tablas ficticias para hojas, diapositiva ejemplo, placeholder multimedia, texto y página PDF sintética.
Fuente: apps/web/src/workspaces/documents-explorer/ (DocumentPreview.tsx).

## Qué dice ahora
Vista de demostración / Valores ficticios / Diapositiva de ejemplo / Página 1 · muestra sintética / Solo metadatos del archivo local en esta demo.

## 3. Qué mostrará al iniciar AgntiaPro

**Vista previa — documentación inicial**

Selecciona un documento para leerlo.

Si todavía no se ha incorporado: «Contenido pendiente de importar. Consultar fuente original».

No mostrar una hoja financiera, página PDF o diapositiva ficticia en sustitución del documento.

## 4. Cómo evolucionará

Se podrán leer, revisar y comparar versiones de documentos reales, utilizar sus fragmentos en otros espacios y consultar los materiales relacionados.

---

Referencia técnica anterior (fuera de la fase estática):


Obtener bytes o representación autorizada por formato; manejo seguro de archivos, permisos y errores; no simular lectura.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
