# Tareas · Inspector de automatización

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Configuración de nombre/tipo, conexión, eliminación; pestañas webhook y ejecuciones ficticias.
Fuente: apps/web/src/workspaces/tasks-automations-v1/ (AutomationStudio.tsx).

## Qué dice ahora
Configuración / Webhooks / Ejecuciones / POST /demo/acme · no operativo / Sin ejecuciones reales. Vista de diseño.

## 3. Qué mostrará al iniciar AgntiaPro

**Configuración — preparar auditoría**

Entrada esperada: ficha de empresa cualificada, fuentes disponibles y criterios de revisión.

Trabajo: organizar hallazgos de web, bot, Google Business Profile y redes, priorizando mejoras pertinentes.

Salida prevista: borrador de auditoría individual.

Revisión: coherencia de hallazgos, utilidad y ausencia de afirmaciones no verificadas.

**Webhooks:** no configurados en este flujo.
**Ejecuciones:** sin ejecuciones registradas.

## 4. Cómo evolucionará

El inspector permitirá completar la descripción de cada paso y sus condiciones. Los resultados y errores podrán consultarse cuando existan ejecuciones reales.

---

Referencia técnica anterior (fuera de la fase estática):


Resolver esquema, permisos, inputs/outputs, retries y timeout; mostrar trace/recibo reales; no mostrar endpoint inventado ni secretos.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
