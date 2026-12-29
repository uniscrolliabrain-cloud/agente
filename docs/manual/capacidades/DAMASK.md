# Capacidades Damask (paquete C8 `agntia-damask`)

Damask ([vincent/damask](https://github.com/vincent/damask), servidor propio, sin fork) se añade detrás de Drive, en privado, como motor de versiones de archivos, vistas previas y lectura de escaneos. Drive sigue decidiendo carpetas, permisos y a quién se comparte. El plan y el relevo viven en el repositorio privado `agntia-wisdom`, rama `campana-damask-c8`.

Esta pieza es **MT1 (Leer) y MT2 (Escribir)** de la rama `damask-c8`: el adaptador C8 nativo. No une todavía Damask con Drive (MT3) ni crea pantallas.

## Piezas en este repositorio

| Pieza | Ruta |
|---|---|
| Paquete nativo C8 (manifiesto + 6 ejecutores) | `apps/server/src/engine/capabilities/damask-package.ts` |
| Instalador nativo registrado (`agntia-damask`) | `apps/server/src/capability-installations.ts` |
| Pin del paquete | `scripts/pin-damask.ts` |
| Pruebas unitarias | `tests/capacidades/damask-package.test.ts` |

## Capacidades

| Capacidad | Lee/Escribe | Llamada a Damask | Entrada |
|---|---|---|---|
| `damask.asset.list` | Lee | `GET /api/v1/assets` | `limit` (1–50), `cursor`, `q`, `projectId`, `folderId`, `mime`, `tags`, `sort` |
| `damask.asset.get` | Lee | `GET /api/v1/assets/{id}` | `assetId` |
| `damask.version.list` | Lee | `GET /api/v1/assets/{id}` + `GET /api/v1/assets/{id}/versions` | `assetId` |
| `damask.thumbnail.get` | Lee | `GET /api/v1/assets/{id}` + `/thumb` o `/versions/{vid}/thumb` | `assetId`, `versionId` opcional |
| `damask.version.upload` | Escribe | `POST /api/v1/assets/{id}/versions` (multipart `file`, `comment`) | `assetId`, `filename`, `content_base64`, `mimeType`, `comment` |
| `damask.version.restore` | Escribe | `POST /api/v1/assets/{id}/versions/{vid}/restore` | `assetId`, `versionId` |

Cada ejecución empieza por `GET /api/v1/workspace/me` y comprueba que el espacio de trabajo y el usuario son los del vínculo del tenant. Las respuestas con `workspace_id` de otro espacio se rechazan (`DAMASK_RESPONSE_SCOPE_DENIED`). Subir una versión conserva la anterior: es un efecto `write` reversible. Restaurar solo cambia cuál es la actual.

Límites de esta primera versión: subida por base64 de hasta 8 MB (Damask admite 100 MB; los más grandes siguen en Drive), miniatura hasta 2 MB, tiempo máximo 20 s de lectura y 60 s de escritura.

## Activación (configuración confiable del host)

1. Imprime el pin:

   ```sh
   pnpm exec tsx scripts/pin-damask.ts
   ```

2. Añádelo a `CAPABILITY_PACKAGE_PINS` (paquete `agntia-damask` 1.0.0, sin `artifactDigest` porque el instalador es nativo).
3. Define `DAMASK_URL` y `DAMASK_CAPABILITY_BINDINGS_JSON`:

   ```json
   {"<tenantId>":{"workspaceId":"<id>","serviceUserId":"<id>","token":"<token API>","role":"viewer|editor"}}
   ```

   El token es de un usuario API de **un solo espacio de trabajo** de Damask. `role: "viewer"` solo permite leer; `role: "editor"` permite además escribir versiones. Si falta el vínculo del tenant, la ejecución falla con `DAMASK_WORKSPACE_BINDING_REQUIRED` sin hacer red. Un vínculo `viewer` que intenta escribir falla con `DAMASK_WRITE_ROLE_REQUIRED` sin hacer red. Ni el espacio, ni el usuario, ni la credencial salen de la entrada del modelo.
4. En modo gobernado (`TENANT_CAPABILITY_BUNDLES=required`, `CAPABILITY_RUNNER_PROFILE=governed_v2`), añade los ids al bundle de la empresa y a `allowedTools` del rol ejecutor.

## Contrato para la interfaz (los datos de Damask, sin pantalla nueva)

La interfaz la desarrolla otra instancia. Para enseñar versiones y miniaturas solo se necesitan las capacidades de lectura:

- **Lista de versiones**: `damask.version.list` devuelve `{ asset_id, versions: [{ id, version_num, mime_type, size, comment?, created_by?, created_at, is_current, variant_count, thumbnail_available }] }`, de la más nueva a la más antigua.
- **Miniatura**: `damask.thumbnail.get` devuelve `{ asset_id, version_id, content_type, size, base64 }` (JPEG). Si Damask todavía no la ha generado, falla con `DAMASK_HTTP_404`.
- **Ficha**: `damask.asset.get` devuelve `{ asset: { id, workspace_id, project_id?, folder_id?, original_filename, mime_type, size, width, height, tags, version_count, variant_count, created_at, updated_at } }`.
- **Escritura**: `damask.version.upload` y `damask.version.restore` están disponibles solo con vínculo `editor`; exigen el claim y la autorización del runner gobernado.

Estados y errores: `DAMASK_HTTP_<código>` (401 credencial, 403 rol, 404 no está o miniatura no lista, 409 versión idéntica o ya actual, 413 límite del espacio), `DAMASK_WORKSPACE_BINDING_REQUIRED`, `DAMASK_WRITE_ROLE_REQUIRED`, `DAMASK_CREDENTIAL_SCOPE_DENIED`, `DAMASK_RESPONSE_SCOPE_DENIED`, `DAMASK_INPUT_TOO_LARGE`, `DAMASK_INVALID_INPUT`.

## Estado

En el código, con sus pruebas unitarias. **No encendido**: el servidor aún no tiene variables de Damask ni el vínculo de ningún tenant. MT0–MT2 hechos en la rama `damask-c8`; MT3 (unirlo a Drive) espera el sí del fundador; MT4–MT8 van después.
