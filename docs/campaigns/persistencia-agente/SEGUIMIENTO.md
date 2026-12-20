# Persistencia Agente — ejecución
Base e51d469f80ed63cc7873d0e4e0a45935da173b39; referencia b62bd4f7c9d168415fa73050b0a2ed698056a105, CI 50670917071 SUCCESS PG17/18. Diff base: dos documentos, sin cambio productivo.
Plan vigente: audit/persistencia-agente, 08ac6d36.
MC001 EN_CURSO: instrumentación Fly portada, censo sintáctico, fixture HTTP Hola con bases independientes (2/32 hilos ajenos), gate negativo de acceso y presupuesto. CI NOT_RUN hasta publicación. SQL bytes = JSON de filas devueltas, no bytes de protocolo; inferencias = llamadas observadas al proveedor simulado. No umbral de optimización todavía.
MC001-LEGACY.json conserva 166 IDs; asignación por dominio histórico solo donde inequívoca; restantes bloqueados para asignación individual por evidencia. PA001–035 y catálogo físico/owner aún pendientes de reconciliar. Censo candidato no acredita cobertura completa.
MC002–020 PENDIENTE. No avanzar MC002 hasta completar MC001 y verificar pruebas. OPPO aplazado.

CI 50675351013: FAIL PG17/18 exclusivamente en PA001 fixture, POST /api/threads devuelve 201 y el fixture esperaba 200. Typecheck y pasos anteriores SUCCESS. Corrección de expectativa HTTP, sin cambiar servidor; nueva CI pendiente. Hola aún no medido.
