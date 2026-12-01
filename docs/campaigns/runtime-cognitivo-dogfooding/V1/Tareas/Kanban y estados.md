# Tareas · Kanban y estados

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Arrastre local entre Pendiente, En curso, Revisión, Completada.
Fuente: apps/web/src/workspaces/tasks-automations-v1/ (TaskBoard.tsx; model.ts).

## Qué dice ahora
Pendiente / En curso / Revisión / Completada; Revisar propuesta ACME.

## Qué proponemos que diga al inicio
Pendiente: importar Drive, concretar oferta, criterios de búsqueda, brandbook. En curso/revisión/completada: solo registros que acrediten ese estado. Diferenciar bloqueada y esperando autorización si contrato lo permite.

## Runtime futuro
Transiciones validadas, idempotencia y evidencia; misma proyección en Estudio y Cartera; no arrastrar directamente a éxito sin criterio.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
