# Task Planner AgntiaPro — expediente de campaña
Fecha: 2026-12-22 · Rama compartida: `campaign/task-planner-20261222`
Base de apertura: `main@4efeb0220fa5129bd10e7f73a1eb63fb8acb2f52`.
Estado inicial: PREPARACIÓN; no se ha aprobado ni ejecutado implementación.

## Misión
Preparar el workspace de tareas, planificación y automatizaciones de AgntiaPro para el trabajo empresarial real: objetivos, asignaciones, agenda, tareas durables, planes, seguimiento, evidencias y proyecciones útiles. Recuperar primero lo que existe, sin crear un producto, runtime, store o sistema de autoridad paralelo. UX propia, limpia, móvil/escritorio, clara y oscura; no clonar herramientas externas. La interfaz representa estado verificable, no inventa trabajo, progreso ni resultados. La interacción conversacional es una superficie, no la autoridad sobre el estado.

## Contexto vigente
- Alfonso dirige una empresa que utiliza AgntiaPro como herramienta propia; el multitenant deja de ser prioridad de producto. No retirar controles de seguridad ni migrar datos sin decisión y pruebas específicas.
- Slow propone, Kernel valida/autoriza, Runtime ejecuta, Fast comunica. Las lecturas y acciones deterministas no necesitan invocación de un modelo si el contrato no lo requiere.
- La lógica empresarial debe componerse con SOPs y capacidades existentes; no añadir reglas dispersas por UI o prompts.
- Una tarea propuesta, una aprobación y un resultado confirmado son estados diferentes. La bitácora de LAIA, agenda y notificaciones deben alimentarse de hechos persistidos; no usar storytelling como resultados reales.
- La campaña `campaign/agntia-convergencia-operativa` es un trabajo relacionado, no una dependencia fusionada ni una autorización para cambiarlo. Consultarla en lectura cuando proceda y citar SHA y ruta. No tocar otras campañas ni WeLabs/Claude.
- La documentación histórica se recupera como patrimonio, no como decisiones vigentes. Contrastar cada afirmación con código y tests del SHA inspeccionado.

## Lectura obligatoria
Desde la raíz: [AGENTS.md](../../../AGENTS.md), [README](../../../README.md), [Arquitectura](../../manual/03-ARQUITECTURA.md), [Kernel](../../manual/07-KERNEL.md), [Runtime](../../manual/08-RUNTIME.md), [Producto](../../manual/02-PRODUCTO.md), [Empresa](../../manual/10-EMPRESA.md), [Capacidades](../../manual/11-CAPACIDADES.md), [API](../../manual/13-API.md), [Operaciones](../../manual/14-OPERACIONES.md). Después leer [AGENTS de campaña](AGENTS.md), [reparto](REPARTO.md) y [prompt](PROMPT.md).
No sustituir las instrucciones de raíz. Si una ruta cambió, localizar la equivalente y registrar evidencia.

## Puntos reales de partida (no certificación)
Inspección de la base: `apps/server/src/engine/task-plans.ts` contiene plantillas por kind; `apps/server/src/engine/task-board-read.ts` proyecta tareas con paginación y control de ámbito; `apps/web/src/api/tasks.ts` expone lectura, detalle, control y entrada. Revisar además `apps/server/src/engine/planner/`, `apps/server/src/engine/assignments/`, `apps/web/src/workspaces/tasks-automations-v1/`, `apps/web/src/components/TasksView.tsx`, `tests/task-plans.test.ts` y consumidores. Diferenciar plantillas, propuestas, planes ejecutables, tareas durables y representación. La presencia de código no demuestra funcionamiento integrado.
Buscar documentación empresarial y SOPs existentes; registrar ruta/SHA, estado real, propietario, entradas, salidas y dependencia. No reconstruir por memoria.

## Arranque
MT00: preparación documental solamente. MT01: censo focal en paralelo, un entregable por agente. No programar hasta que el coordinador cierre el mapa de productores, consumidores y contratos, elija los cortes verticales y asigne archivos exclusivos. MT02: primer corte vertical pequeño con pruebas de extremo a extremo; MT03: certificación y correcciones focales. El orden y los cortes concretos se ajustan a evidencia; no se crean cientos de macroturnos por anticipado. No autoriza integrar en main.
