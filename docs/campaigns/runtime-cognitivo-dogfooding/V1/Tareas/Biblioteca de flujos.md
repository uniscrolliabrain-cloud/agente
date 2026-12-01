# Tareas · Biblioteca de flujos

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Tres flujos locales y toggle activo/pausa; selección resetea nodos.
Fuente: apps/web/src/workspaces/tasks-automations-v1/ (AutomationStudio.tsx).

## Qué dice ahora
Nuevo lead ACME / Feedback cliente / Factura pagada / Activo / Pausa.

## Qué proponemos que diga al inicio
Candidatos: recepción WhatsApp; lectura Gmail; importación Drive; auditoría de lead; revisión de propuesta. Estado: diseño/no habilitado hasta validar capacidades.

## Runtime futuro
Catálogo de SOP versionado, estado de despliegue y habilitación real separados; activar mediante política y aprobación.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
