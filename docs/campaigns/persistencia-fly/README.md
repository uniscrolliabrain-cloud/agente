# Persistencia Fly en 120 turnos

Rama única `campaign/persistencia-fly/secuencial`. Base inicial de `main` `76df995b2540a46698214fe64c833cd8f2a6fdce`.

## Empieza aquí

Dale este encargo al GPT ejecutor. Úsalo de nuevo cuando retomes la conversación.

> En `uniscrolliabrain-cloud/agente`, abre `campaign/persistencia-fly/secuencial`. Lee `AGENTS.md` y `docs/campaigns/persistencia-fly/README.md`. Consulta `SEGUIMIENTO.md`, ejecuta exactamente el siguiente turno pendiente en esta rama, prueba y publica un commit. Si toca checkpoint, espera el resultado de Freebuff. Devuélveme el resultado, SHA y siguiente paso.

| Turnos | Área |
| --- | --- |
| [001–010](01-TURNOS-001-010.md) | Medición, fixtures y línea base |
| [011–020](02-TURNOS-011-020.md) | Store, conexiones y RLS |
| [021–030](03-TURNOS-021-030.md) | Eventos, secuencias y auditoría |
| [031–040](04-TURNOS-031-040.md) | Arranque y sondas |
| [041–050](05-TURNOS-041-050.md) | Identidad, membresías y sesiones |
| [051–060](06-TURNOS-051-060.md) | Workers, colas, leases y SOP |
| [061–070](07-TURNOS-061-070.md) | Chat, hilos e historial |
| [071–080](08-TURNOS-071-080.md) | Cognición, memoria, RAG y grafo |
| [081–090](09-TURNOS-081-090.md) | Proyecciones y workspaces |
| [091–100](10-TURNOS-091-100.md) | Observación y coste en reposo |
| [101–110](11-TURNOS-101-110.md) | Dependencias, backup y restauración en Fly |
| [111–120](12-TURNOS-111-120.md) | Reauditoría y entrega |

## Un turno por encargo

1. Actualiza la referencia de la rama y fija el SHA de entrada. Lee su ficha y los hallazgos del bloque en [CENSO.json](CENSO.json). Comprueba el consumidor real y las rutas en el árbol de trabajo. Los archivos indicados son el punto de entrada y el ámbito previsto; cualquier ajuste imprescindible se justifica en el recibo.
2. Reproduce el problema o demuestra que ya está resuelto. Define antes el presupuesto relevante de SQL, filas, bytes, latencia o reposo, con fixture y concurrencia. Selecciona la implementación canónica y conserva el contrato de autoridad, aislamiento, recepción de resultados y recuperación.
3. Implementa el cambio mínimo, ejecuta `pnpm typecheck`, la prueba focal de la ficha y `git diff --check`. Para TypeScript usa el runner del proyecto, por ejemplo `pnpm exec tsx --import ./tests/setup.ts --test tests/persistence.test.ts`. Usa PostgreSQL 17 desechable y rol restringido en pruebas de persistencia y RLS. Usa pgvector desechable cuando la ficha lo requiera. Invoca los servicios reales solo mediante una autorización separada.
4. Anota en [SEGUIMIENTO](SEGUIMIENTO.md) el resultado, la prueba, la medición y los hallazgos. Publica el cambio y su recibo en un commit `PF-NNN: <cambio>`. Un turno ya cubierto se registra con evidencia y un commit de recibo. Un fallo o bloqueo del criterio de salida se resuelve en ese mismo turno antes de seguir.
5. Mantén el trabajo en la rama única. Integra cambios concurrentes de `main` cuando sean relevantes y vuelve a verificar el SHA resultante. La revisión de Freebuff se vincula al candidato que realmente ejecutó. La promoción final a `main` y el despliegue requieren la decisión del founder.

### Receta para sustituir lecturas amplias

- Identidad conocida → `get` con su ámbito autorizado.
- Filtro por campo → selector parametrizado y limitado, con índice solo cuando la medida lo justifique.
- Recuento, agrupación o existencia → agregado en PostgreSQL, sin transportar filas completas.
- Recorrido legítimo → cursor, límite, orden estable y presupuesto de lotes. Cualquier API paginada devuelve una página por petición.

Conserva el Store, el Kernel, el Runtime, el Bus y Cognition existentes. Las propuestas de Slow, la admisión del Kernel y el efecto confirmado se acreditan con sus propios contratos y recibos. En trabajo ocioso cuenta actividad real. En latencia variable registra entorno y distribución; compara con el mismo escenario y fija como gates las métricas deterministas que puedas reproducir.

## Checkpoint con Freebuff

Pausa en **010, 020, 030, 040, 050, 060, 070, 080, 090, 100, 110 y 120**. Pásale a Freebuff este encargo y el SHA publicado. Trabaja sobre un checkout limpio de ese SHA, separado del checkout de GPT.

> Verifica el SHA indicado de `campaign/persistencia-fly/secuencial` en modo de pruebas. Lee las diez fichas del bloque y sus recibos. Comprueba SHA y limpieza, ejecuta `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test`, `pnpm test:capacidades`, `pnpm test:arquitectura` y `pnpm verify:slice --only smoke`. Ejecuta también las pruebas focales, de coste y PostgreSQL que exige ese bloque. Si cambió servidor o composición, ejecuta `pnpm verify:server-dist`. Usa fixtures y PostgreSQL desechable. Devuelve SHA, comandos, códigos de salida, casos omitidos, medidas y reproducción de cualquier fallo. Tu encargo es verificar. Los cambios al candidato los hace el GPT ejecutor.

En **120**, añade los `audit:*` y demás gates efectivos de `.github/workflows/ci.yml`, compila web si cambió y ejecuta la CI disponible sobre ese candidato. En la rama secuencial la CI general se puede ejecutar con `gh workflow run ci.yml --ref campaign/persistencia-fly/secuencial`. Para el fixture RLS usa `b01-rls-fixture.yml` con la misma referencia. Registra el alcance real de cada run y su `head_sha`.

Freebuff entrega `PASS`, `FAIL` o `BLOQUEADO`. El GPT anota el resultado en `SEGUIMIENTO.md` con el SHA que se probó. Un fallo obligatorio mantiene el checkpoint abierto; el mismo GPT corrige en la rama y Freebuff verifica el nuevo SHA. Ejecuta los checkpoints sobre fixtures desechables. Un skip o un run sobre otro SHA deja el control pendiente.

## Punto de partida

Producción usa PostgreSQL 17 en Fly. El cambio partió de base nueva. Fly y las dos configuraciones de Doppler (`prd` y `dev_campaign_transversal_leads_ia`) apuntan al destino. `agntia` se provisionó con su owner y siete profesionales gobernados. El último smoke registrado devolvió 200 tanto en `/api/health` como en `/api/health-deep`. Esta evidencia cubre el cambio de conexión y la disponibilidad, mientras que los turnos miden y corrigen el código. Los datos históricos de Supabase quedan fuera de esta campaña. El bloque 11 verifica dependencias residuales y restauración del esquema Fly con datos sintéticos. Cambios de credenciales, migraciones productivas, infraestructura, borrado del origen y prueba personal de OAuth quedan bajo su autorización correspondiente.

El [censo](CENSO.json) conserva las 166 referencias de la biopsia, con solapamientos, y su bloque responsable. Revalida cada entrada contra el código. El arranque, el trabajo ocioso, el coste por operación y el aislamiento deben tener evidencia independiente. Las ramas anteriores contienen trazabilidad, incluido el plan granular de Claude **`0678add4`**, y la versión de planificación **`d107f3f0`**. La rama secuencial contiene las instrucciones vigentes para este encargo. [Biopsia original](https://github.com/uniscrolliabrain-cloud/agente/tree/26c02d6c42276d393ecd8e0d47b2a2c78eaa4901/docs/biopsia-minimalismo) · [Plan granular](https://github.com/uniscrolliabrain-cloud/agente/commit/0678add4d) · [Plan anterior](https://github.com/uniscrolliabrain-cloud/agente/commit/d107f3f0)
