# BIOPSIA MINIMALISMO — AgntiaPro

## POLICY TRANSVERSAL DE INGENIERÍA

**[00 — Minimalismo computacional y refactorización progresiva](00-POLICY-MINIMALISMO-Y-REFACTORIZACION.md)** — metodología de siete pasos, invariantes, presupuestos, gates de rendimiento y saneamiento del código existente. Lectura prioritaria antes de diseñar nuevas campañas o corregir hallazgos.

18 diciembre 2026. Base forense e6cdee4ae6f335c2f9a47755b59e2fd0f821a04b. MT01–04: inspección estática y evidencia histórica de CI; MT05 pendiente. Observación fundador: antes ~1 s, ahora ~20 s; no benchmark controlado.

**Máxima capacidad funcional con mínima actividad computacional necesaria.** Tratar latencia, redundancia, acoplamiento, consumo, carga prematura, escalabilidad y regresiones como bugs. No eliminar capacidades ni debilitar autoridad, revocación, multitenancy, auditoría, idempotencia o determinismo.

## Índice
- [01 — Registro de 33 hallazgos](01-HALLAZGOS.md)
- [02 — Evidencias CI y arqueología](02-EVIDENCIAS.md)
- [03 — Invariantes de minimalismo y multitenancy](03-INVARIANTES.md)
- [04 — Campaña propuesta y mediciones](04-RECUPERACION.md)

Prioridad: disponibilidad y versiones efectivas; medir autenticación, arranque, centro de mando, sondeos y bundle. No atribuir segundos sin medición. Registro acumulativo para biopsias futuras. Solo documentación; no autoriza implementación o despliegue.

## Segunda biopsia — persistencia (19 diciembre 2026)
- [Persistencia: índice y dictamen](persistencia/README.md)
- [7 defectos y evidencias](persistencia/01-HALLAZGOS.md)
- [Migración propuesta en tres macroturnos](persistencia/02-MIGRACION.md)

Total acumulado: 40 hallazgos censados (33 arranque + 7 persistencia), no necesariamente 40 bugs independientes confirmados. Base específica persistencia: c783baed391d7df8bb1568dbeaee0a914629a8f6.

## Tercera biopsia — persistencia profunda (MT01 en curso)
- [Índice maestro DB-001 a DB-103](persistencia/biopsia-profunda/README.md): 103 entradas adicionales conservadas íntegramente, con evidencia y localizador individual.
- [Contexto y cálculos del chat](persistencia/biopsia-profunda/ANEXO-CHAT.md).

**Total documental actualizado: 143 entradas** (33 + 7 + 103), con solapamientos, no 143 bugs independientes. Se conservan las numeraciones originales y las bases auditadas. El MT01 profundo sigue abierto; no autoriza cambios funcionales.

## Biopsia transversal — observabilidad (19 diciembre 2026)
- [Inventario técnico integral de observabilidad](observabilidad/01-INVENTARIO-TECNICO.md): 17 apartados, 542 líneas; archivos, símbolos, mecanismos, contratos, SQL, métricas, wiring, APIs, infraestructura, CI, pruebas y 11 patologías/límites técnicos.
- Base forense: `c783baed391d7df8bb1568dbeaee0a914629a8f6`. Inspección estática, sin ejecución ni verificación de producción.
- Las patologías se conservan sin incrementar el contador acumulado de hallazgos hasta reconciliar solapamientos con arranque y persistencia. No autoriza cambios funcionales.

## Biopsia transversal — regresiones UX → backend (19 diciembre 2026)
- [MT01: inventario forense de commits y ramas](regresiones-ux-backend/01-INVENTARIO-COMMITS.md): 254 commits fechados, diff neto de 206 archivos, 37 ramas comparadas, ocho hallazgos/riesgos con atribución temporal y estado de montaje.
- Base main `c783baed391d7df8bb1568dbeaee0a914629a8f6`. MT02: reconstrucción y cuantificación de circuitos; MT03: saneamiento y gates. No sumar al contador maestro hasta reconciliar solapamientos. Solo documentación.

- [MT02: circuitos y presupuestos computacionales](regresiones-ux-backend/02-CIRCUITOS-Y-COSTES.md): fan-out de SQL/store, coste de snapshots y ledger, censo e idempotencia tardía, escenarios de escalabilidad, criterios de cierre. Cifras estáticas, no benchmarks; sin sumar al contador maestro.
