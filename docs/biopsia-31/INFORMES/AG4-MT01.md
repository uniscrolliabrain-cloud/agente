# AG4 / MT01 — Outcome, claims y errores inciertos

**PARCIAL — implementación real.** Base campaña bd700a7e8e11d633ae3eaada9eca62ca020fcc6d; inicio rama propia 25d5cf5673161941278c7a62c391652e1790cdd2; final 2c574e5742e9e594964e015abeb7367a245a4a46. [Diff](https://github.com/uniscrolliabrain-cloud/agente/compare/25d5cf5673161941278c7a62c391652e1790cdd2...2c574e5742e9e594964e015abeb7367a245a4a46). Solo biopsia-31-ag4 para código; este informe en central.

## Fuentes y recuperación
Leídas instrucciones centrales README, ADDENDUM REV3, CONTEXTO, PROTOCOLO, PROPIEDAD, ARQUEOLOGIA, DESBLOQUEO, CONVERGENCIA, plantilla y AG4/PROMPT/MT01–03. Se recuperaron los 30 blobs de informes en biopsia-30-v2 en lotes, BIO-22 sigue plantilla; 29 entregados parciales. Se revisaron extractos de hallazgos y diagnóstico, no se acredita lectura exhaustiva línea a línea de los 29 por truncamiento de herramienta. Referencias focales BIO-03/04/18/21/23/24/25/26/27. Se reconsultará BIO-22 en MT02. Leídos extractos de reconciliación, anexo y plan arqueológicos 11 dic. Informe reciente no localizado según mapa central; no se repitió arqueología. 328bdf5e (plano/b01-resto) YA_PRESENTE según comparación central, confirmado R12 en worker.ts: escritura runMeta protegida y slot activo liberado; S23 no reevaluado íntegramente (NO_EVALUADO). 9523dbba YA_PRESENTE por ascendencia central, no se importan recibos cognitivos ajenos. Executor ya usa runtimeFailureDisposition y no compensa tras incertidumbre: YA_PRESENTE, conservar. No cherry-pick ni merge.

## Cambios e invariantes
- [891dcbb](https://github.com/uniscrolliabrain-cloud/agente/commit/891dcbbd8770ab0e31927e713cfdc976706fc6bd) outcome.ts: hasExplicitUncertainty reconoce code outcome_unknown/outcome_accepted, outcomeUnknown, declaración accepted/unknown, RuntimeStepFailure reconcile; clase añade code y outcomeUnknown compatibles con consumidores legacy. Un retry_safe solo procede de RuntimeStepFailure no contradictorio.
- [a8c1345](https://github.com/uniscrolliabrain-cloud/agente/commit/a8c1345fa33f3b7dca24df00f743b1d2b7943070) retry.ts: incertidumbre prevalece sobre HTTP 5xx/timeout y sobre predicado personalizado. No elimina retry de lecturas transitorias sin marca de efecto.
- [07f3b37](https://github.com/uniscrolliabrain-cloud/agente/commit/07f3b373d29d9ec15e00f29a007d940a9359844e) capability-runner.ts: runWithResult transforma errores no clasificados en RuntimeStepFailure reconcile, conserva retry_safe probado por claim. Protege consumidor opcional procedure incluso antes de cambio AG3 por code outcome_unknown; conservador también para errores de autorización predispatch no tipados. No cambia claim id ni reenvía.
- [efa3dbd](https://github.com/uniscrolliabrain-cloud/agente/commit/efa3dbd3ab933bedf0c27cd7ce6dbd439393f5da) sop-executor.ts: optional no traga incertidumbre explícita; reprogramación busy requiere runtime retry_safe además del texto de error. Se conserva tolerancia histórica de lecturas opcionales.
- [dbf7487](https://github.com/uniscrolliabrain-cloud/agente/commit/dbf7487226819fc53d2789626c1d828ba1b1e4b9) code-run.ts: HTTP genérico no demuestra rechazo previo, solo combinación status/código de ramas prelaunch comprobadas en code/bridge.ts; 500, conflicto de request y respuestas no clasificadas quedan unknown. Confirmación de lanzamiento no es confirmación de trabajo; code_await conserva semántica.
- [a19b090](https://github.com/uniscrolliabrain-cloud/agente/commit/a19b09092414876b2ee47d52be8c8d9182dbcbc0) worker.ts: error explícitamente incierto prevalece sobre abort/timeout al decidir requeue; CAS terminal failed con state.reconciliationRequired y razón, sin reencolar. No se toca tarea si perdió lease.
- [fd9e847](https://github.com/uniscrolliabrain-cloud/agente/commit/fd9e847ca9cfed97ada3a4869ba9d664a5954471) dead-letter.ts: resetForRequeue rechaza tarea marcada reconciliationRequired; nuevo taskId implicaría nuevas identidades de claims. No se acredita cobertura de otros caminos de requeue externos.
- [b5d11c2](https://github.com/uniscrolliabrain-cloud/agente/commit/b5d11c23126c453ee8db7ccc6f88b09fa0815ecb) prueba focal ag4-mt01-outcome.test.ts: cuatro tests node:test, fakes HTTP sin red: incertidumbre domina retry; clase compatible con code; 500/busy/conflict; DLQ guard.
- [33068c8](https://github.com/uniscrolliabrain-cloud/agente/commit/33068c82a60bd5e655a797eddcc12d8e0b8173d2) classifyAdapterResult: code outcome_accepted contradictorio no puede confirmar.
- [2c574e5](https://github.com/uniscrolliabrain-cloud/agente/commit/2c574e5742e9e594964e015abeb7367a245a4a46) worker: proyección de run failed aunque abort si incertidumbre explícita.
Verificación remota compare: diez commits, ocho archivos dentro de propiedad; no merge/despliegue/efecto real.

## Contratos y coordinación
AG3 propietario authority/procedure.ts: hunk exacto, sin edición aquí:
```diff
+import { runtimeFailureDisposition } from "../execution/outcome.ts";
@@
-const uncertain = (error: unknown) => (error as { code?: unknown } | null)?.code === "outcome_unknown";
+const uncertain = (error: unknown) => runtimeFailureDisposition(error) !== "retry_safe";
```
Aplicar después del contrato outcome; fallo opcional solo se omite si evidencia explícita de no efecto. Para lectura opcional, introducir error typed de no efecto solo donde se acredite que no existe efecto; no tratar todo error como skippable. Prueba: optional accepted/unknown/genérico no avanza checkpoint; retry_safe permite skipped; required falla siempre. Operaciones: AG3 debe distinguir skipped de receipt y no marcar all-skipped succeeded. No sustituir Gate, no modificar service/app.

## Pruebas y residuales
Pruebas escritas, NO EJECUTADAS: acceso API GitHub, no terminal del repo/CI invocado. Pendiente typecheck y suite focal del fichero añadido, worker/lease/abort y SOP v1/v2 con claims reales en fixture, sin proveedores. El primer intento API se rechazó por argumento extra, se corrigió antes de escribir. No hay certificación.
MT02: presupuesto real de intentos/lease recovery, guard final de timeout, code_await (decide/cancel y status terminal incierto), checkpoints; reconsultar BIO-22 y mapa histórico. Pendiente fencing de timeout en handlers legacy que ignoran signal, recovery de claims ambiguos al perder lease antes de marcar tarea, bloqueo de otros caminos de retry/manual y reconciliador explícito. Priorizar contratos existentes, no duplicar infraestructura. C8/Stripe en MT02/03 conforme REV3. No se declara resuelto todo MT01.
