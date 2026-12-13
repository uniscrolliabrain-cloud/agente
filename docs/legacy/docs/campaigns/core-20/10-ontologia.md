# 10 — Cards, ontología, JEV y verificación
Base 819bcd3acb123f5c75c046890a1dd85e134ff277, core-09. Comparación main al inicio 77 ahead / 0 behind. Auditoría 10 taxonomía O01–O80 inspeccionada; foco código vigente verifier, llm-verifier, observer. O21 ya corregido en core-06. No cambiar familias, polos, dimensiones, ontología aprobada ni activar JEV.
| PS | Hallazgo | Cambio | Commit |
|---|---|---|---|
| 01 | O75 coerción y NaN | números finitos estrictos | 5cea0cd1 |
| 02 | O74 resultado failed y métricas duplicadas | exigir achieved y clave no ambigua | 6ef29c19 |
| 03 | O76 modelo puede sobreescribir fallo | veto determinista, boolean estricto, resultado advisory no verificado | f10c5b73 |
| 04 | O80/M63 aprendizaje falso | exigir achieved, verified y evidencia no vacía, conservar IDs, no contar éxitos no confirmados | 3c0efa22 |
Tests verifier antes de PS01/02 (37f9fc65), aprendizaje después de PS04; PS03 sin test directo. No ejecución ni typecheck. No afirmar certificación. Revisar criterios boolean/state existentes: contrato actual métricas numéricas; strict numeric puede rechazar fixtures históricos con coerción intencional; definir adapter explícito si necesario. PS03 conserva llamada LLM advisory para missing/no criteria; egress sigue residual, no ejecutar proveedor. PS04 verified y evidence IDs no prueban receipt ni procedencia; confianza histórica .9 y dedupe/concurrencia pendientes, contadores previos no saneados. No promover automáticamente SOP.
## Gates
Ejecutar tests/core-10, suites verification/business OS/learning, typecheck y suite completa. Fixtures tres empresas, criterios de cita/presupuesto, failed/unknown, duplicados, boolean/state, evidencia falsa, cinco retries vs operaciones distintas. Revisar PS03 con stub de inner y proveedor sin red; verificar que failed no llama proveedor. Mantener shared RLS bloqueado.
## Residuales
O06 categorías corroboradas sin receipt; O31/O33 accounting JEV; O39 receipt JEV; O46 verified_fact direct apply; O48 thought proof; O59 outcome negocio; O66 legacy card conflict (ruta inicial consultada 404, no cambio); O74 provenance/unidades; O77 egress; O80 idempotencia. Requieren contratos y consumidores reales, no nuevo motor. O21 ya resuelto en 06. No tocar clientes, main ni despliegues.
