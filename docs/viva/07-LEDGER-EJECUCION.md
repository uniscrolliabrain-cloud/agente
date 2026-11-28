# VIVA 07 — Ledger de ejecución
Baseline ffb10b943a9550a483124969f861d2347ffea944. 12 planes publicados. G0 remoto disponible, worktree completo y dependencias no verificados. G1 focal parcial. G2 planes publicados. G3–G5 pendientes.
## VIVA02 P1
hooks.ts copiaba ...observation, permitiendo propiedades extra por tipado estructural. Proyección explícita de seis campos permitidos, preserva sincronía por consumidores existentes. Commit 90452625b6aa57d760466fbe56021b163f467d16. Test de extras y aislamiento de sinks 9aff0f6a5abcc32b9c057a43ce01e38c2dbf9cd0. IMPLEMENTED, tests escritos no ejecutados en repo. No garantiza sanitización de valores de campos permitidos. OTel exporter inspeccionado: interfaz vacía, no integración real. No afirmar proveedor activo.
## Estados reconciliados — turno 09/16
Baseline común ffb10b943a9550a483124969f861d2347ffea944; main observado 7048c9b8d699c589c808e9a8c2daf5d1e09f6320. Comparación remota de las 12 ramas: todas divergentes, un commit detrás de main. No implica merge limpio ni worktree verificado.
| VIVA | Rama | Commits por delante antes de esta actualización | Estado |
|---|---|---:|---|
|01|viva/01-baseline|11|PARTIAL coordinación|
|02|viva/02-observability|5|PARTIAL hooks, batch sink y tests|
|03|viva/03-cognitive-evidence|5|PARTIAL prompts, turn-evidence y tests|
|04|viva/04-slow-observer|2|PARTIAL diagnostic-session|
|05|viva/05-fast-agents|2|PARTIAL conversation-profile|
|06|viva/06-owner-compiler|2|PARTIAL tenant cache|
|07|viva/07-domains|2|PARTIAL ontology-instance-validation|
|08|viva/08-propagation|2|PARTIAL projector|
|09|viva/09-sop-factory|2|PARTIAL sop-executor|
|10|viva/10-verticals|2|PARTIAL sdk-adapter|
|11|viva/11-served-views|2|PARTIAL workspace-adapter|
|12|viva/12-dogfooding|2|PARTIAL api client|
G0 remoto verificado; G0 local pendiente. G1 parcial; G2 planes existentes, contratos focales por resolver; G3–G5 pendientes. Ninguna rama certificada. No pruebas ejecutadas en esta pasada.
## Coordinación de implementación
02 posee bootstrap de telemetría; 03 evidencia de turno; 04 consumidor diagnóstico sin autoridad; 05 perfil conversacional sin permisos; 06 identidad y compilación; 07 semántica y registro efectivo; 08 proyecciones; 09 ejecución SOP; 10 adaptadores; 11 contrato de vistas y clon UI Lab; 12 transporte y composición web. Los cambios en app.ts, config.ts, dependencias y contratos compartidos requieren revisión de consumidores y reconciliación explícita, no sobrescritura entre ramas.
Antes de cada escritura: verificar ref, blob SHA, imports, consumidores y diff previsto. Tras escritura: releer blob y registrar commit. Las pruebas escritas no equivalen a pruebas aprobadas. No cambiar main, DB real, credenciales, despliegues ni proveedores live. No desactivar gates RLS. Preservar UI Lab original y configuración histórica. Inventario exacto de 18 y roster son bloqueos focales, no licencia para inventarlos.
Entrega a Codex: baseline ejecutable, integración de ramas, typecheck, build, gate, gate:cognition-v2, infra:readiness, verify:slice y pruebas focales; registrar resultados y regresiones antes de solicitar incorporación a main.

## Cierre de macropasadas — turno 16/16
Estado: IMPLEMENTATION_INCOMPLETE / NOT_READY_FOR_CERTIFICATION.
| Rama | Commits segunda pasada (prefijos) | Pendiente funcional |
|---|---|---|
|01|69e7d29b|Reconciliación e integración efectiva|
|02|f55cdc50,770e18c7|OTel, Grafana, Sentry, lifecycle API/workers|
|03|e9e951b7,51e9e70c|Expediente integral, productores y pruebas receipt|
|04|8af519bd,b2055a66|Gemini independiente, corpus, sesiones y aplicación privada|
|05|3cc7aec7|Roster, selección autorizada y wiring Fast/Equipo|
|06|ed68b3d8|Manifest, dry-run, compilación persistente y reconciliación|
|07|e3a8931a|Instancias semánticas y dominios compilados|
|08|cc44f14d|Activación tenant, replay y evidencia transversal|
|09|599bd9f3|Arquitecturas cognitivas y empresariales, SOP factory, composición y learning|
|10|Sin commit adicional|Paridad SDK, integración gobernada y receipts|
|11|8d5c0de2|Inventario exacto 18, clon UI Lab y Views reales|
|12|4ff697c7|Dogfooding real, wiring, aislamiento y rollback|
VIVA09: conservar Trans00–07; reutilizar mecanismos cognitivos, no crear motor paralelo. Patrones elementales y compuestos, versionados, propuestas de improvisación y refinamiento mediante learning gobernado. Taxonomía C01–C20 exploratoria, no aprobada como contrato.
No se ha ejecutado typecheck, build ni tests. No se ha realizado merge transversal. Los commits focales no constituyen entrega operativa. Codex debe recibir código completo para testing; no declarar ese requisito satisfecho. No tocar main, producción, credenciales ni RLS. Revisar blobs y contratos de los parches antes de integrar.
