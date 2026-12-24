# Diseño · UX de observabilidad con datos reales

Fecha: 2026-12-24. Rama: `campaign/sops-empresa`, HEAD `abc91a3c4`.

**Estado de implementación (mismo día):** hechas las fases 1–3 y parte de la 4. Nuevo endpoint `GET /api/observation/overview` (`apps/server/src/engine/observation/overview.ts`, `routes.ts`) con `format=md` y pruebas en `tests/observacion/overview.test.ts`. La UX tiene nuevo espacio inicial «Informe» (`OverviewPanel.tsx`), espacio «Contexto y snapshots» (`ContextPanel.tsx`), vistas parciales de entregas y egress con datos que ya existían, y registro único de espacios (`workspace-registry.ts`). Falta: fuentes nuevas de `rag`, `rls`, `auditoria` y detalle de entregas, leer Grafana/Sentry dentro de la app y el resumen con modelo opcional.

## 1. Objetivo

La UX de observabilidad (`apps/web/src/workspaces/observability-v1/`) deja de ser una demo con textos de relleno y pasa a ser la pantalla de entrada al diagnóstico real de la empresa.

Al abrirla, la persona o el agente ve un **informe inteligente**: qué pasa, qué es urgente, qué prueba lo sostiene y dónde mirar después. Debajo están los 30 espacios actuales, cada uno conectado a su fuente real. Arriba hay un acceso directo a Grafana, Sentry, GitHub Actions y a los informes diarios.

La inteligencia no es una opinión de un modelo. Es una lectura determinista de datos reales, con evidencia enlazada. Un resumen con lenguaje natural es opcional y siempre se marca como interpretación sin autoridad.

## 2. Principios

1. **Una sola fuente por dato.** El resumen compone lo que ya calculan censo, alertas, trazas y estado técnico. No crea consultas paralelas ni reglas de alerta duplicadas.
2. **Nada de cifras inventadas.** Si una fuente no existe o no responde, se dice «sin fuente» o «no disponible». Nunca se muestra como cero ni como «todo bien».
3. **Cada afirmación lleva evidencia.** Una tarjeta del informe enlaza a la regla, la lente, el turno o el endpoint que la demuestra.
4. **Solo lectura y sin autoridad.** Nada del informe ejecuta efectos ni cambia configuración. El tenant sale siempre de la sesión y solo lo ve quien administra la empresa.
5. **Sin texto privado ni secretos.** Igual que hoy: metadatos, huellas, recuentos y nombres de variables. Nunca mensajes de chat, prompts ni valores de claves.
6. **Reutilizar lo existente.** Censo, catálogo de informes, alertas, trazas, jornada de Slow, estado de exportadores, Grafana, Prometheus y Sentry ya existen. Aquí solo se ordenan y se conectan.

## 3. Arquitectura

```
Fuentes reales                    Composición server-side            UX
-------------------------------   --------------------------------   ---------------------------
censo (/api/observation/census)  \                                 /  informe inteligente
alertas (/alerts)                  \                               /  estado de fuentes
trazas (/turns, /turns/:id)         >  GET /api/observation/       -   conexiones (Grafana,
SOPs, bus, JEV, grafo, Slow        /    overview?window=...       \   Sentry, Actions)
informes y ejecuciones (/reports) /                               \  30 espacios con su lente
salud de exportadores (OTLP/      /
  Sentry) + Grafana URL           /
```

La punta nueva es **`GET /api/observation/overview`**. Devuelve un resumen pequeño. El detalle se sigue pidiendo a los endpoints existentes; el resumen solo dice qué hay, cómo está y dónde seguir.

### 3.1 Piezas de servidor

| Pieza | Ruta propuesta | Responsabilidad |
| --- | --- | --- |
| Lógica pura del informe | `apps/server/src/engine/observation/overview.ts` | Recibe censo, alertas, salud de exportadores y enlaces; devuelve el resumen. Sin base de datos ni peticiones. |
| Ruta | añadir en `apps/server/src/engine/observation/routes.ts` | Mismo middleware que el resto: sesión humana, empresa de la sesión, rol administrador. Acepta `window=24h|7d|30d` y `format=json|md`. |
| Enlaces de herramientas | función pequeña en el servidor | Construye URLs públicas permitidas (https, sin usuario, sin consulta) desde la configuración; nunca devuelve tokens. |
| Pruebas | `tests/observacion/overview.test.ts` | Composición sin datos, con datos, con fuente caída, prioridad de hallazgos y permisos. |

Para los enlaces se reutilizan las claves que ya existen: `GRAFANA_URL` y, si está, `SENTRY_ORG` y `SENTRY_PROJECT` para construir enlaces de Sentry. No se añaden claves nuevas hasta confirmar los datos del servidor. `GRAFANA_SERVICE_ACCOUNT_TOKEN`, `SENTRY_DSN` y `METRICS_TOKEN` se quedan en el servidor; el navegador no los ve.

### 3.2 Contrato de `/api/observation/overview`

Ejemplo de forma (valores ilustrativos; los reales vendrán de las fuentes):

```json
{
  "schemaVersion": 1,
  "generatedAt": "2026-12-24T12:00:00.000Z",
  "tenantId": "…",
  "period": { "from": "…", "until": "…" },
  "authority": "none",
  "state": "attention",
  "sources": [
    { "id": "census", "state": "ok", "observedAt": "…", "ref": "/api/observation/census" },
    { "id": "alerts", "state": "ok", "observedAt": "…", "ref": "/api/observation/alerts" },
    { "id": "exporters", "state": "unavailable", "observedAt": null, "ref": "/api/cognition-v2/telemetry-health" }
  ],
  "findings": [
    {
      "id": "alert:metodo-obsoleto",
      "severity": "warning",
      "title": "Métodos confirmados con revisión obsoleta",
      "summary": "2 métodos usados por turnos ya no están en la revisión vigente.",
      "evidence": { "ref": "/api/observation/alerts", "metric": "metodo-obsoleto", "value": 2, "threshold": 0 },
      "since": "…",
      "next": { "workspace": "entrenamiento", "label": "Ver entrenamiento" }
    }
  ],
  "connections": [
    { "id": "grafana", "state": "configured", "url": "https://…" },
    { "id": "sentry", "state": "disabled", "url": null },
    { "id": "github-actions", "state": "configured", "url": "https://…" }
  ],
  "workspaces": [
    { "id": "panorama", "state": "ready", "source": "census" },
    { "id": "rag", "state": "no-source", "source": null }
  ]
}
```

Estados:

- `state` del informe: `ok`, `attention`, `degraded`, `no-data`.
- `sources[].state`: `ok`, `no-data`, `unavailable`, `forbidden`.
- `connections[].state`: `configured`, `disabled`, `invalid`, `unknown`.
- `workspaces[].state`: `ready`, `partial`, `no-source`, `error`.

Reglas de honestidad:

- `no-data` es distinto de `ok` y de `unavailable`.
- Una fuente caída no borra las demás: el informe se muestra con lo que respondió y marca el hueco.
- Un enlace solo aparece si la URL configurada pasa la lista permitida. Si falta configuración, el espacio dice «sin configurar», no muestra un enlace roto.

### 3.3 Cómo se calcula la parte «inteligente»

Primero, determinista:

1. **Reutilizar alertas.** Los hallazgos parten de `evaluateAlerts` y sus reglas (`ALERT_RULES`). No se redefinen umbrales en la web ni en un segundo módulo.
2. **Añadir señales de salud.** Fuentes sin datos, exportadores desactivados o con cola bloqueada, último censo antiguo, informes diarios no generados. Son estados, no alertas nuevas de negocio.
3. **Ordenar.** Primero lo que requiere atención, después lo que falta por configurar y al final lo que está dentro del umbral.
4. **Comparar.** El resumen usa el periodo elegido (24 h, 7 días, 30 días) y muestra la fecha de cada fuente.
5. **Explicar.** Cada hallazgo usa frases cortas: qué pasa, por qué importa y qué espacio abrir. Sin adjetivos que los datos no sostienen.

Después, opcional y separado: un resumen en lenguaje natural con el Observer existente. Se mostrará con la etiqueta «interpretación no verificada · sin autoridad» y debajo irán siempre los hallazgos deterministas. Si el modelo falla o no está configurado, el informe sigue funcionando.

## 4. Mapa de los 30 espacios a datos reales

Leyenda: **Listo** = ya tiene fuente y componente; **Reutilizar** = el dato ya existe pero la vista debe cambiar; **Parcial** = hay una parte real; **Sin fuente** = falta definir de dónde sale.

### Trazas

| Espacio | Estado | Fuente real | Trabajo en la UX |
| --- | --- | --- | --- |
| Traza completa (`trazas`) | Listo | `/api/observation/turns`, `/turns/:id`, `/api/cognition-v2/turn-dossier` | Integrar en el informe; enlace directo desde un hallazgo. |
| Thoughts (`thoughts`) | Listo | `/api/observation/thoughts` | Mantener; enlazar nodo del grafo. |
| Contexto y snapshots (`contexto`) | Reutilizar | `TurnTrace.prompts` (segmentos, tokens, `turnContext`, omitidos) | Quitar «en construcción»; mostrar lo que ya trae la traza del turno. |
| Entregas y recibos (`entregas`) | Parcial | Censo `effects` y `cards` | Mostrar recibos y pendientes actuales; falta una consulta de entregas por tarjeta si se quiere el detalle de lease/fence/ack. |

### Cognición

| Espacio | Estado | Fuente real | Trabajo en la UX |
| --- | --- | --- | --- |
| Panorama cognitivo (`panorama`) | Listo | `/api/observation/census` | Es la entrada del informe; añadir navegación a lentes. |
| Agentes (`agentes`) | Listo | Censo `agents` | Mantener. |
| Informes (`informes`) | Listo | `/api/observation/reports`, `/reports/runs` | Mantener; añadir acceso a los informes diarios. |
| Cuaderno y métodos (`cuaderno`) | Listo | Censo `notebook` | Mantener. |
| Empresa en el tiempo (`evolucion`) | Listo | Censo `evolution`, `/snapshots` | Mantener. |
| Entrenamiento (`entrenamiento`) | Listo | Censo `learning` | Mantener; marcar estimación donde corresponda. |
| Consumo de modelos (`consumo`) | Listo | Censo `consumption`, `learning.consumption` | Mantener; decir «estimado» y «sin precios» cuando aplique. |
| Procedimientos (`procedimientos`) | Listo | `/api/observation/sops`, censo `procedures` | Mantener. |
| Fast (`fast`) | Listo | Censo `circuit.fast`, `personas` | Mantener. |
| Slow (`slow`) | Listo | Censo `slow`, `/api/observation/slow/:jobId`, `/api/cognition-v2/journey` | Mantener. |
| JEV (`jev`) | Listo | `/api/observation/jev`, `/slow/:jobId` | Mantener. |
| Tarjetas (`tarjetas`) | Listo | Censo `cards` | Mantener. |
| RAG (`rag`) | Sin fuente | — | No hay endpoint de consultas recuperadas y descartes. Definir fuente antes de pintar datos. |
| Grafo (`grafo`) | Listo | `/api/observation/graph/:id`, censo `graph`, `attention` | Mantener. |
| Memoria (`memoria`) | Listo | Censo `memory` | Mantener. |

### Plataforma

| Espacio | Estado | Fuente real | Trabajo en la UX |
| --- | --- | --- | --- |
| Código (`codigo`) | Listo (enlace) | GitHub Actions (`observe-code.yml`) | Mantener enlace; leer el informe dentro exige token de solo lectura en el servidor. |
| Fábrica de integraciones (`integraciones`) | Sin fuente | Contrato en `infra/observability/FABRICA-INTEGRACIONES.md` | Mostrar el embudo como «sin fuente», nunca como cero. |
| Kernel (`kernel`) | Listo | Censo `circuit.kernel`, `operations` | Mantener. |
| Bus de eventos (`bus`) | Listo | `/api/observation/bus`, `/events/:id/chain` | Mantener. |
| Métricas y SLO (`metricas`) | Listo + enlaces | `/metrics`, salud de exportadores, `GRAFANA_URL` | Mostrar estado OTLP/Sentry y botón a Grafana; leer series dentro exige consulta permitida al Prometheus. |
| Alertas y readiness (`alertas`) | Listo + parcial | `/api/observation/alerts`; readiness del servidor | Mantener alertas; readiness se alimenta de datos del servidor, no de valores inventados. |

### Seguridad

| Espacio | Estado | Fuente real | Trabajo en la UX |
| --- | --- | --- | --- |
| Aislamiento y RLS (`rls`) | Sin fuente | — | Necesita endpoint de evidencia de pruebas de aislamiento. |
| Secretos y egress (`egress`) | Parcial | Estados de exportadores y JEV `egress` | Mostrar estados reales; permisos, cuotas y caducidad necesitan fuente propia y nunca valores de secretos. |
| Auditoría y cumplimiento (`auditoria`) | Sin fuente | — | Necesita endpoint de lectura de cadena de auditoría y verificación. |

Resumen: 24 espacios con fuente real, 2 parciales y 4 sin fuente (`rag`, `integraciones`, `rls`, `auditoria`). Además, `contexto` deja de ser «en construcción» porque el dato ya está en la traza.

## 5. Cambios en la interfaz web

Solo se toca `apps/web/src/workspaces/observability-v1/`, `apps/web/src/api/observation.ts`, `apps/web/src/product/observation/` y las pruebas de esa área. El resto de la web no se toca.

1. **Nuevo espacio inicial «Informe».** Aparece el primero, dentro de un grupo «Hoy». Mantiene los ids actuales para no romper preferencias guardadas (`agntia_obs_nav_v1`).
2. **Componente `OverviewPanel.tsx`.** Pinta:
   - cabecera con estado, periodo y hora de cada fuente;
   - hallazgos ordenados, con severidad, explicación, evidencia y botón al espacio relacionado;
   - tira de conexiones: Grafana, Sentry, GitHub Actions y exportadores, con su estado real;
   - índice de espacios: listos, parciales y sin fuente.
3. **Nuevo `overview` en `observability.ts` y validador en `product/observation/`.** Mismo estilo estricto de validación que `inspectTrace`, `inspectAlerts` e `inspectReport`. Si el contrato no cuadra, se muestra «no verificable».
4. **Registro de espacios.** Un mapa `id → { componente, fuente, estado }` en un solo sitio. Así el menú, el progreso («X conectados») y el informe usan la misma verdad. Hoy el progreso dice «24 conectados · 6 en construcción» con números escritos a mano.
5. **Estados por espacio.** Cargando, sin permiso, sin datos, no disponible, sin fuente. El espacio sin fuente explica qué falta y no pinta tablas vacías como si fueran cero.
6. **Sesión demo.** Se conserva solo si se quiere enseñar la estructura, siempre etiquetada como demo. La sesión real nunca usa lorem ipsum.
7. **Deep link.** `?obs=panorama` o equivalente abre un espacio concreto. Los hallazgos y enlaces externos usan este formato.
8. **Diseño visual.** Se conserva la hoja `observability.css`, la navegación, el panel dividido, la paleta de comandos y los atajos. El cambio es de datos y jerarquía, no de rehacer el armazón.

## 6. Grafana, Prometheus y Sentry reales

### 6.1 Lo que ya existe

- `/metrics` expone Prometheus con `METRICS_TOKEN`.
- El dashboard está en `infra/observability/grafana/agntia-observabilidad.json`; las reglas están en `infra/observability/prometheus/agntia-alertas.yml`.
- El exportador OTLP envía `agente.kernel.stage.duration` si `AGENTE_OTEL_ENABLED=true`.
- El exportador Sentry envía errores técnicos mínimos si `AGENTE_SENTRY_ENABLED=true` y hay `SENTRY_DSN`.
- `/api/cognition-v2/telemetry-health` dice el estado de ambos exportadores, sin certificar que el proveedor los haya ingerido.
- `GRAFANA_URL`, `GRAFANA_SERVICE_ACCOUNT_TOKEN`, `GRAFANA_CLOUD_TOKEN`, `SENTRY_ORG` y `SENTRY_PROJECT` ya aparecen en la configuración y las sondas del proyecto.

### 6.2 Cómo llega a la UX

- **Push:** la aplicación sigue enviando métricas a Prometheus/Grafana y errores a Sentry como hasta ahora. No se añade otro exportador.
- **Salud:** el informe lee `/metrics` y `telemetry-health` en el servidor; muestra si los exportadores están configurados, bloqueados o desactivados. Esto es estado técnico del proceso, no de toda la empresa.
- **Enlaces:** la UX construye botones a Grafana y Sentry con `GRAFANA_URL` y `SENTRY_ORG`/`SENTRY_PROJECT`. Solo URLs base permitidas. Los tokens no salen del servidor.
- **Lectura dentro de la app (fase posterior):** si se quiere ver una gráfica de Grafana o la lista de incidencias de Sentry sin salir, se hace con un adaptador de servidor de solo lectura, con lista de consultas permitidas, caché corta y permisos de administrador. No se concede un proxy libre ni se exponen credenciales.
- **Incrustar Grafana:** solo tiene sentido si Grafana permite iframe y la CSP de la web lo admite. Primero se usan enlaces; incrustar es una decisión aparte.

Requisito de seguridad: las URLs de enlaces se validan como https, sin usuario ni contraseña, sin consulta ni fragmento. Si `GRAFANA_URL` no está, el espacio de métricas muestra «Grafana sin configurar».

## 7. Orden de trabajo

| Fase | Qué se hace | Cómo se acepta |
| --- | --- | --- |
| 1. Punta de datos | Crear `overview.ts`, ruta `/api/observation/overview` y pruebas. Sin cambios de UI. | Pruebas de composición y permisos pasan; `curl` autenticado devuelve el resumen; sin sesión o sin ser administrador devuelve 401/403. |
| 2. Informe en la UX | `OverviewPanel`, cliente y validador; pasa a ser el espacio inicial; registro de espacios; sesión real sin lorem. | Typecheck y build; en sesión real se ven los hallazgos y las fuentes; una fuente caída se muestra como tal. |
| 3. Conexiones | Tira de Grafana, Sentry, GitHub Actions y exportadores; enlaces validados. | Con URL configurada aparece el enlace; sin ella, «sin configurar»; ningún token en la respuesta ni en el HTML. |
| 4. Espacios parciales | `contexto` desde la traza; `entregas` y `egress` con la parte que ya existe. | Cada vista usa una fuente real y muestra lo que falta sin inventar. |
| 5. Fuentes nuevas | Endpoints de solo lectura para `rag`, `rls`, `auditoria` y detalle de `entregas`; lectura opcional de Grafana/Sentry. | Cada endpoint nace con su prueba, permiso de administrador y contrato documentado. |
| 6. Resumen con modelo (opcional) | Texto en lenguaje natural con el Observer, separado de los hallazgos. | El informe funciona igual con el modelo apagado; la etiqueta «interpretación no verificada» es visible. |

La fase 1 se puede hacer sin datos del servidor. Las fases 3 y 5 necesitan saber qué hay realmente desplegado: URL de Grafana, si permite incrustar, proyecto de Sentry, si Prometheus es accesible desde el servidor y qué claves existen.

## 8. Riesgos y controles

- **Romper la web fuera de observabilidad:** todo el cambio queda en `observability-v1` y su cliente de API. Nada de shell, login ni otras apps.
- **Inventar datos:** estados explícitos y pruebas con fuentes vacías, caídas y prohibidas.
- **Duplicar reglas:** los hallazgos usan las reglas de alerta existentes; las nuevas señales son de salud y se justifican una por una.
- **Exponer secretos o datos privados:** solo URLs públicas y metadatos; revisión en pruebas de que la respuesta no contiene tokens ni texto de conversación.
- **Confundir exportación con entrega:** «exportado» no significa «recibido por Grafana o Sentry»; la UI lo dice con esas palabras.
- **Volver a tocar la web sin control:** cada fase toca un conjunto corto de ficheros y se comprueba con typecheck, build y las pruebas de observación. Sin despliegue ni merge.
