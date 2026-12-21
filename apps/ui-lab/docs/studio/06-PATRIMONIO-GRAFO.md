# Orden de trabajo revisado
Prioridad del fundador: auditar, preservar, organizar y crear árboles de proyectos antes de diseñar navegación o completar renderizadores.
## Clasificación
- current: evidencia de uso en composición canónica.
- legacy: histórico no renderizado actualmente; conservar código, assets, dependencias y procedencia.
- experimental: prototipos sin integración acreditada.
- new: nuevas generaciones.
- unknown: sin evidencia suficiente; no clasificar por nombre.
## Árbol objetivo
projects/{maitreya/ecobotic,sevende,ia-dev,agntiapro}/{branding,references,concepts,scripts,assets,components,surfaces,pages,versions,themes,legacy,experimental}
library/{components,surfaces,templates,layouts,typography,icons,motion,transitions}
knowledge/{iamotion,cinematic-web,spatial-ux,generative-ui,design-guidelines}
factory/{prompts,scripts,compiler,generators,validators}
## Inventario y traslado
Registrar path, SHA, origen, imports, consumidores, assets, estado y destino. No mover código productivo de apps/web; conservar snapshots Git y trasladar copias o archivos propios del laboratorio tras comprobar dependencias. No borrar históricos. No confundir importación con ejecución. No duplicar fuentes sin registrar procedencia.
## Grafo futuro
Nodos de proyecto, concepto, versión, componente, superficie, recurso y guion. Aristas contains, derives_from, uses, references, supersedes, related_to. Render target opcional: un nodo puede representar solo conocimiento o conexión. Expansión y colapso radial, estados visuales y navegación libre son decisiones futuras; no implementar ahora.
## Secuencia revisada
WL02 inventario y clasificación; WL03 árboles físicos y preservación; WL04 arqueología IAMotion y repos de proyectos; WL05 biblioteca y relaciones; WL06 renderizado/versiones; WL07 generación; WL08 Termux. No declarar WL02 terminado hasta ejecutar y reconciliar inventario.
