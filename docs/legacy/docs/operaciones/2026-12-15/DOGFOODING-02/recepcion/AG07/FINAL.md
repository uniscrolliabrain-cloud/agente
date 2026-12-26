# AG07 — DOGFOODING-02 FINAL
## Entrega
Repo uniscrolliabrain-cloud/agente; rama campaign/dogfooding-02/ag07; base padre d7426827ef56c045edf758ff16ef615af4b02ae5 (PR #114 merged); base lanzamiento 354fac449583ec5ad99bbc8eb48ac9c5bbbcd048. HEAD exacto 4b813a456f834b59ccdc774374572905bdb14b19.
PR #117 https://github.com/uniscrolliabrain-cloud/agente/pull/117 contra campaign/dogfooding-02/cierre, abierto draft, no mergeado. Respuesta inicial mergeable=false, confirmar conflictos y CI; no afirmar integración.
## Cuatro recibos
- MT01 eddcd48d70f18d9b1081ebec5c7bccde29424e84: autorización inmutable de conexión, cuenta, generación y autorizante; regresión.
- MT02 68d4dbc4becbd40013df208fca09ab66dd5cd7fd: input/scope inmutables, errores privados redactados, cancelación; dos regresiones.
- MT03 293153e72a35f49daf24142403530ff4bc4208c6: fixture integrado de instalación y consumo por CapabilityRunner de ambos IDs, PDP y cancelación.
- MT04 4b813a456f834b59ccdc774374572905bdb14b19: procedencia validada y estable durante despacho; regresión.
5 archivos: apps/server/src/engine/capabilities/google-read-authorization.ts, google-read-package.ts (misma carpeta); tests/capacidades/google-read-authorization.test.ts, google-read-package.test.ts, google-read-vertical.test.ts. Cuatro commits, cinco pruebas añadidas, sin cambio de contrato ni composición central.
## Inventario y handoff
@agntia/google-drive-read 2.0.0; origin connector:google-workspace, contractVersion 1; factory createGoogleReadPackage, instalador installGoogleReadPackage, puerto createGoogleReadAuthorization(auth,authorizeSelfRead).
search_drive_files → GoogleClient.listDriveFiles, query/pageSize, single-page; read_drive_file → GoogleClient.readDriveFile, fileId, metadata/text/note. Ambas tool/read google-drive, low, idempotent, retryable false, requiresApproval false, salida hasta 512 KiB. Self-read OAuth, tenant/actor/owner, cuenta exacta, conexión/generación/autorizante, scopes Drive y PDP. Provenance source tenant/actor/connectionId/revision; cuenta privada y errores redactados. No nuevos permisos ni aliases. AG11 conserva propiedad de composición y pin; AG12 de proyección/recibos. Riesgos pendientes: cancelación después de revalidación asíncrona en runner compartido y exposición histórica de task.state; no certificar hasta revisar.
## Evidencias y comandos
source/factory observados. manifestDigest null (medir con generador existente), artifactDigest null (nativo sin tarball), artifact/run null. Tests focales, typecheck, build y CI por SHA NOT_RUN/NO_VERIFICADO. No checkout ejecutable con dependencias acreditado; no llamada real ni cuenta sandbox autorizada acreditada. Instalación, publicación, autorización, ejecución y certificación reales NO_VERIFICADO. Fixture no demuestra aceptación real.
En checkout convergido: pnpm install --frozen-lockfile; pnpm capability:pins @agntia/google-drive-read; pnpm typecheck; pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=120000 --test-force-exit tests/capacidades/google-read-*.test.ts. AG11 verifica digest/registro conjunto y API/worker; AG12 verifica evidencia redactada y acceso histórico. Prueba real solo con autorización explícita y cuenta sandbox; sin exfiltrar contenido.
Rollback: no activar pin candidato; si integrado, revertir PR por orquestador, revocar publicación y drenar tareas antes de retirar pin; preservar #114. No merge ni deploy por AG07.
4/4 MT entregados; candidato para revisión, no certificación.
