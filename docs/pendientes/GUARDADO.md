# Piezas guardadas durante el cierre

## Plan de sprints de quince días

El planificador, su programación, sus herramientas del chat y sus pasos de
ejecución están guardados en la [versión anterior al cierre](https://github.com/uniscrolliabrain-cloud/agente/tree/antes-del-cierre).
Allí están también sus pruebas específicas y las órdenes `sprints:cargar`,
`sprints:mover`, `sprints:hacer` y `grafo:cargar`.

- Los módulos del servidor estaban en `apps/server/src/engine/agents/personas/`.
- La tarjeta estaba en `apps/web/src/workspaces/agenda-v1/SprintProposals.tsx`.
- El importador [cargar-sprints.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/antes-del-cierre/scripts/cargar-sprints.ts)
  leía los planes de la rama `campaign/agntia-convergencia-operativa`.
  [cargar-grafo.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/antes-del-cierre/scripts/cargar-grafo.ts)
  guardaba las relaciones del plan en `professional-sprints`.
- Para retomarlos, abre la etiqueta en una rama de ensayo y recupera las
  piezas junto a sus pruebas y contratos. Deja sus llamadas a modelos
  apagadas hasta verificar qué datos y permisos utilizarían.

La agenda de tareas normales, los informes históricos y los recuerdos siguen
en la aplicación. La retirada no incluye ninguna limpieza de datos.

## Laboratorio de diseño

La rama [laboratorio](https://github.com/uniscrolliabrain-cloud/agente/tree/laboratorio)
conserva los 90 MB de `apps/ui-lab`, sus herramientas y automatizaciones. El
árbol de la carpeta es exactamente el mismo que el de la antesala anterior
a la separación. Para usarlo, abre esa rama e instala su lockfile.

La web de AgntiaPro tiene compilación y dependencias propias. La prueba de
navegador de la web real vive ahora en `apps/web/scripts/qa-canonical-web.mjs`.
Los espacios reservados y sus archivos se conservan.
