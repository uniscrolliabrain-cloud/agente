# AG1 — Kernel snapshots

Un solo macroturno de implementación. Leer README, ADDENDUM, ARQUEOLOGIA, PROPIEDAD y misión de origen en docs/biopsia-31 de la rama central biopsia-31; consultar las biopsias pertinentes de biopsia-30-v2. No repetir auditoría. Verificar código actual y commits heredados; recuperar patrimonio compatible, no hacer merge de ramas históricas. Escribir código exclusivamente en rama propia y archivos asignados. No editar app.ts, service.ts, rutas compartidas, índices, migraciones, workflows ni archivos de otro agente. Si falta dependencia, dejar hunk exacto y seguir con trabajo independiente; no crear duplicados ni bypass. Pruebas focales adyacentes propias permitidas; si solo API, commits reales y declarar tests no ejecutados. Reportar únicamente docs/biopsia-32/INFORMES/AGn.md en rama biopsia-32 con SHA/CAS, commits, cambios, pruebas, residuales y hunks de integración. No tocar biopsia-31 ni main ni otras ramas. No desplegar ni merge. Si ya está resuelto, comprobar evidencia y pasar a residual del propio alcance; no fabricar cambios.

Origen: BIOPSIA-31 AG2 MT02. Rama biopsia-32-ag1, base a32b0fcded5b8daab439285368ab66baddc6c0f4.

Propiedad exclusiva: apps/server/src/kernel/snapshot.ts; apps/server/src/kernel/graph/**; packages/domain/src/node-ref.ts.

Misión: Integridad snapshot, referencias inversas, resolución de nodos y replay.

Entregar código y reporte AG1.md. Si el contrato depende de otro paquete, preservar interfaces actuales y proponer integración, no modificar fuera de propiedad.