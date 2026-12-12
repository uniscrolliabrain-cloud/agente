# Matriz de alcance — lo_que_falta.md

Secciones del documento original, no lista de defectos confirmados. Cada agente actualiza evidencia de sus filas en ledger; coordinador consolida al final.

| Sección | Responsable | MT / disposición |
|---|---|---|
| 1 Kernel y autoridad | Claude / AG1 consumidor | K1–K6 reservados; AG1 MT04–05 pruebas y residuos externos a kernel; AG2 MT07 productor, AG3 MT06 triggers, AG5 MT05 UI |
| 2 SOPs, C1/C7/C8, skills | AG1 / AG4 / Claude | AG1 MT01–04, AG4 MT03, intérprete/paquetes base y Google Claude |
| 3 Cognición | AG2 | MT01–07 |
| 4 Pattern Factory | AG1 + AG2 | AG1 MT06, AG2 MT02–03 |
| 5 Empresa | AG3 | MT01–04,07 |
| 6 Objetivos y agenda | AG3 | MT05–06, AG5 MT04 |
| 7 Code | AG4 | MT01–03,07 |
| 8 Chat/voz | AG4 + AG2 | AG4 MT04–05,07; AG2 C11; proveedor externo diferido |
| 9 Observer | AG4 | MT06–07, F5 pendiente |
| 10 Representación y espacios | AG5 + AG2 | AG5 MT01–07, AG2 MT06–07; pantallas conexiones fuera |
| 11 Conexiones/infra | Externo | Fuera; consumir evidencia, no abrir conexión |
| 12 Supabase | AG1/AG3/AG4 y operador | Pruebas aisladas AG1 MT05, AG3 MT01, AG4 MT04; rol producción/migración F3/F4/F9 fuera |
| 13 100 SOPs | Otros agentes | Fuera |
| 14 AutoWeb | Campaña propia | Fuera por no duplicar equipo; solo compatibilidad superficie AG5 |
| 15 Carla | Campaña propia | Fuera por no duplicar equipo; visual rechazado no ejecutar |
| 16 Dogfooding | AG3/AG5 todos | AG3 MT07, AG5 MT06–07, AG1 SOPs; sin conexiones reales |
| 17 Certificación | Todos / AG1 coordina | MT07 y gate conjunto B11 |
| 18 Jardinería | Posterior | Sin borrado; inventario equivalencia únicamente |
| 19 Decisiones | Founder/Claude | F8 aprobada; resto según evidencia y ámbito |
| 20 Orden | Coordinador | 35 MT y convergencia |

Cualquier pendiente nuevo: asignar ID estable, prioridad, dueño, dependencia, prueba y estado. No incrementar alcance silenciosamente.

## Revisión 2 — 2026-12-12
Leer [UPDATE-KERNEL.md](UPDATE-KERNEL.md), vinculante. C4/C5, procedure v2, task operation, package-tools y puente Slow presentes. No reconstruir. Conservar 35 MT, ledgers y reservas. K-REV01 listado pendiente, Claude dueño. Distinguir admisión de efecto confirmado; riesgos K-REC02/03/K-SEC04/K-C8-05 requieren pruebas. No activar producción.
