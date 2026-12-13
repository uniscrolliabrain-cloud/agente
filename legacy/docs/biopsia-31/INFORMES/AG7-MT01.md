# AG7 MT01 — Fast y continuidad durable

Implementación parcial, no certificada, en biopsia-31-ag7.
Commits: 611ea5fbedcdd546735396011dc0d7eac1034e2b, 9dcfc61c5b7ff4bf96641fce5cc389296fcd2623, 427f56f3f6ac6b108807ae51dafdb62ccf064204, c0d417361f72f996989f08b9ddb0673c7e5b92e6.

C04 c8293e8b conversation-history.ts ADAPTADO: cliente solo aporta turno actual; HumanTurnJournal recupera hasta nueve pares completados y 16 KB, con tenant/owner/actor/hilo/persona/digest, validación de recibo y revocación. Runtime consume antes de digest y despacho. No segundo store. conversation-turn.ts no importado: AsyncLocalStorage no sustituye transacción V2. C05 54f7fbfe slow-observation.ts actual ya tiene controles adicionales de receipt/origin, owner, política y skill; preservar. observation_pending ya existente. Resto de candidatos C05 no certificado.

API únicamente, sin typecheck ni pruebas ejecutadas. No se leyeron los 30 informes completos, sí instrucciones centrales y candidatos focales. Pendientes: CAS concurrente con AG5, duplicados fuera de ventana, reconexión de run completado, migración legacy, revocación concurrente, presupuesto y compatibilidad AG-UI. Pruebas necesarias: historial inyectado, scope cruzado, recibo corrupto/revocado, truncado, carreras y reconexión. Sin cambios en archivos reservados ni main. MT02: Slow/JEV y habilidades.
