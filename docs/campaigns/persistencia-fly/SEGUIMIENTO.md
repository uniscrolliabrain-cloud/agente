# Seguimiento

- Último turno implementado: **002**.
- Último turno verificado: **001**.
- Próxima acción: turno **003**, [medir filas y bytes de respuesta](01-TURNOS-001-010.md#003--medir-filas-y-bytes-de-respuesta).
- Próximo checkpoint: **010**.
- Base de partida: `76df995b2540a46698214fe64c833cd8f2a6fdce`.

Actualiza el puntero al cerrar cada turno o checkpoint. GPT actualiza el último turno implementado y deja preparados los comandos. Codex actualiza el último turno verificado y el checkpoint. Actualiza los campos de arriba y añade solo la fila que corresponda. Para encontrar el commit del turno usa `git log --grep='^PF-NNN:'`; la fila se publica junto con el cambio y guarda el SHA de entrada.

## Turnos

| Turno | SHA de entrada | Estado | Pruebas y códigos de salida | Presupuesto frente a medido | Hallazgos o residual |
| --- | --- | --- | --- | --- | --- |
| 001 | `57297f64b980bf650237490c3c4fefbd279a0cb4` | VERIFICADO | [GitHub Actions 50499871145](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50499871145) sobre `9174084f65a9d0e793c151b8e757eafe6e8adc4e`. Instalación frozen, typecheck, fixture B01 14/14 y Cognition 5/5, cero omitidos. `git diff --check` local pasó. | Dos empresas con 2 hilos, 1 membresía, 1 tarea y 2 eventos cada una. Segundo perfil sube solo los hilos ajenos de 2 a 32 y conserva las filas propias. | El runner local agotó disco. PostgreSQL 17 y typecheck se verificaron en Actions. El instrumental de SQL comienza en 002 y la primera medición de ese turno corresponde al checkpoint 010. |

| 002 | `319b5fe5411a5b0ef67c3f48d684f4f4d301fe63` | IMPLEMENTADO | NOT_RUN: `pnpm typecheck`; `pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=90000 tests/core-02/records-rls.test.ts` con B01_RLS_FIXTURE_URL desechable; `git diff --check` pendiente. | Esperado 7 consultas y 7 filas por operación agrupada, ambos perfiles; consulta adicional inducida debe fallar. Medición pendiente. | Instrumentación exclusiva de fixture en pg.Client.query, incluye control transaccional y RLS; sin cambios en db.ts ni captura de parámetros. |

Estados de turno `IMPLEMENTADO`, `VERIFICADO` y `BLOQUEADO`. En el recibo de implementación registra inspección, comando focal esperado y `NOT_RUN` si queda para Codex. Separa presupuesto esperado de medición real. Una prueba obligatoria pendiente permite seguir implementando dentro del bloque si el turno siguiente no depende de su resultado. El checkpoint queda abierto hasta reunir evidencia.

## Checkpoints Codex

| Turno | SHA verificado | Estado | Ejecución o enlace | Fallos y siguiente acción |
| --- | --- | --- | --- | --- |

Estados de checkpoint `PASS`, `FAIL` y `BLOQUEADO`. Para `PASS`, el SHA verificado debe cubrir todo el código del bloque y los resultados de todos sus controles obligatorios. Un commit posterior que solo incorpore el recibo conserva la referencia al candidato. Si se modifica código, configuración o pruebas del bloque, repite el checkpoint.

## Biopsia y cierre

En [CENSO.json](CENSO.json), conserva cada ID y añade evidencia a medida que se resuelve. Estados de cierre `CORREGIDO`, `SOLAPADO` con ID canónico, `DESCARTADO_CON_EVIDENCIA` o `EXCEPCION_APROBADA` por el founder. Conserva los pendientes y bloqueos con prueba, responsable y alcance. Que cierre un hallazgo no acredita automáticamente otro que comparte archivos.

El checkpoint 120 entrega el SHA candidato, pruebas, comparación de coste, riesgos y resultado de la reauditoría. El orden de ejecución termina en el candidato verificado. La promoción y el despliegue son acciones posteriores del founder.
