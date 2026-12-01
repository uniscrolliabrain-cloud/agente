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
