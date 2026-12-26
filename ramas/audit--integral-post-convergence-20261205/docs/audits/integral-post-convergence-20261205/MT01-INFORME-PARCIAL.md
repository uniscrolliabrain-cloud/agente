# MT01 — Arqueología Git (parcial)
Base: a2c43e1954c855fc597876d7064d533bda40239f. Comparaciones main...rama:
| Rama | Ahead | Behind |
|---|---:|---:|
| convergence/staging-20261203 | 0 | 1082 |
| campaign/code-pmv | 0 | 1630 |
| integration/agntes | 0 | 1309 |
| integration/viva-codex | 0 | 1297 |
| campaign/actors-fractal-consolidation | 0 | 1609 |
| DOGFOODING | 0 | 1737 |
| campaign/code-ux-redesign | 53 | 1658 |

A01 (riesgo, no bug confirmado): UX diverge, 29 archivos en comparación, 53 commits exclusivos; reconciliar equivalencia de patchsets, incluyendo cherry-picks. A02: ancestry de otras seis ramas confirmado por API, no prueba de preservación semántica. A03: respecto a 8257d669, main ahead 1801, behind 0; respuesta limitada a 300 archivos, sin eliminaciones visibles; no inferir ausencia de pérdidas. A04: workflows push de base reportados completed/success: CI, Vercel canonical web, UI Lab build and QA artifacts, UI Lab full app demo. No se inspeccionaron jobs/logs ni ejecutaron pruebas independientes. 

Checkpoint: MT01 abierto. Siguiente: comparación de árboles completos y patchsets UX, inventario de ramas originales, inspección de merges conflictivos y de cambios de contratos; validar cobertura CI. No avanzar a MT02 hasta registrar resultados o bloqueos explícitos. Sin cambios productivos. Estado global: no certificado.