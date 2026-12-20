# Persistencia Agente — campaña de 20 minicampañas
Estado: base de ejecución fijada por el fundador: e51d469f80ed63cc7873d0e4e0a45935da173b39; código certificado b62bd4f7c9d168415fa73050b0a2ed698056a105. Fuentes: auditorías 01–07, Fly legacy eb035da0 (fixtures y hallazgos individuales), main dcc97e7a incorporado según cierre Termux. Verificar recibo CI antes de MC001; OPPO físico aplazado, no bloquea certificación CI.
Una rama acumulativa campaign/persistencia-agente/secuencial desde e51d469f80ed63cc7873d0e4e0a45935da173b39. No merge ciego de Fly. Leer AGENTS.md y manuales vigentes. No tocar main/producción.
Cinco bloques 001–004,005–008,009–012,013–016,017–020. Cada MC: inspeccionar contratos/callers, reproducir, implementar mínimo, adaptar todos consumidores, ejecutar typecheck y pruebas focales, registrar SHA y evidencia. Cada corte: matriz PG17/18, PGlite, gates arquitectura/aislamiento/presupuestos, regresión acumulada y auditor externo. FAIL bloquea avance; NOT_RUN obligatorio bloquea certificación. No desactivar pruebas ni subir presupuestos para ocultar regresión. No crear sistemas paralelos. No lógica empresarial nueva. 
Cierre por construcción: cambios de contrato y todos sus consumidores en el mismo turno, aunque pertenezcan a dominio posterior; los turnos posteriores optimizan sin reparar deuda de integración. MC20 certifica, no converge. Si surge defecto previo, corregir y recertificar antes de avanzar. 
## MC001 — Contrato y baseline
Entrada: SHA certificado anterior (base aprobada).
Implementación: Censo reproducible de kinds, tablas, archivos, propietarios, rutas y dependencias; asignar cada hallazgo a MC responsable y prueba existente o bloqueo explícito. Portar instrumentación mínima Fly y ejecutar baseline, sin investigar exhaustivamente cada hallazgo ni refactorizar dominios futuros. Medir recorrido real Hola con datos propios constantes y ajenos crecientes: consultas, filas, bytes e inferencias; registrar flags, fixture y SHA.
Aceptación: Censo reproducible con asignación y evidencia o bloqueo por ID; baseline Hola ejecutada, dos tenants, gate negativo; investigación y resolución en MC responsable.
Salida: commit PA-001, recibo, pruebas, disposiciones de IDs aplicables.

## MC002 — Esquema y migraciones
Entrada: SHA certificado anterior.
Implementación: Separar DDL/backfill/ANALYZE del arranque normal; migraciones versionadas, bloqueo y recibos; preservar bootstrap PGlite.
Aceptación: PG17/18 y PGlite; esquema vacío/previo, repetición, fallo y rollback; arranque sin DDL no autorizado.
Salida: commit PA-002, recibo, pruebas, disposiciones de IDs aplicables.

## MC003 — Store y atomicidad
Entrada: SHA certificado anterior.
Implementación: Unificar contrato Store, CAS, transacciones, secuencias y claims; migraciones con journal atómico, identidad física y contadores correctos.
Aceptación: Concurrencia, rollback, idempotencia, fallo inducido, no pérdida de filas; claims, recibos y replay de consumidores reales; PA023–028.
Salida: commit PA-003, recibo, pruebas, disposiciones de IDs aplicables.

## MC004 — Propiedad y RLS
Entrada: SHA certificado anterior.
Implementación: Reconciliar owner legacy/canónico sin pérdida; clasificar kinds, validar principal, actor/conexión/ejecución y políticas; adaptar todos los callers.
Aceptación: A/B/A, mismo ID en dos empresas/actores, scope ausente, drift RLS, rol real, rollback; PA009–022.
Salida: commit PA-004, recibo, pruebas, disposiciones de IDs aplicables.

## MC005 — Consultas selectivas
Entrada: SHA certificado anterior.
Implementación: Usar selectores parametrizados, count/exists, índices y cursores; cerrar consumidores de APIs modificadas; inventariar recorridos legítimos.
Aceptación: Paridad de resultados, orden, truncamiento explícito, límites, explain en fixture; gate AST.
Salida: commit PA-005, recibo, pruebas, disposiciones de IDs aplicables.

## MC006 — Presupuestos
Entrada: SHA certificado anterior.
Implementación: Ejecutar y reconciliar PF001–010, fijar límites por recorrido y reducir fan-out transversal sin cambiar semántica.
Aceptación: Consultas/filas/bytes constantes al crecer datos ajenos; memoria y latencia medidas, no umbrales inventados.
Salida: commit PA-006, recibo, pruebas, disposiciones de IDs aplicables.

## MC007 — Arranque y pool
Entrada: SHA certificado anterior.
Implementación: Readiness/liveness sin escrituras, pool y cancelación, flags, mantenimiento fuera de bootstrap; conservar guard Termux.
Aceptación: Arranque frío/caliente, saturación, señales, DB caída, recuperación y guard; sin fuga de conexión.
Salida: commit PA-007, recibo, pruebas, disposiciones de IDs aplicables.

## MC008 — Workers
Entrada: SHA certificado anterior.
Implementación: Censar ejecutores, colas, ticks, leases, claims, cancelación, shutdown y recuperación; acotar idle.
Aceptación: Dos workers concurrentes, crash/restart, lease expirado, DLQ, no doble ejecución; coste idle.
Salida: commit PA-008, recibo, pruebas, disposiciones de IDs aplicables.

## MC009 — Identidad y empleados
Entrada: SHA certificado anterior.
Implementación: Unificar usuarios/membership/sesiones/personas/roles y credenciales, conservar modo personal y OAuth opcional.
Aceptación: Login personal y normal, revocación, suspensión, cambio empresa, siete empleados, restauración; PA029–032.
Salida: commit PA-009, recibo, pruebas, disposiciones de IDs aplicables.

## MC010 — Chat e historial
Entrada: SHA certificado anterior.
Implementación: Hilos, mensajes, revisiones, snapshots y proyectos; paginación y recibos sin perder historial.
Aceptación: Turno Fast/Slow simulado, edición, reapertura, A/B/A, histórico previo, bytes y consultas.
Salida: commit PA-010, recibo, pruebas, disposiciones de IDs aplicables.

## MC011 — Memoria RAG documentos
Entrada: SHA certificado anterior.
Implementación: Atribución, fuentes, embeddings, archivos e intents; preservar recuperación y permisos.
Aceptación: Importación interrumpida, SHA, búsqueda acotada, revocación, restore, aislamiento; PA033.
Salida: commit PA-011, recibo, pruebas, disposiciones de IDs aplicables.

## MC012 — Cognición
Entrada: SHA certificado anterior.
Implementación: Journal, proyecciones, cursores, snapshots, atención, Slow jobs, Fast/Slow y tablas opcionales activas.
Aceptación: Replay, fence, secuencia, duplicados, crash, revocación, paridad de proyección y presupuesto.
Salida: commit PA-012, recibo, pruebas, disposiciones de IDs aplicables.

## MC013 — Kernel y auditoría
Entrada: SHA certificado anterior.
Implementación: Consolidar productores de eventos, secuencias, autoridad, hash chain y retención; preservar invariantes.
Aceptación: Deny-by-default, auditoría verificable, evento a recibo, concurrencia, replay y retención.
Salida: commit PA-013, recibo, pruebas, disposiciones de IDs aplicables.

## MC014 — Runtime
Entrada: SHA certificado anterior.
Implementación: Tareas, acciones, runs, aprobaciones, recuperación y recibos; eliminar lecturas masivas en detalle.
Aceptación: Transiciones, idempotencia, cancelación, fallo, aprobación, outcome_unknown, no efecto duplicado; PA034.
Salida: commit PA-014, recibo, pruebas, disposiciones de IDs aplicables.

## MC015 — SOPs negocio workspaces
Entrada: SHA certificado anterior.
Implementación: Triggers, grafo, business DB independiente, proyecciones y UI consumidores; no lógica empresarial nueva.
Aceptación: SOP declarativo, cardinalidad, permisos, resumen/detalle, polling cerrado, recuentos y presupuesto; PA035.
Salida: commit PA-015, recibo, pruebas, disposiciones de IDs aplicables.

## MC016 — Efectos e integraciones
Entrada: SHA certificado anterior.
Implementación: Inventariar egress y credenciales, reconciliar intentos, fencing y restauración sin despacho; no proveedores reales en CI.
Aceptación: Espías y aislamiento de red verificable, timeout ambiguo, reintento, aprobación, cero despacho en restore.
Salida: commit PA-016, recibo, pruebas, disposiciones de IDs aplicables.

## MC017 — Compatibilidad y migración
Entrada: SHA certificado anterior.
Implementación: Revisar dependencias Supabase/Fly opcionales, formatos legacy, upgrade y reversión; preservar datos y configuración.
Aceptación: Migración de fixture previo, rollback compatible o restore probado, sin dependencia obligatoria no declarada.
Salida: commit PA-017, recibo, pruebas, disposiciones de IDs aplicables.

## MC018 — Backup y recuperación
Entrada: SHA certificado anterior.
Implementación: Extender contratos Termux solo en gaps: cobertura completa, pérdida origen, ACL, consistencia y espacio; preservar formatos.
Aceptación: PG17/18, PGlite si soportado, fallo parcial, restauración aislada, paridad SQL/archivos, no egress; OPPO separado.
Salida: commit PA-018, recibo, pruebas, disposiciones de IDs aplicables.

## MC019 — Observabilidad
Entrada: SHA certificado anterior.
Implementación: Acotar observadores, polling y exportadores; recibos sin censo global; reconciliar 166 H y 35 PA con evidencia.
Aceptación: Gates de presupuesto, datos ausentes explícitos, cero IDs sin disposición; no cerrar bloqueos como PASS.
Salida: commit PA-019, recibo, pruebas, disposiciones de IDs aplicables.

## MC020 — Aceptación
Entrada: SHA certificado anterior.
Implementación: Repetir recorrido integral sobre candidato exacto, auditoría de rutas legacy, instalación/upgrade/restore y promoción reversible.
Aceptación: Suite completa, matriz PG17/18, PGlite, aislamiento, efectos, presupuestos, recibos y diff; no convergencia tardía.
Salida: commit PA-020, recibo, pruebas, disposiciones de IDs aplicables.

## Ajuste final obligatorio
Desde MC001 conservar regresiones de backup, restore aislado y contención de efectos de Termux. Cada MC ejecuta pruebas de todos los consumidores afectados; MC018 solo amplía huecos demostrados. MC008 workers permanece. MT08 cancelado: supervisión mediante MT06, MT07 y cinco checkpoints. OPPO físico aplazado, no declarar certificado operativo real.
