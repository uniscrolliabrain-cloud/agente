# Campaña independiente de auditoría integral
Base inmutable: a2c43e1954c855fc597876d7064d533bda40239f (main observado 2026-12-05). Rama de informes: audit/integral-post-convergence-20261205.
Mandato: detectar regresiones, pérdidas semánticas, bugs y desviaciones respecto a contratos originales; no reparar ni alterar código productivo sin autorización. Leer este archivo y el informe anterior antes de cada macroturno. Comparar fuentes históricas y base congelada; distinguir hechos, hipótesis y no verificado. Registrar ruta, líneas o diff, SHA, reproducción, impacto, severidad P0-P3, propuesta, pruebas y límites. No confundir ancestry, CI verde o documentación con equivalencia funcional. No declarar GO sin evidencia. Cada macroturno debe dejar informe y checkpoint; si no hay acceso a pruebas, marcar NOT_RUN. Revisar interacciones entre capas, no solo módulos aislados.

## MT01 — Arqueología Git y convergencia
Inventariar contratos y fuentes originales, comparar con base congelada, inspeccionar rutas de ejecución y tests negativos, buscar regresiones y registrar cobertura y pendientes. Comparar ramas, árboles y patchsets; verificar pérdidas por merge y cherry-pick.

## MT02 — Kernel, seguridad y multitenancy
Inventariar contratos y fuentes originales, comparar con base congelada, inspeccionar rutas de ejecución y tests negativos, buscar regresiones y registrar cobertura y pendientes. Revisar PDP/PEP, identidad versus autoridad, deny-by-default, fail-closed, tenancy y revocación.

## MT03 — Runtime y ejecución
Inventariar contratos y fuentes originales, comparar con base congelada, inspeccionar rutas de ejecución y tests negativos, buscar regresiones y registrar cobertura y pendientes. Revisar idempotencia, colas, retries, approvals, recibos y efectos externos.

## MT04 — Cognición Slow/Fast y memoria
Inventariar contratos y fuentes originales, comparar con base congelada, inspeccionar rutas de ejecución y tests negativos, buscar regresiones y registrar cobertura y pendientes. Revisar propuestas Slow, límites Fast, workspace, RAG, verificación y causalidad.

## MT05 — Grafo, eventos y persistencia
Inventariar contratos y fuentes originales, comparar con base congelada, inspeccionar rutas de ejecución y tests negativos, buscar regresiones y registrar cobertura y pendientes. Revisar replay, snapshots, orden, deduplicación, migraciones y ACL.

## MT06 — Actores FRACTAL AGNTES LAIA
Inventariar contratos y fuentes originales, comparar con base congelada, inspeccionar rutas de ejecución y tests negativos, buscar regresiones y registrar cobertura y pendientes. Revisar publicación, roles, identidad fractal, ontología y permisos.

## MT07 — Integraciones y repos secundarios
Inventariar contratos y fuentes originales, comparar con base congelada, inspeccionar rutas de ejecución y tests negativos, buscar regresiones y registrar cobertura y pendientes. Revisar grants OAuth, webhooks, adapters, SDK, instalación y propagación.

## MT08 — CODE Computer sandbox e infraestructura
Inventariar contratos y fuentes originales, comparar con base congelada, inspeccionar rutas de ejecución y tests negativos, buscar regresiones y registrar cobertura y pendientes. Revisar aislamiento sandbox, credenciales, sesiones, bridge, terminal y despliegue.

## MT09 — Frontend UX y vertical slices
Inventariar contratos y fuentes originales, comparar con base congelada, inspeccionar rutas de ejecución y tests negativos, buscar regresiones y registrar cobertura y pendientes. Revisar rutas, estados, datos reales, accesibilidad, mobile y ausencia de controles ficticios.

## MT10 — Certificación transversal CI rendimiento
Inventariar contratos y fuentes originales, comparar con base congelada, inspeccionar rutas de ejecución y tests negativos, buscar regresiones y registrar cobertura y pendientes. Reconciliar hallazgos, pruebas y CI; emitir GO/NO_GO por capacidad.
