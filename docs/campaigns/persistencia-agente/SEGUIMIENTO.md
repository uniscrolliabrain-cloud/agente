# Persistencia Agente — ejecución
Base e51d469f80ed63cc7873d0e4e0a45935da173b39; referencia b62bd4f7c9d168415fa73050b0a2ed698056a105, CI 50670917071 SUCCESS PG17/18. Diff base: dos documentos, sin cambio productivo.
Plan vigente: audit/persistencia-agente, 08ac6d36.
MC001 EN_CURSO: instrumentación Fly portada, censo sintáctico, fixture HTTP Hola con bases independientes (2/32 hilos ajenos), gate negativo de acceso y presupuesto. CI NOT_RUN hasta publicación. SQL bytes = JSON de filas devueltas, no bytes de protocolo; inferencias = llamadas observadas al proveedor simulado. No umbral de optimización todavía.
MC001-LEGACY.json conserva 166 IDs; asignación por dominio histórico solo donde inequívoca; restantes bloqueados para asignación individual por evidencia. PA001–035 y catálogo físico/owner aún pendientes de reconciliar. Censo candidato no acredita cobertura completa.
MC002–020 PENDIENTE. No avanzar MC002 hasta completar MC001 y verificar pruebas. OPPO aplazado.

CI 50675351013: FAIL PG17/18 exclusivamente en PA001 fixture, POST /api/threads devuelve 201 y el fixture esperaba 200. Typecheck y pasos anteriores SUCCESS. Corrección de expectativa HTTP, sin cambiar servidor; nueva CI pendiente. Hola aún no medido.

CI 50678318312 SUCCESS PG17/18, SHA 06e7ac00624cb0524fa0bc78454a43de49ffe26b. Typecheck y regresiones B01 verdes. Baseline medido: PG17 2/32 hilos ajenos: 380/383 sentencias, 292/294 filas, 458134/458350 bytes JSON, 297.97/278.18 ms. PG18: 380/380, 292/292, 458134/458134, 316.17/340.76 ms. HTTP 722 bytes, Fast 1, Slow 0 en los cuatro casos. Modelo simulado, no latencia real del proveedor. No atribuir todas las sentencias a consultas de negocio: incluye control transaccional y posible actividad concurrente. MC001 sigue EN_CURSO: asignación individual y reconciliación de contratos pendientes.

166 referencias históricas asignadas individualmente por contenido de evidencia original, no por bloque Fly. Cada ID conserva fuente y bloqueo explícito de reproducción/prueba en MC responsable; no se declara resuelto. Pendiente completar PA y censo de propietarios.

PA009–035 asignados conforme a plan vigente; PA001–008 no enumerados en MT01, bloqueo documental explícito, no inventar correspondencia. Pendiente censo de propietarios y revisión de evidencia PA.

Censo v2: extrae catálogo RECORD_KINDS directamente del AST, candidatos owner/kind con referencia file/line, literal o expresión dinámica, scope declarado o null; incluye listPaged/select/rawQuery. Candidatos sintácticos pueden incluir métodos homónimos ajenos al Store: resolución semántica y propiedad efectiva pendientes MC004; no autoriza migración. CI del censo v2 pendiente.

## Recibo MC001
SHA de pruebas: bf94193bac884e43bf65a4e2f0adc426023e705a. CI 50680753885 SUCCESS PG17/18, todos los pasos incluidos typecheck, RLS, cognición, persistencia Termux, backup y baseline. Artefactos censo 17388017158 (PG17), 17388066881 (PG18). En los cuatro escenarios 380 sentencias, 292 filas, 458134 bytes JSON, HTTP 722 bytes, Fast 1 Slow 0. Latencias PG17 297.77/296.63 ms, PG18 438.53/430.19 ms. 166 IDs históricos y 27 PA asignados; 8 PA sin definición documental explícita. Censo sintáctico reproducible, no resolución exhaustiva de símbolos ni cobertura dinámica demostrada. MC001 baseline y regresiones PASS; aceptación integral pendiente de revisión de cobertura del censo y bloqueos documentales. No declarar certificación integral ni iniciar MC002 sin resolver gate. OPPO físico NOT_RUN aplazado.

## MC002 — implementación parcial NOT_RUN
Por decisión del fundador la certificación pasa a agente independiente. PostgreSQL no compartido: entrypoints API/task/cognition usan schemaMode runtime, exigen recibo v1 y no ejecutan DDL de records. `pnpm migrate:records` previo al arranque (mismo entorno y DSN, procesos detenidos): transacción, advisory lock, recibo atómico, DDL no concurrente, vector opcional mediante savepoint, backfill ambiguo bloqueado. PGlite y createStore de fixtures mantienen bootstrap; RLS compartido conserva su migración explícita. No ejecutar contra producción sin autorización. Pendientes: DDL cognitivo/transversal y otros módulos, adaptación de scripts de instalación/actualización, revisión de permisos y certificación. No se ha ejecutado typecheck ni tests; no se declara MC002 completo.
