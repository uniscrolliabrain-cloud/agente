# Tareas · Kanban y estados

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Arrastre local entre Pendiente, En curso, Revisión, Completada.
Fuente: apps/web/src/workspaces/tasks-automations-v1/ (TaskBoard.tsx; model.ts).

## Qué dice ahora
Pendiente / En curso / Revisión / Completada; Revisar propuesta ACME.

## 3. Qué mostrará al iniciar AgntiaPro

**Kanban — AgntiaPro**

| Pendiente | En curso | Revisión | Completada |
|---|---|---|---|
| Recuperar primer hilo Gmail | — | — | — |
| Incorporar documento Drive | — | — | — |
| Definir intervención de entrada | — | — | — |
| Consolidar kit de marca | — | — | — |
| Preparar plantilla de auditoría | — | — | — |
| Elegir nicho y criterios | — | — | — |

Ver todos los pendientes en el Tablero.

Las pruebas previas de proveedor no son tareas completadas de esta jornada.

## 4. Cómo evolucionará

El usuario podrá mover tarjetas y ajustar su contenido. El estado y las relaciones se irán reflejando en los proyectos, las fichas profesionales y el Centro de mando. La etapa de interacción se desarrollará después.

---

Referencia técnica anterior (fuera de la fase estática):


Transiciones validadas, idempotencia y evidencia; misma proyección en Estudio y Cartera; no arrastrar directamente a éxito sin criterio.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
