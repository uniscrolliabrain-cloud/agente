# Handoff de Damask · MT0–MT4 (rama `damask-c8-mt2`)

29 de diciembre de 2026. Entrega para que el responsable haga las pruebas y la CI. El estado general de la campaña está en [DAMASK-C8.md](DAMASK-C8.md), el informe de la unión con `main` en [DAMASK-INFORME.md](DAMASK-INFORME.md) y el manual y contrato están en [DAMASK.md](../manual/capacidades/DAMASK.md).

La rama ya tiene `main` dentro: se unió `origin/main` en `db40f3e78` con el merge commit `bf8d19092`. El único conflicto fue en `apps/server/src/app.ts` y se conservaron `aCargoDe` (juegos) y el aviso `archivoCambiado` del puente. Después del merge pasan `pnpm typecheck` y las 14 pruebas del paquete.

## Qué está hecho

Se empezó en la rama `damask-c8` (base `e32b578a1`) y todo se pasó a la rama `damask-c8-mt2`. No hay Damask en `main`.

| Pieza | Ruta |
|---|---|
| Paquete C8 nativo `agntia-damask` 1.1.0 (manifiesto + 9 ejecutores) | `apps/server/src/engine/capabilities/damask-package.ts` |
| Registro del instalador nativo (`agntia-damask`) | `apps/server/src/capability-installations.ts` |
| Puente Drive ↔ Damask (MT3) | `apps/server/src/espacio/damask-drive.ts` |
| Aviso de cambio de bytes en Drive y rutas `/:id/damask` | `apps/server/src/espacio/drive.ts`, `apps/server/src/espacio/rutas.ts` |
| Lector de escaneos con Gemini (MT4) | `apps/server/src/engine/scan-reading.ts` |
| Cableado del paquete, del puente y del lector | `apps/server/src/app.ts` |
| Pin del paquete | `scripts/pin-damask.ts` |
| Pruebas unitarias con un Damask simulado | `tests/capacidades/damask-package.test.ts` |
| Variables de entorno documentadas | `.env.example` (`DAMASK_URL`, `DAMASK_CAPABILITY_BINDINGS_JSON`) |
| Manual y contrato para la interfaz | `docs/manual/capacidades/DAMASK.md` |

Capacidades del paquete:

- Lectura: `damask.asset.list`, `damask.asset.get`, `damask.version.list`, `damask.version.file`, `damask.thumbnail.get`, `damask.asset.text`.
- Escritura: `damask.version.upload` (subir versión nueva; la anterior se conserva), `damask.version.restore` (poner una versión anterior como actual; no borra nada) y `damask.asset.create` (dar de alta un archivo nuevo). Las tres exigen vínculo con `role: "editor"`.

Comportamiento:

- El host resuelve por tenant el vínculo `{workspaceId, serviceUserId, token, role}` desde variables de entorno. El modelo nunca aporta espacio, usuario ni credencial.
- Cada ejecución valida toda la entrada antes de la red, llama a `GET /api/v1/workspace/me` y comprueba que el espacio y el usuario son los del vínculo. Las respuestas con `workspace_id` de otro espacio se rechazan.
- Un vínculo `viewer` no escribe y falla sin hacer red (`DAMASK_WRITE_ROLE_REQUIRED`).
- Los errores no exponen el token. Códigos en el manual.
- Límites: subida base64 hasta 8 MB, miniatura hasta 2 MB, escaneo hasta 15 MB y 200 000 caracteres, 20 s de lectura y 60 s de escritura.

MT3 · Drive ↔ Damask:

- `GET /api/drive/:id/damask` devuelve si el archivo está enlazado y sus versiones. `POST` con `{ activo }` enlaza o deja de enlazar. `POST /api/drive/:id/damask/restaurar` con `{ versionId }` devuelve esa versión a Drive.
- Solo los archivos elegidos guardan versiones en Damask. Drive manda: permisos, papelera, cuota y bytes siguen en Drive. Solo archivos de hasta 8 MB.
- Al cambiar los bytes de un archivo enlazado, Drive avisa y se sube una versión nueva a Damask en segundo plano. El aviso nunca frena ni rompe Drive. El restaurado no crea otra versión.

MT4 · Escaneos:

- `damask.asset.text` descarga el original de Damask y pide el texto a Gemini con el perfil `KNOWLEDGE_RECORDING_LLM_*` de la empresa. Sin perfil falla sin red; el modelo solo devuelve texto y trata el documento como datos.

MT5 · Agentes y grafo: las capacidades quedan en el registro C8 y se usan como herramientas de los agentes; la unión con el grafo no necesita código nuevo. En modo gobernado falta añadir los ids al bundle de la empresa y a `allowedTools` del rol ejecutor.

MT6 · Pantalla: contrato en `DAMASK.md` y rutas de Drive listas. No se creó pantalla ni se tocó el frontend.

Pin actual (manifiesto de 9 capacidades):

```json
{"packageName":"agntia-damask","version":"1.1.0","origin":"agntia-damask","manifestDigest":"6d776142e94cfb528a9dfa8519800987b86df562f246bb224a5ec368ff18541d"}
```

No lleva `artifactDigest` porque el instalador es nativo. Si se cambia el manifiesto, hay que volver a ejecutar `pnpm exec tsx scripts/pin-damask.ts`.

## Qué se ejecutó y con qué resultado

Ejecutado el 29-12-2026 en esta rama:

| Comprobación | Resultado |
|---|---|
| `corepack pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=60000 tests/capacidades/damask-package.test.ts` | PASS, 14 de 14 |
| `corepack pnpm typecheck` | PASS (exit 0) |
| `corepack pnpm exec tsx scripts/pin-damask.ts` | PASS; imprime el pin de arriba |

Lo que une la prueba es un Damask simulado con `fetchImpl` sustituido. **No se ha ejecutado contra un servidor Damask real, ni contra Drive con el puente, ni contra Gemini.** No se ejecutó la suite completa ni la CI. El puente de Drive y el lector de escaneos no tienen prueba propia: se han escrito y el typecheck pasa.

## Qué falta

1. **Encenderlo**: definir `DAMASK_URL` y `DAMASK_CAPABILITY_BINDINGS_JSON` en el servidor, añadir el pin de 1.1.0 a `CAPABILITY_PACKAGE_PINS` y, en modo gobernado, los 9 ids al bundle de la empresa y a `allowedTools` del rol ejecutor. La unión con Drive solo necesita las variables y el vínculo `editor`. Para escaneos, además `KNOWLEDGE_RECORDING_LLM_MODEL` y `KNOWLEDGE_RECORDING_LLM_API_KEY`.
2. **Prueba real**: probar lectura, escritura, el puente de Drive y la lectura de escaneos contra un Damask real y un token de un solo espacio. Comprobar que `POST /api/v1/assets` de Damask devuelve `{ asset, version }` o solo el asset: el paquete acepta las dos formas.
3. **Mejoras pendientes**: subidas mayores de 8 MB (Damask admite 100 MB), cambio de miniatura cuando Damask aún no la ha generado, y lectura de escaneos desde Drive sin pasar por Damask.
4. **MT7–MT8 · Certificar y encender** en el servidor, con el sí del fundador.

## Limitación conocida

No se pudo leer el plan de la campaña en el repositorio privado `agntia-wisdom` (`campana-damask-c8`, `HANDOFF.md`) porque no hay credenciales desde este entorno. Lo de arriba sigue el contexto maestro pegado en el chat y la API real de `vincent/damask`. Si el plan dice otra cosa, prevalece el plan.

## Cómo repetir las pruebas

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=60000 tests/capacidades/damask-package.test.ts
corepack pnpm typecheck
```

No se necesita servidor, base de datos ni variables de entorno para estas pruebas.
