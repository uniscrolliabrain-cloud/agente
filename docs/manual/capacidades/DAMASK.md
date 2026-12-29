# Capacidades Damask (paquete C8 `agntia-damask`)

Damask ([vincent/damask](https://github.com/vincent/damask), servidor propio, sin fork) se añade detrás de Drive, en privado, como motor de versiones de archivos, vistas previas y lectura de escaneos. Drive sigue decidiendo carpetas, permisos y a quién se comparte. El plan y el relevo viven en el repositorio privado `agntia-wisdom`, rama `campana-damask-c8`.

Esta pieza cubre **MT1 (Leer), MT2 (Escribir), MT3 (unirlo a Drive) y MT4 (escanear)** en código. En modo gobernado las capacidades se usan como herramientas de los agentes a través del registro C8 (MT5); la pantalla la desarrolla otra instancia con el contrato de abajo (MT6). Falta encender y probar con el servidor real (MT7–MT8).

## Piezas en este repositorio

| Pieza | Ruta |
|---|---|
| Paquete nativo C8 (manifiesto + 9 ejecutores) | `apps/server/src/engine/capabilities/damask-package.ts` |
| Instalador nativo registrado (`agntia-damask`) | `apps/server/src/capability-installations.ts` |
| Puente Drive ↔ Damask (solo archivos elegidos) | `apps/server/src/espacio/damask-drive.ts` |
| Rutas de Drive para versiones | `apps/server/src/espacio/rutas.ts` (`/:id/damask`) |
| Lector de escaneos (imagen o PDF) con Gemini | `apps/server/src/engine/scan-reading.ts` |
| Pin del paquete | `scripts/pin-damask.ts` |
| Pruebas unitarias | `tests/capacidades/damask-package.test.ts` |

## Capacidades

| Capacidad | Lee/Escribe | Llamada a Damask | Entrada |
|---|---|---|---|
| `damask.asset.list` | Lee | `GET /api/v1/assets` | `limit` (1–50), `cursor`, `q`, `projectId`, `folderId`, `mime`, `tags`, `sort` |
| `damask.asset.get` | Lee | `GET /api/v1/assets/{id}` | `assetId` |
| `damask.version.list` | Lee | `GET /api/v1/assets/{id}` + `GET /api/v1/assets/{id}/versions` | `assetId` |
| `damask.version.file` | Lee | `GET /api/v1/assets/{id}` + `/versions/{vid}/file` (hasta 8 MB) | `assetId`, `versionId` |
| `damask.thumbnail.get` | Lee | `GET /api/v1/assets/{id}` + `/thumb` o `/versions/{vid}/thumb` | `assetId`, `versionId` opcional |
| `damask.asset.text` | Lee | `GET /api/v1/assets/{id}` + `/file`, y lo lee el modelo | `assetId` |
| `damask.version.upload` | Escribe | `POST /api/v1/assets/{id}/versions` (multipart `file`, `comment`) | `assetId`, `filename`, `content_base64`, `mimeType`, `comment` |
| `damask.version.restore` | Escribe | `POST /api/v1/assets/{id}/versions/{vid}/restore` | `assetId`, `versionId` |
| `damask.asset.create` | Escribe | `POST /api/v1/assets` (multipart `file`, `comment`) | `filename`, `content_base64`, `mimeType`, `comment` |

Cada ejecución empieza por `GET /api/v1/workspace/me` y comprueba que el espacio de trabajo y el usuario son los del vínculo del tenant. Las respuestas con `workspace_id` de otro espacio se rechazan (`DAMASK_RESPONSE_SCOPE_DENIED`). Subir una versión conserva la anterior: es un efecto `write` reversible. Restaurar solo cambia cuál es la actual.

Límites de esta versión: subida por base64 de hasta 8 MB (Damask admite 100 MB; los más grandes siguen en Drive), miniatura hasta 2 MB, escaneo hasta 15 MB y 200 000 caracteres de texto, tiempo máximo 20 s de lectura y 60 s de escritura.

### Lectura de escaneos (MT4)

`damask.asset.text` acepta un PDF o una imagen (`image/png`, `image/jpeg`, `image/webp`) de Damask, descarga el original y pide el texto a Gemini. Usa el perfil de lectura que ya tenga la empresa (`KNOWLEDGE_RECORDING_LLM_MODEL` / `KNOWLEDGE_RECORDING_LLM_API_KEY`); nunca una clave global. Si no hay lector configurado falla sin red (`DAMASK_SCAN_READER_REQUIRED`); si el archivo no es imagen ni PDF, `DAMASK_UNSUPPORTED_SCAN`; si el proveedor falla, `DAMASK_SCAN_READ_FAILED`. El modelo trata el documento como datos y solo devuelve texto.

## Unión con Drive (MT3)

Solo los archivos elegidos guardan versiones en Damask. Drive manda: permisos, papelera, cuota y bytes siguen en Drive.

| Ruta | Qué hace |
|---|---|
| `GET /api/drive/:id/damask` | Estado: `{ activo, archivoId, archivo, assetId?, versiones }`. Con `activo: true` llama a `damask.version.list`. |
| `POST /api/drive/:id/damask` `{ activo: true }` | Alta: crea el asset en Damask con el contenido actual (`damask.asset.create`) y guarda el enlace en el store del tenant (`drive-damask`). Exige permiso de editar. Solo archivos de hasta 8 MB. |
| `POST /api/drive/:id/damask` `{ activo: false }` | Deja de guardar versiones. Lo que ya está en Damask no se borra. |
| `POST /api/drive/:id/damask/restaurar` `{ versionId }` | Solo el dueño del archivo. Descarga esa versión de Damask, la guarda en Drive como cambio de bytes y la marca como actual en Damask. |

Cuando cambian los bytes de un archivo enlazado (subida que reemplaza o guardado), Drive avisa y se sube una versión nueva a Damask (`damask.version.upload`) en segundo plano. Ese aviso nunca frena ni rompe Drive: si Damask falla, el archivo queda igual en Drive. El restaurado no genera otra versión nueva.

Las versiones de texto de los documentos de Drive (los que no son archivo) no se enlazan con Damask.

## Activación (configuración confiable del host)

1. Imprime el pin:

   ```sh
   pnpm exec tsx scripts/pin-damask.ts
   ```

   Pin actual (`agntia-damask` 1.1.0, sin `artifactDigest` porque el instalador es nativo):

   ```json
   {"packageName":"agntia-damask","version":"1.1.0","origin":"agntia-damask","manifestDigest":"6d776142e94cfb528a9dfa8519800987b86df562f246bb224a5ec368ff18541d"}
   ```

2. Añádelo a `CAPABILITY_PACKAGE_PINS`.
3. Define `DAMASK_URL` y `DAMASK_CAPABILITY_BINDINGS_JSON`:

   ```json
   {"<tenantId>":{"workspaceId":"<id>","serviceUserId":"<id>","token":"<token API>","role":"viewer|editor"}}
   ```

   El token es de un usuario API de **un solo espacio de trabajo** de Damask. `role: "viewer"` solo permite leer; `role: "editor"` permite además escribir versiones y dar de alta archivos. Si falta el vínculo del tenant, la ejecución falla con `DAMASK_WORKSPACE_BINDING_REQUIRED` sin hacer red. Un vínculo `viewer` que intenta escribir falla con `DAMASK_WRITE_ROLE_REQUIRED` sin hacer red. Ni el espacio, ni el usuario, ni la credencial salen de la entrada del modelo.
4. Para leer escaneos, define también `KNOWLEDGE_RECORDING_LLM_MODEL` (modelo `gemini-…`) y `KNOWLEDGE_RECORDING_LLM_API_KEY`; sin ellos `damask.asset.text` falla cerrado.
5. En modo gobernado (`TENANT_CAPABILITY_BUNDLES=required`, `CAPABILITY_RUNNER_PROFILE=governed_v2`), añade los ids al bundle de la empresa y a `allowedTools` del rol ejecutor. La unión con Drive solo necesita `DAMASK_URL` y el vínculo con `role: "editor"`; no necesita el pin.

## Contrato para la interfaz (los datos de Damask, sin pantalla nueva)

La interfaz la desarrolla otra instancia. Para enseñar versiones y miniaturas se necesita `GET /api/drive/:id/damask` y, si se llama a capacidades directamente:

- **Lista de versiones**: `damask.version.list` devuelve `{ asset_id, versions: [{ id, version_num, mime_type, size, comment?, created_by?, created_at, is_current, variant_count, thumbnail_available }] }`, de la más nueva a la más antigua.
- **Miniatura**: `damask.thumbnail.get` devuelve `{ asset_id, version_id, content_type, size, base64 }` (JPEG). Si Damask todavía no la ha generado, falla con `DAMASK_HTTP_404`.
- **Ficha**: `damask.asset.get` devuelve `{ asset: { id, workspace_id, project_id?, folder_id?, original_filename, mime_type, size, width, height, tags, version_count, variant_count, created_at, updated_at } }`.
- **Escaneo**: `damask.asset.text` devuelve `{ asset_id, mime_type, model, text }`.
- **Escritura**: `damask.version.upload`, `damask.version.restore` y `damask.asset.create` están disponibles solo con vínculo `editor`; exigen el claim y la autorización del runner gobernado.

Estados y errores: `DAMASK_HTTP_<código>` (401 credencial, 403 rol, 404 no está o miniatura no lista, 409 versión idéntica o ya actual, 413 límite del espacio), `DAMASK_WORKSPACE_BINDING_REQUIRED`, `DAMASK_WRITE_ROLE_REQUIRED`, `DAMASK_CREDENTIAL_SCOPE_DENIED`, `DAMASK_RESPONSE_SCOPE_DENIED`, `DAMASK_INPUT_TOO_LARGE`, `DAMASK_INVALID_INPUT`, `DAMASK_SCAN_READER_REQUIRED`, `DAMASK_UNSUPPORTED_SCAN`, `DAMASK_SCAN_READ_FAILED`. Las rutas de Drive traducen esos códigos a mensajes en español sin token.

## Estado

En el código, con pruebas unitarias del paquete contra un Damask simulado. **No encendido**: el servidor aún no tiene variables de Damask ni el vínculo de ningún tenant. No se ha probado contra un servidor Damask real ni contra Drive. MT7–MT8 (certificar y encender) van en el servidor, con el sí del fundador.
