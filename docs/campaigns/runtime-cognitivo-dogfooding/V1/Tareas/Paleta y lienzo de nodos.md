# Tareas · Paleta y lienzo de nodos

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
14 tipos, canvas, zoom/foco, añadir nodo, enlaces y eliminación local.
Fuente: apps/web/src/workspaces/tasks-automations-v1/ (AutomationStudio.tsx; model.ts).

## Qué dice ahora
Webhook / Horario / Evento / Agente IA / SOP / Condición / Transformación / API / Registro / Comunicación / Tarea / Aprobación / Espera / Evidencia.

## Qué proponemos que diga al inicio
Flujo WhatsApp: evento entrante → persistir mensaje → recuperar contexto → preparar respuesta → validar política → aprobación si procede → enviar → recibo. Estado: diseño. Nodo de propuesta no representa un agente ejecutor.

## Runtime futuro
Mapear nodos a primitivas, capabilities y contratos existentes; validar tipos y dependencias, versionar DAG, no inventar ejecutor nuevo.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
