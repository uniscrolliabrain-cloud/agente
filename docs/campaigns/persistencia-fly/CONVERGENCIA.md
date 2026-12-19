# Convergencia y segunda auditoría

## Recoger

1. Congela los HEAD de AG01–AG11 y revisa sus diffs y recibos desde la base. Separa lo que pasó tests de lo que solo quedó inspeccionado. Relee la prioridad de las entradas P0 a partir de evidencia ejecutable.
2. Integra de forma serial en `campaign/persistencia-fly/cierre`. Empieza por el contrato de Store y el contrato de eventos y sigue por composición HTTP y medición. Continúa con identidad, workers, chat, cognición, proyecciones, observabilidad y migración. Cada entrega se integra una vez. Anota cualquier ajuste de conflicto con sus dos fuentes.
3. Conserva las garantías de pruebas y los trabajos concurrentes de main. Si main se mueve, compara los cambios y prueba el árbol integrado concreto con la actualización antes de elevar la certificación. Revisa las áreas de otros agentes mediante sus diffs. Devuelve los cambios de contrato al responsable del circuito.

## Reauditar sobre el resultado

Aplica el [contrato de cierre](CIERRE.md) a cada entrada del censo y a los fallos nuevos introducidos en la integración. Rechaza certificación global mientras quede un hallazgo sin disposición probada, un presupuesto incumplido, un gate crítico sin ejecutar o una excepción sin aprobación.

- Verifica producción de evidencia en el punto normal de entrada. Arranque → liveness/readiness → login → pertenencia → chat/Fast → Slow → Kernel → ejecución → recibo → replay delimitado del mismo tenant.
- Ejecuta gates de repositorio, incluyendo `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test`, pruebas de capacidades y arquitectura y `pnpm verify:slice --only smoke` donde estén disponibles. Ejecuta el job PostgreSQL vigente y los casos focales. Registra PASS, FAIL, SKIP o NOT_RUN por SHA.
- Repite pruebas de rol restringido, aislamiento A/B/A, cambio de política, idempotencia, CAS, claims, cancelación, pooling, replay, exportación e importación con corte y reintento. Los ensayos destructivos se limitan a un entorno desechable independiente.
- Repite medición fría, caliente y en reposo. Compara consultas, filas, bytes, frecuencia de sondeo y escalabilidad con datos ajenos sobre el mismo fixture y perfil de carga.
- Publica `recibos/AG12.md` con los commits incorporados, resultados reales, cobertura por entrada, operación para rollback y bloqueos del corte. CI en una rama de trabajo y CI del SHA integrado son comprobaciones separadas.

## Corte futuro con aprobación del founder

AG10 prepara el corte y un operador con autorización explícita lo ejecuta. Usa el checklist de [salida de Supabase](CIERRE.md#salida-de-supabase) para distinguir la independencia de la base de las demás dependencias del proveedor.

Exige copia recuperable y ensayo de restore, inventario de datos y dependencias, paridad de esquema y contadores, ventana y sincronización final. Detén admisión y drena API y workers coordinadamente. Protege el origen durante la reversión. Un retorno de DSN por sí solo no reconcilia efectos y escrituras ya admitidas en el nuevo destino. La operación productiva requiere aprobación propia.
