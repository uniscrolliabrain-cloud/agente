# Cartera · Actividad

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Muestra texto estático de estado, sin historial conectado.
Fuente: apps/web/src/workspaces/cartera-v1/ (DetailContent.tsx).

## Qué dice ahora
Actividad de la ficha; Estado actual: [estado]. No hay historial de eventos conectado en esta demo.

## Qué proponemos que diga al inicio
Historial de la ficha: propuesta inicial de auditoría, cambios de alcance y revisiones solo cuando estén registrados. Si no existen: Sin actividad registrada.

## Runtime futuro
Proyectar eventos por entityId, actor, fecha y causalidad; abrir recibo/documento asociado.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
