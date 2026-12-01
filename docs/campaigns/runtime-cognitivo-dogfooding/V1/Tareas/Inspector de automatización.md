# Tareas · Inspector de automatización

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Configuración de nombre/tipo, conexión, eliminación; pestañas webhook y ejecuciones ficticias.
Fuente: apps/web/src/workspaces/tasks-automations-v1/ (AutomationStudio.tsx).

## Qué dice ahora
Configuración / Webhooks / Ejecuciones / POST /demo/acme · no operativo / Sin ejecuciones reales. Vista de diseño.

## Qué proponemos que diga al inicio
Nodo: recibir WhatsApp. Entrada: evento verificado del proveedor. Salida: mensaje persistido con ID y origen. Webhook: consultar configuración real sin secretos. Ejecuciones: sin registros hasta activar.

## Runtime futuro
Resolver esquema, permisos, inputs/outputs, retries y timeout; mostrar trace/recibo reales; no mostrar endpoint inventado ni secretos.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
