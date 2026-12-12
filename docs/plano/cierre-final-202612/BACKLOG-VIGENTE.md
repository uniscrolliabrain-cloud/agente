# Backlog vigente P02 · canónico en convergencia

Reconciliación por bloque del original lo_que_falta.md (1322 líneas), no auditoría ítem por ítem. Conservar original. Todos los ID iniciales abiertos o parcialmente implementados salvo evidencia posterior; estados exactos en ledger/informe. Evidencia: RECAP-COMMITS.md y P01 MT respectivos. No contar como defectos confirmados las hipótesis.

| Original § | Dueño | Cobertura y residual |
|---|---|---|
| 1 Kernel | AG1/01–02/05 | C4/C5 implementados; K-SEC04/K-REC02, K-REC03, K-C6, R-DUR, F2-TRIG |
| 2 SOP/capacidades | AG1/03–04, AG4/01/03 | C7-35/24/20, C8-PUB, K-C8-05, VM-01/02 |
| 3 Cognición | AG2/01–07 | C2-ATT, C11, MEM, META, SKILL, OBS-LEARN, RAG, C10, C4-SLOW, A17 |
| 4 Pattern Factory | AG1/06 + AG2/03 | PAT-01/02/03 |
| 5 Empresa | AG3/03–05 | C9-CAT/PUB/SCHEMA/PROFILE |
| 6 Objetivos/agenda | AG3/01–02 | B05-01/B05-AGENDA |
| 7 Code | AG4/02/06 | CODE-02 |
| 8 Chat/voz | AG4/03–04 | CHAT-20/VOICE-01 |
| 9 Observer | AG4/05 | OBS-01 |
| 10 Interfaces | AG5/01–05 | UI-DOC/READ/TEAM/TASK/OPS |
| 11 Conexiones | Independiente; founder | Diferido, no conectar; infraestructura 99aaa76f |
| 12 Supabase/RLS | AG1/05 | R-PG; F3/F4/F9 real diferido |
| 13 100 BA | Independiente | Diseño 07f1d4dd; implementación fuera P02 |
| 14 AutoWeb | Independiente | 26cce766, backend/QA/deploy pendientes; no absorber |
| 15 Carla | Independiente | 20e36b64, contenido educativo y publicación aparte |
| 16 Dogfooding | AG3/06 + AG5/06 | DOG-01, cinco LAIA TODO |
| 17 B11 | Todos/07, AG1 coordina | B11-* exact SHA |
| 18 Jardinería | Posterior | No destrucción ni retirar legacy antes equivalencia |
| 19 Decisiones | Founder | F8 aprobada; F2/3/4/5/6/7/9/10/11/12 no presuponer |
| 20 Organización | AG1 coordinador | Pasadas P02+, D01–17, backlog vivo |

## Registro inicial de residuales
| ID | Prioridad | Dueño/MT P02 | Hallazgo o entregable | Criterio de cierre | Estado |
|---|---|---|---|---|---|
| K-SEC04 | P0 | AG1/01 | Replay ajeno y rol revocado, cuatro TODO fixture con K-REC02 | Rojo/verde y revalidación antes de replay/aprobación | ABIERTO |
| K-REC02 | P0 | AG1/01 | Enqueue antes de decisión y release fallido | Crash/CAS, recuperación durable | ABIERTO |
| K-REC03 | P0 | AG1/01–02 | Revisión por política, guardas de lectura, omitidos: hipótesis | Reproducir y corregir si falla | ABIERTO |
| K-REV01 | P1 | AG1/02 | GET pendiente inexistente | D02 listado scope/paginación/revisión exacta | ABIERTO |
| K-C6 | P0 | AG1/02 | ActionService genérico y revisión exacta | D04 CAS transaccional, no Google bypass | ABIERTO |
| R-TERM | P0 | AG1/02 | Recibo terminal no montado | D03 lectura claim/task tipada y autorizada | ABIERTO |
| K-C8-05 | P1 | AG1/03 | Ventana registro sin executor, señal cancelación | D06 publicación atómica, signal/outcome | ABIERTO |
| C8-PUB | P1 | AG1/03 | Pins, bundle, instalación y publicación | Prueba two tenants, no proveedor real | ABIERTO |
| C7-35 | P0 | AG1/04 | 17 herramientas base, 35 SOP equivalencia | D07 matriz ejecutable | ABIERTO |
| C7-24 | P1 | AG1/04 | 24 residuales efectos | Pruebas exactas de cada residual | ABIERTO |
| C7-20 | P1 | AG4/03 | 20 operaciones Chat V1 | D07 consumidor real con AG1 | ABIERTO |
| R-DUR | P1 | AG1/05 | R12/S23, leases, CAS, recovery | Crash/restart, dos workers, unknown | ABIERTO |
| R-PG | P1 | AG1/05 | PG17/RLS/rol restringido | PG17 real de prueba; F4/F9 producción diferidos | ABIERTO |
| F2-TRIG | P1 | AG1/05 | Principal de sistema F2/F10 | D08 seam fail closed, sin activación no aprobada | ABIERTO |
| PAT-01 | P0 | AG1/06 | Doble aprobación nativa no montada | D04 y dos revisiones exactas distintas | ABIERTO |
| PAT-02 | P1 | AG1/06 | Recibo terminal y borrador | D03 + AG2 evidencia | ABIERTO |
| PAT-03 | P1 | AG1/06 | Stage/activate y SOP posterior | D09 transacción/revoke/replay | ABIERTO |
| VM-01 | P0 | AG4/01 | Sandbox bytes y TOCTOU | D05 prueba aislamiento/inmutabilidad | ABIERTO |
| VM-02 | P1 | AG4/01 | IVA/horarios/KPI/Evolution | CLI parametrizadas, pins AG1 | ABIERTO |
| C2-ATT | P1 | AG2/01 | Attention/snapshot MT04 activo | TTL/scope/replay/presupuesto | ABIERTO |
| C11 | P1 | AG2/01 | Latencia y presupuesto | Baseline cold/warm perfil/longitudinal | ABIERTO |
| MEM-01 | P0 | AG2/02 | Recibo aprendizaje sin puerto | D03; no hecho sin efecto | ABIERTO |
| MEM-02 | P1 | AG2/02 | Cinco memorias/longitudinal | PG17, replay, revocación, expiry | ABIERTO |
| META-01 | P1 | AG2/03 | ACK owner/byTurn y paginación TTL | AG1 D01 kernel-routes; consumidor AG2 | ABIERTO |
| SKILL-01 | P1 | AG2/03 | 13 skills, JEV/Croma y proveedor fixture | Pruebas semánticas consumidor | ABIERTO |
| OBS-LEARN | P1 | AG2/03 | A02 cuotas/origen/learning observer | Worker durable, evidencia y dedup | ABIERTO |
| RAG-01 | P1 | AG2/04 | pgvector, ACL, ingesta, reindex | PG17/pgvector real, revocación | ABIERTO |
| C10-01 | P1 | AG2/05 | Grafo/perfiles/memoria rol | D11 con D10 y PDP | ABIERTO |
| C4-SLOW | P1 | AG2/06 | proposeFromSlow sin consumidor | Worker durable identidad/refs y D01 | ABIERTO |
| A17-REP | P1 | AG2/06 | Representación backend no montada | D12 origen/PDP/binding | ABIERTO |
| B05-01 | P1 | AG3/01 | Objetivos/plan/pausa/recibos | Admisión C4 y no falso logro | ABIERTO |
| B05-AGENDA | P1 | AG3/02 | Agenda/recurrencia/recursos | D13 y D08, DST/concurrencia | ABIERTO |
| C9-CAT | P1 | AG3/03 | Catálogo sintético/pins/15/36 | D06/D07 preview real | ABIERTO |
| C9-PUB | P0 | AG3/04 | BuildApplier revisión nativa no montada | D04 materialización y CAS kinds | ABIERTO |
| C9-SCHEMA | P1 | AG3/04 | Admin HTTP, schema update, F3 | PG17 dry-run, no migrar | ABIERTO |
| C9-PROFILE | P1 | AG3/05 | Mapping role/instancia/persona y consumidores | D10 revocación/roles | ABIERTO |
| DOG-01 | P1 | AG3/06 | Tres empresas y cinco LAIA TODO | D14 E2E fixture con AG5/06 | ABIERTO |
| CODE-02 | P1 | AG4/02 | Cadena automática, adjuntos, QA y unknown | Consentimiento acotado y terminal | ABIERTO |
| CHAT-20 | P1 | AG4/03 | Chat V2, persistencia y SSE | D15 equivalencia 20 operaciones | ABIERTO |
| VOICE-01 | P1 | AG4/04 | Media y perfil, revalidación, fixture | Sin F6 proveedor real | ABIERTO |
| OBS-01 | P1 | AG4/05 | Observer consentimiento/egress/cursor | D16; F5 no activar | ABIERTO |
| UI-DOC | P1 | AG5/01 | Documentos/conocimiento pruebas no corridas | Revocación y paginación | ABIERTO |
| UI-READ | P1 | AG5/02 | Workspaces lectura/freshness y demo | D12, matriz y browser | ABIERTO |
| UI-TEAM | P1 | AG5/03 | Equipo lectura/perfil/paginación | D10 y QA dos empresas | ABIERTO |
| UI-TASK | P1 | AG5/04 | Hoy/agenda/evolución, no falso resultado | D03/D13 | ABIERTO |
| UI-OPS | P0 | AG5/05 | Mapa comandos vacío, review unavailable | D01/D02/D06/D10, no bypass | ABIERTO |
| UI-MIEMP | P2 | AG5/06 | Dependencia Mi Empresa independiente | Revisar solape y QA, no merge unilateral | ABIERTO |
| B11-CORE | P1 | AG1/07 | Certificación conjunta | D17 y gates exactos | ABIERTO |
| B11-COG | P1 | AG2/07 | 46 mecanismos y C11 | Matriz exacta | ABIERTO |
| B11-BIZ | P1 | AG3/07 | C9/CORE12/13/audit14 | Tres empresas PG17 | ABIERTO |
| B11-CHANNEL | P1 | AG4/07 | Code/Computer/Chat/voz/Observer | Browser, integración y equivalencia | ABIERTO |
| B11-UI | P1 | AG5/07 | Pruebas AG5 NOT_RUN y QA | Gates UI y circuito completo | ABIERTO |

| CHANNEL-INT | P1 | AG4/06 | Integración de Code/Computer/chat/voz/Observer con D01/D03/D05/D07/D10/D11; JWT, stream abierto y adjuntos pendientes | Pruebas integradas Code PMV, Computer y Chromium, revocación y recibo exacto | ABIERTO |

## Hallazgos nuevos (append-only)
| ID estable | Fecha/AG/MT | Origen/ruta/SHA | Prioridad y evidencia | Dueño | Dependencia | Próxima acción/criterio | Estado |
|---|---|---|---|---|---|---|---|

No borrar filas cerradas: añadir transición con SHA/test. Si hallazgo ya existe, actualizar evidencia, no duplicar. Cada pasada siguiente toma solo abiertos y regresiones. F y alcance externo quedan diferidos, no asignados a un agente inexistente.
