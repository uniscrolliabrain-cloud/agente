# BIOPSIA-32 — 17 agentes independientes, un turno por chat

Un solo macroturno de implementación. Leer README, ADDENDUM, ARQUEOLOGIA, PROPIEDAD y misión de origen en docs/biopsia-31 de la rama central biopsia-31; consultar las biopsias pertinentes de biopsia-30-v2. No repetir auditoría. Verificar código actual y commits heredados; recuperar patrimonio compatible, no hacer merge de ramas históricas. Escribir código exclusivamente en rama propia y archivos asignados. No editar app.ts, service.ts, rutas compartidas, índices, migraciones, workflows ni archivos de otro agente. Si falta dependencia, dejar hunk exacto y seguir con trabajo independiente; no crear duplicados ni bypass. Pruebas focales adyacentes propias permitidas; si solo API, commits reales y declarar tests no ejecutados. Reportar únicamente docs/biopsia-32/INFORMES/AGn.md en rama biopsia-32 con SHA/CAS, commits, cambios, pruebas, residuales y hunks de integración. No tocar biopsia-31 ni main ni otras ramas. No desplegar ni merge. Si ya está resuelto, comprobar evidencia y pasar a residual del propio alcance; no fabricar cambios.

11 informes anteriores pendientes se redistribuyen en 17 paquetes disjuntos, no 17 informes faltantes. Bases fijadas por dominio para conservar commits ya realizados; convergencia posterior deduplicará ancestros. Detener los chats anteriores para evitar duplicaciones. No se pierde ningún commit previo.

- [AG1 — Kernel snapshots](AG1.md) · origen BIOPSIA-31 AG2 MT02 · base a32b0fcded5b8daab439285368ab66baddc6c0f4
- [AG2 — Kernel lifecycle](AG2.md) · origen BIOPSIA-31 AG2 MT02/03 · base a32b0fcded5b8daab439285368ab66baddc6c0f4
- [AG3 — Kernel identidad causal](AG3.md) · origen BIOPSIA-31 AG2 MT03 · base a32b0fcded5b8daab439285368ab66baddc6c0f4
- [AG4 — Decisión y revisión](AG4.md) · origen BIOPSIA-31 AG3 MT01 · base 25d5cf5673161941278c7a62c391652e1790cdd2
- [AG5 — Gate de autoridad](AG5.md) · origen BIOPSIA-31 AG3 MT01/02 · base 25d5cf5673161941278c7a62c391652e1790cdd2
- [AG6 — Admisión operativa](AG6.md) · origen BIOPSIA-31 AG3 MT01/03 · base 25d5cf5673161941278c7a62c391652e1790cdd2
- [AG7 — Propuestas Slow](AG7.md) · origen BIOPSIA-31 AG3 MT02 · base 25d5cf5673161941278c7a62c391652e1790cdd2
- [AG8 — Procedure V2 y conexión](AG8.md) · origen BIOPSIA-31 AG3 MT03 · base 25d5cf5673161941278c7a62c391652e1790cdd2
- [AG9 — Slow observación](AG9.md) · origen BIOPSIA-31 AG7 MT02/03 · base c0d417361f72f996989f08b9ddb0673c7e5b92e6
- [AG10 — Slow propuestas](AG10.md) · origen BIOPSIA-31 AG7 MT02/03 · base c0d417361f72f996989f08b9ddb0673c7e5b92e6
- [AG11 — JEV y habilidades](AG11.md) · origen BIOPSIA-31 AG7 MT02 · base c0d417361f72f996989f08b9ddb0673c7e5b92e6
- [AG12 — Continuidad Fast](AG12.md) · origen BIOPSIA-31 AG7 MT03 · base c0d417361f72f996989f08b9ddb0673c7e5b92e6
- [AG13 — Memorias y procedencia](AG13.md) · origen BIOPSIA-31 AG8 MT03 · base 43db542c25ae0bfa29203ddcbdffd0729198ca53
- [AG14 — RAG y atención](AG14.md) · origen BIOPSIA-31 AG8 MT03 · base 43db542c25ae0bfa29203ddcbdffd0729198ca53
- [AG15 — Compilación C9](AG15.md) · origen BIOPSIA-31 AG10 MT01 · base 4176a8c9c6a1f5167e775bb9a3145a3a13eabdc6
- [AG16 — Actores FRACTAL](AG16.md) · origen BIOPSIA-31 AG10 MT02 · base 4176a8c9c6a1f5167e775bb9a3145a3a13eabdc6
- [AG17 — Organización y catálogo](AG17.md) · origen BIOPSIA-31 AG10 MT03 · base 4176a8c9c6a1f5167e775bb9a3145a3a13eabdc6

Convergencia: revisar todas las ramas BIOPSIA-31 y BIOPSIA-32, deduplicar commits por SHA y equivalencia, aplicar wiring reservado, validar CI y solo integrar main con autorización.