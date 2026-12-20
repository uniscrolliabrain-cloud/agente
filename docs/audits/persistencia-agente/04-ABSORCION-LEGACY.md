# MT04 — Absorción legacy
Fuentes: Fly eb035da0, 12 archivos TURNOS (índice completo), SEGUIMIENTO; Termux ea94fd6c ESTADO; main dcc97e7a y MT01–03. NOT_RUN. No modificar campañas.
## Matriz de asignación primaria (cada PF exactamente una vez)
MC01: 011,022,041,051,091,101,111 — censo, autoridad, contratos y dependencias.
MC02: 012–013,021,029 — esquema y migraciones.
MC03: 015–016,018,024–025 — transacciones y atomicidad.
MC04: 014,113 — RLS y aislamiento.
MC05: 019–020 — selectores, agregados, cursores y consumidores.
MC06: 001–010 — recuperar instrumentación Fly, revalidar baseline.
MC07: 017,031–035,038–040 — pool, arranque, sondas, mantenimiento.
MC08: 052–056,058,060 — workers, leases, reposo y shutdown.
MC09: 042–049 — identidad, sesiones, empleados.
MC10: 061–070 — chat e historial.
MC11: 072–073,075,077,080,085 — memoria, RAG, documentos.
MC12: 071,074,076,078–079 — cognición y proyecciones.
MC13: 023,026–028,030,037 — eventos, kernel, auditoría.
MC14: 036,059 — runtime y recibos.
MC15: 057,081–084,086–090 — SOPs, negocio, proyecciones y workspaces.
MC16: 108 — efectos y reconciliación (ampliar cobertura de Termux 015).
MC17: 109,112,118 — compatibilidad, reversión y dependencias.
MC18: 102–107,110,114 — reutilizar backup/restore Termux; ampliar escenarios.
MC19: 092–100,116–117 — observabilidad, presupuesto y disposiciones.
MC20: 050,115,119–120 — paridad final y candidato.
Nota: asignación de objetivos, no autorización de implementación; MC05 requiere consumidores cerrados en sus propios dominios, sin deuda de integración; MC06 instrumentación mínima debe estar disponible desde MC01. MC09 debe verificar paridad local antes de avanzar, MC20 repite recorrido.
## Estado de evidencia
Fly SEGUIMIENTO: 010 implementado, 001 verificado, checkpoint 010 abierto en referencia inspeccionada. No asumir certificación de los 159 callsites o medidas PG pendientes. Conservar 166 IDs del CENSO y exigir disposición individual con evidencia; aún no reconciliados individualmente.
Termux ESTADO: 001–014 verificados según ledger, 015 verificado CI, 016–020 preparados; OPPO NOT_RUN. Reutilizar matriz PG17/18, diagnóstico read-only, GLOBAL_BACKUP_V2, dump lógico, staging, guard opt-in, restore aislado, fixtures identidad/documentos/cognición y contención de efectos. No reconstruir. Consistencia real SQL/filesystem, pérdida total de origen, roles/ACL y cobertura cognitiva completa son escenarios pendientes de evaluación.
## Reglas
Una rama acumulativa desde Termux certificado incorporado a main o candidato explícitamente aprobado que contenga main vigente. No fusionar Fly entero; portar piezas comprobadas. Cinco cortes de cuatro MC; cada MC cierra productores/consumidores, pruebas y recibo. Ningún cambio de contrato sin adaptación de todos sus consumidores. MC20 no es convergencia tardía. No declarar cierre operativo sin evidencia real o bloqueo explícito. MT05 definirá contratos y aceptación por MC.
