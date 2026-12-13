# Tareas · Creación y detalle

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Formulario título, propietario, relaciones por coma, prioridad y fecha; detalle modifica estado.
Fuente: apps/web/src/workspaces/tasks-automations-v1/ (TaskBoard.tsx).

## Qué dice ahora
+ Nueva tarea / Título / Relaciones separadas por comas / Prioridad / Fecha / Guardar en demo / DETALLE DE TAREA.

## 3. Qué mostrará al iniciar AgntiaPro

**DETALLE DE TAREA**

Recuperar el primer documento real de Drive

Estado: Pendiente.
Proyecto: Conexiones empresariales.
Prioridad: Alta, propuesta.
Responsable: por asignar.
Fecha: por planificar.

**Descripción:** seleccionar un documento empresarial, recuperar su contenido, comprobar su ubicación y reconocer su procedencia.

**Resultado esperado:** primer documento consultable desde el espacio documental.

**Relaciones:** documentación inicial · conocimiento · conexión Google.

**Siguientes pasos:** elegir cuenta y archivo; revisar acceso; comprobar contenido; organizar ubicación; identificar relación con una página de conocimiento.

Nueva tarea: título · responsable · relaciones · prioridad · fecha.

## 4. Cómo evolucionará

Las fichas podrán incorporar pasos, listas de comprobación, documentos y decisiones. El titular podrá editar el título, descripción, asignación, prioridad y relaciones antes de comenzar el trabajo.

---

Referencia técnica anterior (fuera de la fase estática):


Referencias tipadas en vez de texto libre; crear registro con criterio de salida, responsable autorizado y dependencia; edición manual/conversacional misma API.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
