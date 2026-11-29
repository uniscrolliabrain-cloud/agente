# VIVA — entrega a Codex, macroturno 31
Estado: IMPLEMENTATION_INCOMPLETE / NOT_READY_FOR_CERTIFICATION.
No tests ejecutados en esta fase, no merge a main, no despliegue ni proveedores live. No confundir existencia de código con funcionamiento. Leer 00-PROTOCOLO-CANONICO, 01-VISION-CONCEPTUAL, 02-DISTRIBUCION-CONCEPTUAL, 05-CONTRASTE-OBJETIVO-CODIGO, planes 06 y handoffs 08 de cada rama antes de editar.

## Inventario remoto observado antes de este commit
Todas las ramas están un commit detrás de main. Ahead: 01-baseline 15; 02-observability 17; 03-cognitive-evidence 9; 04-slow-observer 16; 05-fast-agents 7; 06-owner-compiler 10; 07-domains 9; 08-propagation 6; 09-sop-factory 10; 10-verticals 4; 11-served-views 6; 12-dogfooding 6. Prefijo viva/. Capturar SHA de cada HEAD al comenzar; no asumir que las refs permanecen inmóviles.

## Integración
Crear rama de integración desde main actual, preservar sus cambios narrativos de Juan y no importar configuración histórica clientes/agntia como empresa real. Integrar 01,02,03,04,05,06,07,08,09,10,11,12 con gates incrementales. No usar ours/theirs indiscriminadamente. Colisiones comprobadas por rutas compartidas:
- 01/02 docs/viva/08-HANDOFF-CODEX.md: conservar ambos documentos con nombres distintos.
- 03/05 apps/server/src/engine/cognition/v2/runtime.ts: conservar TurnEvidenceReader y perfil autorizado, comprobar replay y revocación.
- 04/05 apps/server/src/app.ts: conservar binding Observer y registro de personas.
- 07/09 apps/server/src/engine/service.ts: conservar resolver estricto de bundles, CapabilityRunner y PatternCatalog/Compiler.
Estas son superficies compartidas, no conflictos de merge comprobados.

## Pendientes de implementación (no solo tests)
02: certificar OTLP, Grafana, Sentry, cancelación, métricas de pérdidas, partial success.
03: expediente autorizado con contenido humano/LAIA, propuestas Slow, decisiones kernel, bus, grafo y vistas; actualmente metadata y receipt parcial.
04: consentimiento administrado, contabilidad terminal, corpus autorizado, conversación persistente y app independiente; revalidación posterior d5278500.
05: vincular replay a perfil y revisión autorizada, reconciliar roster real, no otorgar permisos por personalidad.
06: aprovisionamiento idempotente de owner existente, sin duplicar identidad OAuth ni alterar membresía primaria; bundle empresarial y asignaciones explícitas, comprobar concurrencia.
07: escritor gobernado de capability-bundles, revisión ontológica, todos los caminos de ejecución y revocación; no activar modo estricto antes de disponer de bundles válidos.
08: comprobar atomicidad proyección/edges, revocación transitiva, aislamiento y evidencia.
09: compilador inactivo conectado a AgentService; aprobación/publicación y ejecución por motor existente, persistencia de revisiones, compatibilidad de SOPs históricos; no ampliar enum de tools sin contrato.
10: SDK hijo y relay existentes, verificar semántica de delegación y wiring CapabilityRunner, no retry ciego ni live.
11: inventario exacto y clon de 18 workspaces en UI Lab sin tocar demo; conexión real y paridad visual, invalidación de vistas en cambio de sesión.
12: traslado del clon a web, recorrido owner real autorizado, aislamiento demo/live, invalidación de cachés y respuestas.

## Gates
Capturar baseline con Node >=22.6 y pnpm fijado por package.json, instalación frozen-lockfile. Ejecutar typecheck, tests focales por rama, build web/UI Lab, pnpm test, pnpm gate, pnpm verify:slice, pnpm audit:idempotency, pnpm infra:readiness según scripts existentes. Usar DB temporal, red desactivada, credenciales sintéticas. Registrar comandos, exit codes, regresiones, skips y rollback. Verificar exportaciones e imports, contratos de runtime, rutas y migraciones. No considerar smoke sample prueba de empresa real. No relajar RLS ni autorizar proveedores para pasar gates. G0 refs, G1 evidencia, G2 contrato, G3 focal, G4 integración, G5 certificación. Main y despliegue requieren autorización posterior del owner.
