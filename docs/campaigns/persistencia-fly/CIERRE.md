# Condiciones de cierre de persistencia y minimalismo

La campaña entrega correcciones implementadas en las entradas reales, evidencia de coste y una migración ensayada, con una decisión de corte explícita. Aplica estas condiciones además del [encargo común](PROMPT.md) y de los [prompts por rama](README.md).

Cada turno se certifica contra sus diez pruebas de salida en una rama separada. El paso al siguiente turno requiere `PASS_MAIN`. La certificación integral de toda la biopsia se evalúa al final. [Protocolo por turno](CERTIFICAR.md)

## Cierre por hallazgo

Para cada entrada de [CENSO.json](CENSO.json), el responsable deja su disposición en el recibo. Preserva el ID original. Usa `CORREGIDO` con SHA y reproducción verde, `SOLAPADO` con el ID canónico y su resultado, `DESCARTADO_CON_EVIDENCIA` con la prueba o condición que lo invalida, o `EXCEPCION_APROBADA` con decisión expresa del founder, propietario y fecha de revisión. Para casos activos, usa `PENDIENTE`, `BLOQUEADO` o `NO_MEDIDO`, explica el bloqueo y publica el trabajo independiente.

Una entrada confirmada requiere corrección en código y evidencia antes del cierre, salvo excepción expresa. Un solapamiento hereda el estado del hallazgo que lo resuelve. Una hipótesis sin contraste suficiente sigue abierta. AG12 comprueba las referencias complementarias de UX, arranque, persistencia y observación, incluidos los cambios que la convergencia introduzca. El informe separa hallazgos cerrados, excepciones y pendientes e identifica los bloqueos del corte. Cualquier pendiente, presupuesto incumplido o prueba crítica sin resultados mantiene la certificación global abierta.

## Disciplina exigible antes de integrar

| Paso | Evidencia que debe existir |
| --- | --- |
| 1. Diseñar | Contrato, entradas normales, autoridad, consumidores, modo inactivo y SHA de partida. |
| 2. Presupuestar | Límites previos por operación y carga, dentro del contrato del circuito. Define dataset, perfil de concurrencia, métrica y método antes del primer commit funcional. |
| 3. Reutilizar | Componente canónico y sus consumidores comprobados, qué trabajo se evita y qué garantías se preservan. |
| 4. Implementar | Diff mínimo, prueba de reproducción y regresión, retirada de la ruta sustituida cuando sus consumidores queden migrados y derecho de reversión. |
| 5. Verificar función y seguridad | Casos positivos y negativos, aislamiento, revocación, idempotencia, integridad, errores y recuperación que apliquen al circuito. |
| 6. Verificar coste y escala | Antes y después con el mismo escenario y fixture. Mide SQL, filas, bytes, latencia, trabajo en reposo y consumo por concurrencia según el circuito. Contrasta cada valor con el límite previo. |
| 7. Integrar | El SHA integrado pasa los invariantes, con recibo, mediciones enlazadas, y excepciones identificadas. |

AG11 implementa comprobaciones ejecutables en los runners existentes del repo que se usen para integración. Cada equipo aporta aserciones de límites para operaciones deterministas de su circuito, como llamadas SQL o store, filas, tamaño de payload y sondeos en reposo. Las pruebas deben fallar ante una regresión inducida y pasar con el cambio. Para latencias sensibles al entorno, conserva un benchmark reproducible y un umbral de revisión con evidencia. AG12 verifica el gate en el flujo real de integración y el SHA final. Presupuestos posteriores a la implementación solo valen para la siguiente iteración, salvo revisión explícita y documentada de la hipótesis inicial.

## Salida de Supabase

El [plan concurrente de base vacía](GRANULAR.md) queda como opción de corte. El inventario de dependencias, la verificación de Fly y la restauración de fixtures siguen siendo comprobables en ambos caminos. Si el founder confirma base vacía, el operador documenta qué datos de Supabase quedan fuera del destino y verifica desde sus fuentes autorizadas las identidades y configuraciones que se vuelven a instalar.

1. **Inventario probado.** Identifica el origen real y todos sus consumidores, incluidos API, workers, jobs, herramientas, repos hijos y webhooks que dependan de Auth, Storage, Realtime o del pooler. Separa PostgreSQL principal y `BUSINESS_DATABASE_URL`. Cada dependencia queda con su sustitución probada, su continuidad autorizada o un bloqueo explícito.
2. **Ensayo integral.** AG10 entrega comandos reproducibles, automatización de exportación e importación y un ensayo que pruebe backup y restauración en un destino separado, reintento, reconciliación, capacidad, límites y rollback. Valida usuarios, identidad, sesiones, autoridad, miembros, hilos, memorias, embeddings, eventos, auditoría, SOPs, colas, recibos, claves de idempotencia y archivos con manifiestos por tenant y dominio. Verifica conectividad de todos los procesos y roles restringidos. Usa datos sintéticos al comienzo. El ensayo con datos reales y cualquier infraestructura adicional de pago tienen autorización específica.
3. **Corte verificable.** Tras aprobación del founder, un responsable identificado detiene admisión y escritores, drena trabajos, registra la frontera del delta, aplica la sincronización final y verifica paridad antes de cambiar API y workers juntos. Comprueba login, dos empresas, chat, runtime y persistencia desde la superficie pública. Vigila tráfico al origen y errores, deja una ventana de reversión y reconcilia cualquier escritura del destino antes de revertir. Conserva el origen y el backup hasta aceptación explícita.
4. **Prueba de independencia.** La separación de PostgreSQL solo se declara completada al verificar que la aplicación productiva usa el destino para sus lecturas y escrituras. La salida completa de Supabase requiere además cero dependencias activas de sus otros servicios, o queda abierta con un inventario de consumidores. La decisión de retirar el origen llega después de certificar independencia y capacidad de restauración.

El clúster Developer provisionado para ensayo tiene límites de plan. Antes de proponerlo como destino productivo, AG02 y AG10 deben medir memoria, CPU, conexiones, disco, crecimiento, backups y objetivos de recuperación con datos representativos y dejar capacidad suficiente para arranque y mantenimiento. Cualquier cambio de plan se autoriza aparte. [Infraestructura de ensayo](INFRA.md)
