# Persistencia Fly en 120 turnos

Rama única `campaign/persistencia-fly/secuencial`. Base inicial de `main` `76df995b2540a46698214fe64c833cd8f2a6fdce`.

## Empieza aquí

Usa este encargo para ejecutar un turno o retomar con el mismo GPT.

> En `uniscrolliabrain-cloud/agente`, abre `campaign/persistencia-fly/secuencial`. Lee `AGENTS.md`, este README y `SEGUIMIENTO.md`. Implementa el siguiente turno con inspección estática del árbol real. Prepara la prueba focal y, si aplica, el instrumental de medición. Publica el cambio y su recibo en un commit y marca `IMPLEMENTADO`. Registra `NOT_RUN` para lo que requiera ejecución. Devuélveme el SHA, las comprobaciones pendientes y el siguiente paso. Cuando cierres el décimo turno del bloque, entrega el SHA a Codex para verificarlo.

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

## Implementación por turnos con GPT

1. Fija el SHA de entrada. Lee su ficha y los hallazgos del bloque en [CENSO.json](CENSO.json). Comprueba rutas, productores, consumidores y contratos en el código real. Justifica cualquier cambio de alcance imprescindible en el recibo.
2. Identifica el defecto observable o las pruebas existentes que podrían cubrirlo. Define antes el presupuesto relevante de SQL, filas, bytes, latencia o reposo, con fixture y concurrencia. Implementa el cambio mínimo y prepara la regresión que proteja el contrato.
3. Publica un commit `PF-NNN: <cambio>` en esta rama, con una fila `IMPLEMENTADO` en [SEGUIMIENTO](SEGUIMIENTO.md). Registra el comando exacto, el resultado esperado y `NOT_RUN` si falta ejecución. Cuando una ficha pide medir, reproducir o usar PostgreSQL, deja el instrumento y escenario listos para Codex. La medición real se incorpora al verificar.
4. Avanza por orden hasta el fin del bloque con los turnos implementados. Si detectas un fallo de contrato o necesitas un dato empírico que cambia la implementación siguiente, registra el punto concreto como `BLOQUEADO` y pide una comprobación focal de ese supuesto. Las demás pruebas pendientes se acumulan para el checkpoint.

### Receta para sustituir lecturas amplias

- Identidad conocida → `get` con su ámbito autorizado.
- Filtro por campo → selector parametrizado y limitado, con índice solo cuando la medida lo justifique.
- Recuento, agrupación o existencia → agregado en PostgreSQL, sin transportar filas completas.
- Recorrido legítimo → cursor, límite, orden estable y presupuesto de lotes. Cualquier API paginada devuelve una página por petición.

Conserva el Store, el Kernel, el Runtime, el Bus y Cognition existentes. Las propuestas de Slow, la admisión del Kernel y el efecto confirmado se acreditan con sus propios contratos y recibos. En trabajo ocioso cuenta actividad real. En latencia variable registra entorno y distribución; compara con el mismo escenario y fija como gates las métricas deterministas que puedas reproducir.

## Checkpoint con Codex

Pausa en **010, 020, 030, 040, 050, 060, 070, 080, 090, 100, 110 y 120**. El primer bloque conserva la verificación previa de 001. Pásale a Codex el SHA que contiene todos los turnos del bloque y este encargo.

> Verifica el SHA indicado de `campaign/persistencia-fly/secuencial`. Usa un checkout limpio de ese SHA o un run de CI fijado al mismo código. Lee las fichas y recibos del bloque. Ejecuta `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test`, `pnpm test:capacidades`, `pnpm test:arquitectura` y `pnpm verify:slice --only smoke`. Ejecuta las pruebas focales, las mediciones y los ensayos PostgreSQL pendientes de cada turno. Usa PostgreSQL 17 desechable y rol restringido para RLS, y pgvector cuando la ficha lo exija. Si cambia servidor o composición, ejecuta `pnpm verify:server-dist`. Devuelve SHA, comandos, códigos de salida, pruebas ejecutadas u omitidas, valores medidos frente al presupuesto y reproducción mínima de fallos.

En **120**, añade los `audit:*` y los gates efectivos de `.github/workflows/ci.yml`. Compila web si cambió. Para CI remota usa `gh workflow run ci.yml --ref campaign/persistencia-fly/secuencial` y, para el fixture RLS, `b01-rls-fixture.yml`. Coteja `head_sha` antes de usar un run como evidencia.

Codex registra el resultado en [SEGUIMIENTO](SEGUIMIENTO.md). `PASS` certifica el bloque y marca sus turnos `VERIFICADO`. Un fallo o prueba obligatoria pendiente mantiene abierto el checkpoint. GPT corrige en la misma rama y Codex verifica el SHA corregido. El siguiente bloque se abre con el checkpoint verde. La promoción a `main` y el despliegue requieren la decisión del founder.

## Punto de partida

Producción usa PostgreSQL 17 en Fly. El cambio partió de base nueva. Fly y las dos configuraciones de Doppler (`prd` y `dev_campaign_transversal_leads_ia`) apuntan al destino. `agntia` se provisionó con su owner y siete profesionales gobernados. El último smoke registrado devolvió 200 tanto en `/api/health` como en `/api/health-deep`. Esta evidencia cubre el cambio de conexión y la disponibilidad, mientras que los turnos miden y corrigen el código. Los datos históricos de Supabase quedan fuera de esta campaña. El bloque 11 verifica dependencias residuales y restauración del esquema Fly con datos sintéticos. Cambios de credenciales, migraciones productivas, infraestructura, borrado del origen y prueba personal de OAuth quedan bajo su autorización correspondiente.

El [censo](CENSO.json) conserva las 166 referencias de la biopsia, con solapamientos, y su bloque responsable. Revalida cada entrada contra el código. El arranque, el trabajo ocioso, el coste por operación y el aislamiento deben tener evidencia independiente. Las ramas anteriores contienen trazabilidad, incluido el plan granular de Claude **`0678add4`**, y la versión de planificación **`d107f3f0`**. La rama secuencial contiene las instrucciones vigentes para este encargo. [Biopsia original](https://github.com/uniscrolliabrain-cloud/agente/tree/26c02d6c42276d393ecd8e0d47b2a2c78eaa4901/docs/biopsia-minimalismo) · [Plan granular](https://github.com/uniscrolliabrain-cloud/agente/commit/0678add4d) · [Plan anterior](https://github.com/uniscrolliabrain-cloud/agente/commit/d107f3f0)
