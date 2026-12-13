# AG9 — Slow observación

Un solo macroturno de implementación. Leer README, ADDENDUM, ARQUEOLOGIA, PROPIEDAD y misión de origen en docs/biopsia-31 de la rama central biopsia-31; consultar las biopsias pertinentes de biopsia-30-v2. No repetir auditoría. Verificar código actual y commits heredados; recuperar patrimonio compatible, no hacer merge de ramas históricas. Escribir código exclusivamente en rama propia y archivos asignados. No editar app.ts, service.ts, rutas compartidas, índices, migraciones, workflows ni archivos de otro agente. Si falta dependencia, dejar hunk exacto y seguir con trabajo independiente; no crear duplicados ni bypass. Pruebas focales adyacentes propias permitidas; si solo API, commits reales y declarar tests no ejecutados. Reportar únicamente docs/biopsia-32/INFORMES/AGn.md en rama biopsia-32 con SHA/CAS, commits, cambios, pruebas, residuales y hunks de integración. No tocar biopsia-31 ni main ni otras ramas. No desplegar ni merge. Si ya está resuelto, comprobar evidencia y pasar a residual del propio alcance; no fabricar cambios.

Origen: BIOPSIA-31 AG7 MT02/03. Rama biopsia-32-ag9, base c0d417361f72f996989f08b9ddb0673c7e5b92e6.

Propiedad exclusiva: apps/server/src/engine/cognition/v2/slow-observation.ts; apps/server/src/engine/cognition/v2/workers.ts; apps/server/src/engine/cognition/v2/slow-observation-candidates.ts; apps/server/src/engine/cognition/v2/slow-observation-worker.ts.

Misión: Recuperar C05 compatible: presupuesto, lease, causalidad, revocación y recuperación.

Entregar código y reporte AG9.md. Si el contrato depende de otro paquete, preservar interfaces actuales y proponer integración, no modificar fuera de propiedad.