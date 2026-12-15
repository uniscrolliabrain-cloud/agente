# AG12 — Composición global incremental (R2)
Estado BLOQUEADO hasta MT00 pos-Codex; 6 MT provisionales, uno por ronda. Leer todos los contratos y acta MT00. Preservar montaje Codex y verificar equivalencia antes de tocarlo.
## Macroturnos
- MT01/ronda 1: fijar interfaces y mapa real de composición; baseline de arranque y ownership; recibir cambios desde inicio.
- MT02/ronda 2: primer montaje de entregas disponibles; comprobar productor/consumidor y arranque.
- MT03/ronda 3: integración intermedia, pruebas entre agentes; preservar professionalProjectionPorts, installedCapabilityEvidence, resumen empresarial y retainedOrigins; corregir solo huecos acreditados.
- MT04/ronda 4: cerrar circuitos identidad/contexto/Fast/Slow/Kernel/runtime/resultado/UI, verificar contratos reales.
- MT05/ronda 5: completar montaje de canales y entregas pendientes, regresiones y revocación.
- MT06/ronda 6: cerrar composición, revisar duplicidades, comprobar API/worker/cognition-worker/web, entregar candidato exacto a convergencia.
## Ownership
app.ts, cognition/v2/runtime.ts, worker-entry.ts, cognition-worker-entry.ts, apps/web/src/App.tsx. No reescribir fuentes de otros agentes. Todo cambio de contrato requiere revisión. Mantener barreras RLS y autoridad. Si Codex resolvió montaje, verificar y no duplicar.
## Fuentes y aceptación
DOGFOODING-02 AG11/12, 2f6dd444, c605d37e, CORE12 CONV01, viva-composition-boundary, tests/ag12-professional-projection.test.ts, tests/ag12-business-summary.test.ts, trans02-human-journal. R2-DOGFOODING, MT00, MAPA-RONDAS. Evidencia por ronda y SHA, pruebas reales, equivalencias, bloqueos. E01–E12 según interfaces; no activar tenants ni proveedores.

## R3 vinculante — entrega integrada
C01,C04,C05,C06,C12,C14. Dueño de composición y coaceptación en cada ronda, no integrador Git ni dueño de desarrollo ajeno. Recibir hunk exacto y prueba de productor/consumidor, montar y verificar arranque real; devolver fallos al responsable. No acumular puertos pendientes para MT06.
Leer ../../PROTOCOLO-ENTREGA-INTEGRADA.md y ../../MATRIZ-CIRCUITOS.md. En cada MT exigir contrato y contraparte, código y conexión, pruebas focales e integrada desde padre, commits y recibo único; verificar candidato SHA. No declarar completo sin coaceptación. Si falta dependencia, bloquear circuito y asignar dueño. MT00 fija símbolos, pruebas y límites definitivos.