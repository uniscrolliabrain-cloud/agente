# Documentos · Acciones y papelera

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Selección múltiple, mover, renombrar, favoritos, papelera/restauración locales.
Fuente: apps/web/src/workspaces/documents-explorer/ (useExplorer.ts; ExplorerParts.tsx; DocumentsExplorer.tsx).

## Qué dice ahora
Mover a papelera / Añadir a favoritos / Mover a / Restaurar / Renombrar / Guardar nombre.

## 3. Qué mostrará al iniciar AgntiaPro

**Acciones:** Renombrar · Mover a · Añadir a favoritos · Mover a papelera

**Favoritos:** sin selección inicial.

**Compartidos:** sin documentos incorporados.

**Papelera:** sin elementos en la fotografía inicial.

## 4. Cómo evolucionará

Favoritos, documentos compartidos y papelera se irán formando mediante decisiones reales del usuario. Se distinguirá reorganizar una copia de trabajo de modificar el original.

---

Referencia técnica anterior (fuera de la fase estática):


Comandos con IDs, permisos, versión esperada, recibo y reconciliación proveedor; favoritos personales; no borrar fuentes por mover una proyección.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
