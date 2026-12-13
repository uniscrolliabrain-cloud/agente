# AG5 — Gate de autoridad

Un solo macroturno de implementación. Leer README, ADDENDUM, ARQUEOLOGIA, PROPIEDAD y misión de origen en docs/biopsia-31 de la rama central biopsia-31; consultar las biopsias pertinentes de biopsia-30-v2. No repetir auditoría. Verificar código actual y commits heredados; recuperar patrimonio compatible, no hacer merge de ramas históricas. Escribir código exclusivamente en rama propia y archivos asignados. No editar app.ts, service.ts, rutas compartidas, índices, migraciones, workflows ni archivos de otro agente. Si falta dependencia, dejar hunk exacto y seguir con trabajo independiente; no crear duplicados ni bypass. Pruebas focales adyacentes propias permitidas; si solo API, commits reales y declarar tests no ejecutados. Reportar únicamente docs/biopsia-32/INFORMES/AGn.md en rama biopsia-32 con SHA/CAS, commits, cambios, pruebas, residuales y hunks de integración. No tocar biopsia-31 ni main ni otras ramas. No desplegar ni merge. Si ya está resuelto, comprobar evidencia y pasar a residual del propio alcance; no fabricar cambios.

Origen: BIOPSIA-31 AG3 MT01/02. Rama biopsia-32-ag5, base 25d5cf5673161941278c7a62c391652e1790cdd2.

Propiedad exclusiva: apps/server/src/engine/authority/gate.ts; apps/server/src/engine/authority/policy.ts; apps/server/src/engine/authority/defaults.ts.

Misión: Revalidación previa, política y digest de aprobación, deny-by-default.

Entregar código y reporte AG5.md. Si el contrato depende de otro paquete, preservar interfaces actuales y proponer integración, no modificar fuera de propiedad.