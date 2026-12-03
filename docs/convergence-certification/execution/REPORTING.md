# Coreografía de reports y reloj humano

Sin horarios configurados por el founder: usar disparadores por dependencia, al cierre de fase y antes de barreras C07/C08 y C11. No inventar horas ni automatizaciones. Si se establecen horarios, registrar zona IANA explícita, UTC, cutoff, deadline, tolerancia, capacidad, presupuesto, política de retraso y duplicado. Un report de hora fija es snapshot real, no obligación de terminar. WAITING_DEPENDENCY si falta entrada; publicar parcial y continuar trabajo seguro. Consolidar decisiones para el founder, no cada microturno.

Cada report conserva instrucciones y rellena cabecera YAML:
```yaml
report_id: null
campaign_id: convergence-certification
choreography_id: null
run_id: null
checkpoint_id: null
scheduled_at: null
cutoff_at: null
observed_at: null
published_at: null
status: NOT_STARTED
design_revision: null
repository: uniscrolliabrain-cloud/agente
branch: campaign/convergence-certification
base_sha: null
observed_head: null
applied_patchsets: []
verified_patchsets: []
in_progress_patchsets: []
pending_patchsets: []
gates: []
tests: []
evidence_refs: []
blockers: []
deviations: []
next_node: null
consumer_contract_version: 1
```

Estados de publicación PARTIAL/READY/BLOCKED/FAILED/COMPLETE; gates NOT_STARTED/IN_PROGRESS/REVISE/NEED_EVIDENCE/BLOCKED/READY_FOR_GATE/PASS/FAIL/SKIPPED/DONE. NOT_RUN explícito en pruebas. Consumidor comprueba report_id/run/revisión/cutoff/SHA/permiso/evidencia, no último archivo. Corrección genera nueva revisión, invalida gates dependientes y preserva historia. No publicar secretos ni logs privados. Report al founder: dictamen, SHA, cambios, resultados, P0/P1, decisiones requeridas y siguiente macroturno.

## Siete entregas al founder
R01 C00–C01 patrimonio y recuperación TRANS; R02 C02–C03 núcleo y VIVA; R03 C04–C05 composición; R04 C06 CODE_READ_ONLY (informativo, puede llegar en paralelo); R05 C07 paquete y decisión de autorización C08; R06 C08–C10 candidato, pruebas y hardening (incluye checkpoints de autorización de fixes); R07 C11 dictamen final. Consumir reports internos exactos por ID/revisión/SHA, no duplicarlos. Cada R: scope, cutoff real, gates PASS/FAIL/NOT_RUN, hallazgos críticos, decisiones, siguiente paso, enlaces a artefactos. Sin horarios asignados; por dependencias. El ejecutor no espera respuesta salvo barrera real. Preparar ronda siguiente por delta, no repetir pruebas vigentes sin causa.

R01–R07 deben citar reports/SEAM-TESTS.md cuando corresponda; conservar resultados focales y separar observación estática, hipótesis, ejecución, montaje, conexión, propagación y certificación. R05 incluye decisiones por S00–S07 y propuesta de orden, R06 incluye revalidaciones por T00–T07.

R01–R07 se registran en [reports/FOUNDER-CHECKPOINTS.md](reports/FOUNDER-CHECKPOINTS.md) con revisión append-only y enlaces a evidencias; no duplicar logs. Un reporte negativo completo puede habilitar diseño de corrección, nunca aprobación funcional. No exigir respuesta humana entre R01–R04; R05 y cambios materiales posteriores sí requieren decisión.
