# Handoff de Damask · MT0–MT2 (rama `damask-c8-mt2`)

29 de diciembre de 2026. Entrega para que el responsable haga las pruebas y la CI. El estado general de la campaña está en [DAMASK-C8.md](DAMASK-C8.md) y el manual y contrato están en [DAMASK.md](../manual/capacidades/DAMASK.md).

## Qué está hecho

Se empezó en la rama `damask-c8` (base `e32b578a1`) y todo se pasó a la rama nueva `damask-c8-mt2`. No hay Damask en `main`.

| Pieza | Ruta |
|---|---|
| Paquete C8 nativo `agntia-damask` (manifiesto + 6 ejecutores) | `apps/server/src/engine/capabilities/damask-package.ts` |
| Registro del instalador nativo (`agntia-damask`) | `apps/server/src/capability-installations.ts` |
| Pin del paquete | `scripts/pin-damask.ts` |
| Pruebas unitarias con un Damask simulado | `tests/capacidades/damask-package.test.ts` |
| Variable de entorno documentada | `.env.example` (`DAMASK_URL`, `DAMASK_CAPABILITY_BINDINGS_JSON`) |
| Manual y contrato para la interfaz | `docs/manual/capacidades/DAMASK.md` |

Capacidades del paquete:

- Lectura: `damask.asset.list`, `damask.asset.get`, `damask.version.list`, `damask.thumbnail.get`.
- Escritura: `damask.version.upload` (subir versión nueva; la anterior se conserva) y `damask.version.restore` (poner una versión anterior como actual; no borra nada). Las dos exigen vínculo con `role: "editor"`.

Comportamiento:

- El host resuelve por tenant el vínculo `{workspaceId, serviceUserId, token, role}` desde variables de entorno. El modelo nunca aporta espacio, usuario ni credencial.
- Cada ejecución valida toda la entrada antes de la red, llama a `GET /api/v1/workspace/me` y comprueba que el espacio y el usuario son los del vínculo. Las respuestas con `workspace_id` de otro espacio se rechazan.
- Un vínculo `viewer` no escribe y falla sin hacer red (`DAMASK_WRITE_ROLE_REQUIRED`).
- Los errores no exponen el token. Códigos en el manual.
- Límites: subida base64 hasta 8 MB, miniatura hasta 2 MB, 20 s de lectura y 60 s de escritura.

Pin actual (manifiesto de 6 capacidades):

```json
{"packageName":"agntia-damask","version":"1.0.0","origin":"agntia-damask","manifestDigest":"a992e539f488a7496f9a55f852f41b7a2a1c2f15a456820146cbe2b84bbc6383"}
```

No lleva `artifactDigest` porque el instalador es nativo. Si se cambia el manifiesto, hay que volver a ejecutar `pnpm exec tsx scripts/pin-damask.ts`.

## Qué se ejecutó y con qué resultado

Ejecutado el 29-12-2026 en esta rama:

| Comprobación | Resultado |
|---|---|
| `corepack pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=60000 tests/capacidades/damask-package.test.ts` | PASS, 12 de 12 |
| `corepack pnpm typecheck` | PASS (exit 0) |
| `corepack pnpm exec tsx scripts/pin-damask.ts` | PASS; imprime el pin de arriba |

Lo que une la prueba es un Damask simulado con `fetchImpl` sustituido. **No se ha ejecutado contra un servidor Damask real ni contra Drive.** No se tocó el frontend.

## Qué falta

1. **Encenderlo**: definir `DAMASK_URL` y `DAMASK_CAPABILITY_BINDINGS_JSON` en el servidor, añadir el pin a `CAPABILITY_PACKAGE_PINS` y, en modo gobernado, los 6 ids al bundle de la empresa y a `allowedTools` del rol ejecutor. Hasta entonces las capacidades existen pero ningún tenant tiene vínculo.
2. **MT3 · Unir con Drive**: la ingesta de assets nuevos desde Drive, el alta de archivos elegidos y el paso de versiones a Damask. MT2 solo cubre versiones de un asset que ya existe en Damask. **Espera el sí del fundador**; el fundador ya dijo que Drive manda y Damask va detrás en privado.
3. **Prueba real**: probar la lectura y la escritura con un servidor Damask real y un token de un solo espacio.
4. **MT4 · Escaneos**: leer PDF e imágenes escaneadas (OCR).
5. **MT5 · Agentes y grafo**: conectar esto con las herramientas de agentes y el grafo.
6. **MT6 · Pantalla**: contrato ya documentado en `DAMASK.md` para la instancia de interfaz; no se creó pantalla.
7. **MT7–MT8 · Certificar y encender** en el servidor, con el sí del fundador.
8. **Mejoras pendientes**: subidas mayores de 8 MB (Damask admite 100 MB) y cambio de miniatura cuando Damask aún no la ha generado.

## Limitación conocida

No se pudo leer el plan de la campaña en el repositorio privado `agntia-wisdom` (`campana-damask-c8`, `HANDOFF.md`) porque no hay credenciales desde este entorno. Lo de arriba sigue el contexto maestro pegado en el chat y la API real de `vincent/damask`. Si el plan dice otra cosa, prevalece el plan.

## Cómo repetir las pruebas

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=60000 tests/capacidades/damask-package.test.ts
corepack pnpm typecheck
```

No se necesita servidor, base de datos ni variables de entorno para estas pruebas.
