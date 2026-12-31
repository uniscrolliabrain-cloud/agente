# Capacidades Damask (paquete C8 `agntia-damask`)

Damask ([vincent/damask](https://github.com/vincent/damask), servidor propio, sin fork) se añade detrás de Drive, en privado, como motor de versiones de archivos, vistas previas y lectura de escaneos. Drive sigue decidiendo carpetas, permisos y a quién se comparte. El plan y el relevo viven en el repositorio privado `agntia-wisdom`, rama `campana-damask-c8`.

Esta pieza cubre **MT1 (Leer), MT2 (Escribir), MT3 (unirlo a Drive) y MT4 (escanear)** en código, y la pantalla de versiones de Drive. En modo gobernado las capacidades se usan como herramientas de los agentes a través del registro C8 (MT5); el contrato de abajo es para quien haga más pantallas (MT6). Falta certificar en el servidor real (MT7–MT8).

## Piezas en este repositorio

| Pieza | Ruta |
|---|---|
| Paquete nativo C8 (manifiesto + 9 ejecutores) | `apps/server/src/engine/capabilities/damask-package.ts` |
| Instalador nativo registrado (`agntia-damask`) | `apps/server/src/capability-installations.ts` |
| Puente Drive ↔ Damask (solo archivos elegidos) | `apps/server/src/espacio/damask-drive.ts` |
| Cliente de Damask para Drive (archivos enteros, hasta 100 MB) | `apps/server/src/espacio/damask-cliente.ts` |
| Rutas de Drive para versiones | `apps/server/src/espacio/rutas.ts` (`/:id/damask`) |
| Lector de escaneos (imagen o PDF) con Gemini | `apps/server/src/engine/scan-reading.ts` |
| Pin del paquete | `scripts/pin-damask.ts` |
| Pantalla de versiones | `apps/web/src/workspaces/drive-v1/Versiones.tsx` |
| Pruebas | `tests/capacidades/damask-package.test.ts`, `tests/damask-drive.test.ts` |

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

Límites de las capacidades (Drive usa su propio cliente, hasta 100 MB): subida por base64 de hasta 8 MB (Damask admite 100 MB; los más grandes siguen en Drive), miniatura hasta 2 MB, escaneo hasta 15 MB y 200 000 caracteres de texto, tiempo máximo 20 s de lectura y 60 s de escritura.

### Lectura de escaneos (MT4)

`damask.asset.text` acepta un PDF o una imagen (`image/png`, `image/jpeg`, `image/webp`) de Damask, descarga el original y pide el texto a Gemini. Usa el perfil de lectura que ya tenga la empresa (`KNOWLEDGE_RECORDING_LLM_MODEL` / `KNOWLEDGE_RECORDING_LLM_API_KEY`); nunca una clave global. Si no hay lector configurado falla sin red (`DAMASK_SCAN_READER_REQUIRED`); si el archivo no es imagen ni PDF, `DAMASK_UNSUPPORTED_SCAN`; si el proveedor falla, `DAMASK_SCAN_READ_FAILED`. El modelo trata el documento como datos y solo devuelve texto.

## Unión con Drive

Solo los archivos elegidos guardan versiones en Damask. Drive manda: permisos, papelera, cuota y bytes siguen en Drive. En Damask cada archivo se llama con su id de Drive, nunca con su título.

| Ruta | Qué hace |
|---|---|
| `GET /api/drive/:id/damask` | `{ activo, archivoId, archivo, assetId?, esperando, versiones }`. Antes de contestar intenta subir lo que esperaba. Con `activo: false` enseña también la historia de antes. |
| `POST /api/drive/:id/damask` `{ activo: true }` | Guarda la versión de ahora y las que vengan. Si ya tuvo versiones, sigue con la misma historia. Exige permiso de editar. |
| `POST /api/drive/:id/damask` `{ activo: false }` | Deja de guardar versiones nuevas. No borra ninguna. |
| `POST /api/drive/:id/damask/restaurar` `{ versionId }` | Solo el dueño. Antes de volver atrás guarda la de ahora, si no estaba. Después pone la elegida en Drive y la marca como actual en Damask. |

**Ninguna versión se pierde.** Al cambiar un archivo con versiones, Drive no borra los bytes de antes hasta que Damask confirma que los tiene. Mientras tanto quedan apuntados en la ficha del archivo (`drive-damask`, campo `pendientes`) y suben en orden. Se reintenta al abrir las versiones y, como mucho una vez por minuto, al abrir Drive; también tras reiniciar el servidor. Si se corta la respuesta, Damask contesta 409 (idéntica) y no se repite.

**Borrar para siempre** borra también la copia de Damask. Si Damask no contesta, queda apuntado (`drive-damask-borrar`) y se termina después. En la papelera no se borra nada.

**Tope.** Con versiones, 100 MB por archivo: más grande se rechaza antes de subir. Sin versiones, el de Drive. La cola de espera ocupa disco en Drive hasta que Damask vuelve.

**Huellas.** Cada versión guardada apunta su SHA-256 y los `blob` de Drive que la tuvieron. `huellaActual` y `bytesDeHuella` permiten a las ramas citar un contenido exacto; las dos pasan por los permisos de Drive.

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

31 de diciembre de 2026. La unión con Drive está probada con un Damask simulado que se cae y se corta (`tests/damask-drive.test.ts`) y en local con el Damask real: versiones, volver atrás con los mismos bytes, 99 MB, apagarlo a media subida, y borrar uno de dos archivos con el mismo contenido. **NOT_RUN:** el servidor de producción, con su versión de Damask, y la lectura de escaneos con Gemini.
