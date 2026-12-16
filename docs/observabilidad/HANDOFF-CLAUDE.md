# HANDOFF — Observabilidad integral AgntiaPro

Fecha: 2026-12-15. Entrega para Claude Code. No reiniciar ni prolongar artificialmente la campaña.

## Localización y estado
- Repositorio: uniscrolliabrain-cloud/agente.
- Rama original: campaign/observabilidad-operativa.
- Rama de convergencia: campaign/observabilidad-operativa-convergencia.
- PR abierto en borrador: https://github.com/uniscrolliabrain-cloud/agente/pull/122
- SHA candidato: 6c67fe88324d447411b9505e696efc963a0885dd.
- Handoffs Claude recuperados: db93f31f (evolución, métodos, consumo, efectos, recorrido, avisos) y 329f6d60 (bus, causalidad, Slow, JEV, thoughts y grafo). Segundo integrado por merge d7879006, preservando los diez archivos originales.
- PR sin conflictos en última consulta. No fusionado ni desplegado. La publicación de este documento en main es exclusivamente documental.

## Trabajo realizado

### Automatización y entrega diaria
Workflows .github/workflows/observatorio.yml, observatorio-vigilancia.yml y sonda-chat.yml.
- Cron observatorio 03:17 UTC; vigilante 06:37 UTC; sonda simple horaria :23 condicionada a habilitación explícita. Certificación por push de rama de entrega conservada.
- Comparación con fecha anterior estricta, reintentos de publicación, señalización de informes ausentes. Avisos mediante issue de GitHub conservados.
- Rama observatorio: docs/observabilidad/AAAA-MM-DD/ con informes, 00-resumen-ejecutivo.md, ALERTAS.md, direccion.json; índice README.md, ULTIMO-INFORME.md y ALERTAS.md en raíz de docs/observabilidad. Mantener compatibilidad con informes/ histórico.
- Objetivo: entrega centralizada antes de las 09:00 sin lanzamiento manual.
- scripts/observe/direccion.ts: resumen ejecutivo, gates, tests, campañas, convergencias, código, producción, empresas, métodos, consumo, recibos, seguridad, infraestructura, repos hijos, circuito y prioridades P0/P1. No ejecuta operaciones ni sustituye Kernel.

### Repos hijos
scripts/observe/repos-hijos.ts: inventario read-only de agntia-ciberseguridad, agntia-iamotion, agntia-webstudio, agntia-clientes, agntia-branding, agntia-video, agntia-marketing, agntia-redes, agntia-ventas, agntia-coder. Los diez fueron accesibles durante la comprobación inicial. Captura rama, SHA, PR, CI del SHA, releases, artefactos en padre, digests y evidencia de instaladores. Composio/APIs debe observarse transversalmente en padre. Pendiente comparación exacta release/pin/artefacto/instalación/recibo y alcance real del inventario.

### Instalaciones
apps/server/src/capability-installations.ts, app.ts, engine/observation/capabilities.ts: conservar pin confiable y conectar registro efectivo de bootstrap al censo, identificador, versión, origen, digest completo de contrato/manifiesto/artefacto y ejecutor. Informe instalaciones-runtime.md/json. Distinguir desarrollado, construido, fijado, instalado, conectado, autorizado, ejecutado con recibo. Pendiente paridad API/worker y prueba real por capacidad.

### Sondas
scripts/observe/chat-sonda.ts, recorrido-sonda.ts, engine/observation/trace.ts y workflow de sondas.
- Correlación exacta threadId/runId, RUN_STARTED/RUN_FINISHED, recibo durable, persona; empresa/persona explícitas en automatización y recorrido avanzado; método y revisión esperados, documento y revisión, marcadores de respuesta. Fallo de recorrido implica exit distinto de cero.
- Pendiente ejecutar fixture autorizado real con contexto transversal definitivo y verificar contrato de navegación. Método recibido no prueba aprendizaje autónomo; fuente presente en prompt no prueba citación. Revisar aislamiento de fixture, persistencia de enseñanza y comprobación de respuesta posterior.

### Evolución empresarial, métodos y efectos
- Preservar snapshots canónicos de Claude; notebook.ts expone metadatos de revisiones. scripts/observe/lib/notebook-delta.ts compara altas/cambios/ausencias, sin inventar baseline. Informe empresa-evolucion.md/json. Evitar duplicidad con snapshots canónicos; no es certificación C9.
- learning.ts canónico: métodos usados, revisiones, frecuencia y obsolescencia.
- effects.ts canónico: recibos confirmados, aceptados sin confirmar, pendientes, sin efecto e inciertos. Informe consumo-recibos.md/json consume lentes canónicas. No repetir automáticamente efectos inciertos.
- runtime-informes.ts recoge censos y proyecta informes; requiere cobertura explícita de tenants, distingue ausencia de fuente y cero registros.

### Consumo declarado
provider.ts, runtime.ts, slow.ts, engine/observation/learning.ts y nuevo provider-usage.ts: captura usage terminal SDK, tokens entrada/salida declarados, proveedor, modelo configurado, tenant, carril Fast/Slow, persona Fast, correlación, persistencia y cobertura. Separar estimaciones históricas, tokens declarados, coste estimado y factura. No inventar cero. Pendiente atribución Slow, clasificadores/legacy, pruebas por proveedor, tarifas y conciliación real. Revisar latencia y semántica de persistencia (no comprometer Fast ni autorización).

### Circuito determinista
Handoff 329f6d60 íntegro. runtime-informes.ts genera circuito-determinista.md/json con bus, consumidores, retrasos, cartas muertas/reintentos, JEV, thoughts y capas de grafo; son totales observados, no incrementos diarios ni causalidad certificada. Integrado en resumen, dirección y vigilante; P0 para revisar cartas muertas, sin reenvío automático.

### Infraestructura
scripts/observe/infra-observabilidad.ts: scrape acotado HTTPS de /metrics, timeout, tamaño limitado, sin redirecciones, allowlist de nombres y agregación sin etiquetas crudas; NO_DATA/PARTIAL/OBSERVED. Informe infra-observabilidad.md/json. Compose Grafana/Prometheus con localhost y volúmenes persistentes; reglas de API caída y exportadores inválidos/bloqueados. Entrega efectiva Grafana/Sentry/OTLP no verificada.

### Fiabilidad
dependencias.ts: auditoría ausente no equivale a cero vulnerabilidades. tests-salud.ts: resumen TAP incompleto no equivale a éxito. resumen.ts y direccion.ts reflejan falta de evidencia, cobertura parcial, informes ausentes. Vigilante incluye nuevos documentos.
tests/observacion/informes-diarios.test.ts: cuatro tests nuevos (auditoría ausente, TAP truncado/completo, salida pública sin datos privados y generación ejecutiva, delta sin baseline). Escritos, no acreditados todavía.

## Infraestructura consultada realmente
Composio permitió acceso a GitHub, Doppler y Fly.io.
- Doppler proyecto agntiapro, config dev_campaign_transversal_leads_ia accesible; prd denegado por permisos del token conectado. No leídos valores ni modificados secretos.
- GitHub inventario 15 secretos: existen DOPPLER_TOKEN, FLY_API_TOKEN, GRAFANA_CLOUD_TOKEN, GRAFANA_SERVICE_ACCOUNT_TOKEN, GRAFANA_URL, SENTRY_AUTH_TOKEN, SENTRY_DSN, entre otros. No aparecen AGNTIA_API_URL, AGNTIA_OBS_EMAIL, AGNTIA_OBS_PASSWORD, AGNTIA_CHILDREN_TOKEN, METRICS_TOKEN. Variables DOPPLER_PROJECT=agntiapro, DOPPLER_CONFIG=prd. Entorno production sin secretos propios registrados. Esto no acredita validez de valores existentes.
- Fly: agntiapro-api iniciada en fra; agntiapro-worker estaba detenido, Alfonso pulsó Restart y se verificó started; máquina Agntia Code iniciada en ams. No acredita salud interna, conexión DB o procesamiento. Manifiesto API declara worker embebido; revisar leases y paridad antes de alterar topología. No reinicios adicionales ni despliegue por nuestra parte.

## Seguridad de publicación (bloqueo crítico)
GitHub confirma que agente es público. Ramas, issues y artefactos Actions no son privados. Workflows modificados para bloquear credenciales de observación y sondas en destino público; runtime-informes exige AGNTIA_OBS_PRIVATE_OUTPUT=1 y AGNTIA_OBS_TENANTS explícitos. Separar informes técnicos publicables y empresariales detallados en destino privado autorizado; conservar consulta desde mega-app Ciberseguridad. No cambiar visibilidad del repositorio ni publicar datos privados sin autorización. Revisar también informes históricos y redacción de errores; no copiar secretos ni credenciales del fundador. No relajar protecciones para conseguir un verde artificial.
Variables de sondas: AGNTIA_PROBE_ENABLED, AGNTIA_PROBE_TENANT, AGNTIA_PROBE_PERSONA.

## Certificación y cierre
- CI de commits previos: typecheck general/frontend/browser worker PASS; PostgreSQL RLS, transacciones cognitivas y bus durable PASS.
- SHA 6c67fe88: instalación dependencias, frontend, worker y prueba de aislamiento de registros PASS en última consulta; resto aún en ejecución. No declarar campaña certificada.
- CI: https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49678693933
- RLS: https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49678693902
- Certificación: https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49678687567
- Nuevos commits cancelan certificaciones anteriores: estabilizar SHA antes de acreditar.

## Mandato para Claude
1. Recuperar PR #122, no reconstruir ni crear campaña paralela. Revisar diff y resultados actuales.
2. Ejecutar localmente pruebas específicas y scripts nuevos; revisar contratos JSON/censos, workflows YAML/shell, typecheck real de scripts, errores de red, cobertura y no publicación privada. Corregir fallos demostrados. Revisar redundancias con snapshots y lentes canónicas.
3. Certificar código y fusionar cuando sea apto. Resolver acceso autorizado Doppler prd y destino privado; no reutilizar token dev o credenciales de fundador.
4. Provisionar usuario dedicado, token lectura hijos y METRICS_TOKEN; configurar OBSERVATION_METRICS_REFRESH_MINUTES=15, OBSERVATION_DAILY_REPORTS con IDs válidos, opcional OBSERVATION_MODEL_PRICES y exportadores. Verificar procesos activos y despliegue efectivo.
5. Acreditar entrega diaria real y notificaciones. Objetivo del fundador: cada mañana antes de las 09:00, informe centralizado, fiable y accionable. No prolongar con macroturnos administrativos.

Referencia de configuración: docs/observabilidad/README.md en rama de convergencia. Todos los cambios ejecutables y commits están en el PR. Este documento no contiene valores de secretos.
