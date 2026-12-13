# AG3 / MT01 — Decisión, revisión y tarea durable

Estado PARCIAL. Base bd700a7e8e11d633ae3eaada9eca62ca020fcc6d. Rama biopsia-31-ag3. Commit [572cfba2](https://github.com/uniscrolliabrain-cloud/agente/commit/572cfba2e6fc7af2c6dd8e24f32e6fd8dd81fa71).

Leídos README, ADDENDUM REV3, ARQUEOLOGIA, PROMPT, MT01, PROPIEDAD, CONTEXTO, PROTOCOLO, DESBLOQUEO, CONVERGENCIA. No completada lectura de los 30 informes individuales; no se afirma cobertura. Referencias BIO-02/03/04/07/16/21 según mandato. Candidato 328bdf5e: ya ancestro según mapa central; no cherry-pick, equivalencia completa no evaluada.

## Implementación
- apps/server/src/actions.ts, ActionService.retry: CAS vinculado al hash leído además del estado; evita reset de una revisión distinta por cambio concurrente.
- ActionService.reconcileDispatchIntents: al recuperar un dispatch sin recibo, actualiza la proyección de ejecución del ApprovalRequest asociado a capacidad/hash dentro de la transacción existente. Conserva decisión humana, no reenvía ni fabrica evidencia.
- Se preservan claim con hash, intent durable, fencing y settlement existentes.

## Límites
Solo API GitHub; pruebas/typecheck no ejecutados. Pendientes: atomicidad del circuito deferred, admisión de tareas y carreras de decisiones en authority, contraste completo de BIO y pruebas focales. No se afirma cierre MT01. No hay solicitud de wiring aplicada ni cambios fuera de propiedad. No merge ni despliegue.
