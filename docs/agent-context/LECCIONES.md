# Lecciones aprendidas (trampas que ya costaron una sesión)

> v1 · 2026-12-08 · Estado: current
>
> Una línea por lección, con su origen. Las lecciones nuevas las propone el informe del agente y **las aprueba el founder** antes de entrar aquí. Si una lección deja de ser cierta, se borra en el mismo cambio que la invalida.

## Entorno y comandos

- `pnpm test` dentro de un `git worktree` intenta reinstalar dependencias. Usa los comandos `npx tsx …` de `AGENTS.md`. (core-04)
- Los tests de integración del bridge de Code fallan como root, porque la CLI exige un usuario sin privilegios (`CODE_REQUIRES_UNPRIVILEGED_USER`). Ejecútalos con un usuario normal o con `setpriv --reuid=65534 --regid=65534 --clear-groups env HOME=/tmp …`. (code-pmv/fluidez)
- Un clon con `remote.origin.fetch` limitado a una rama deja `origin/main` **desactualizado sin avisar**. Antes de decir "main no ha cambiado", ejecuta `git fetch origin +refs/heads/main:refs/remotes/origin/main` o `git ls-remote origin main`. (2026-12-08)
- La suite completa tarda unos 15 minutos. Lánzala al final y no la cortes a mitad, porque el resultado parcial no sirve. (core-05)
- Los tests importados desde `tests/` compilan el código web con la resolución `node16` del tsconfig raíz. Un módulo web que se quiera testear en Node no debe importar ficheros sin extensión: usa tipos estructurales o `.ts`. (code-run-ui)

## TypeScript, Zod y dominio

- `schema.partial().parse()` de Zod **rellena los valores por defecto**. Un PUT que solo renombraba un SOP lo reactivaba (`active: true`). En un patch, quédate solo con las claves que se enviaron. (core-05 S11)
- `AppError` tiene una unión cerrada de códigos HTTP. Si necesitas uno nuevo (p. ej. 428), amplía la unión en `packages/domain/src/errors.ts`. (core-05)
- Los pasos de un SOP requieren `title`. Si en un fixture falta, el error es un 500 genérico. (core-05)

## Multitenancy y datos

- `TenantScopedStore` guarda con la clave compuesta `tenant:owner`. Las consultas SQL crudas (`db.select`) tienen que pasar esa clave compuesta, no el owner pelado. (core-05, code-run)
- Con un scope activo, el tenant del scope manda sobre la membership del owner. Para escribir en un tenant en un test, envuelve la llamada en `runInTenantScope({ tenantId, actorId }, …)`. (core-05)
- Nunca resuelvas el owner o el tenant "adivinando", por ejemplo con el primer `agent-settings` global: sale de la clave durable de la fila. (core-05 S29)
- `stageApprovedPattern` escribe con el `Store` crudo y la admisión lee con `TenantScopedStore`. Antes de montar Pattern Factory hay que unificarlo. (core-05, residual)

## Runtime y efectos

- Aceptar un trabajo no es terminarlo, y terminar no es aceptar. Los recibos lo distinguen: `confirmed` de lanzamiento, `acceptance: "not_verified"`, `no_op` y `partial`. (core-05 S35, code-run)
- Un error `outcome_unknown` nunca se trata como opcional ni como "saltado": el efecto pudo ocurrir. (core-05 S18)
- Un handler puede devolver `status: "scheduled"` con `nextRunAt` para esperar sin ocupar el lease. Es el patrón para trabajos largos. (code-run)
- Un rechazo del proveedor **antes** de lanzar es `rejected_before_dispatch`: claim con `retrySafe`, se puede reintentar. Sin respuesta no hay prueba de que no hubo efecto, así que queda `outcome_unknown`. (code-run)
- Al contestar a una tarea profesional, `assignedTo` debe seguir siendo el rol ejecutor (`state.roleId`); si no, el worker no la retoma. (core-05 S19)

## Cognición y rendimiento

- En el stream del Fast, cualquier comprobación por token se multiplica por la longitud de la respuesta. Las garantías de revocación se dan con un monitor y una comprobación acotada en el tiempo, no por token. (code-pmv/fluidez)
- Cada mensaje a Agntia Code arranca el engine en frío: `tsx`, sandbox y OpenCode. Mide antes de optimizar con `code_run_timing` en los logs o `lastExit.timing` en `/health`. (code-pmv/fluidez)

## Proceso

- Un informe que dice "validación pendiente" es honesto; uno que dice "hecho" sin ejecución, no. Antes de construir encima de un aspecto sin validar, certifícalo. (core-06…08)
- Un hallazgo de la auditoría puede estar ya resuelto por otro aspecto: comprueba el código antes de parchear. Ejemplo: S33 ya lo resolvía `ADMISSION_DIGEST_V1` de core-03. (core-05)
