# Informe de Damask · unión con `main` (rama `damask-c8-mt2`)

29 de diciembre de 2026. Informe de entrega para el responsable. El detalle técnico está en [DAMASK-HANDOFF.md](DAMASK-HANDOFF.md), el estado de la campaña en [DAMASK-C8.md](DAMASK-C8.md) y el manual y contrato en [DAMASK.md](../manual/capacidades/DAMASK.md).

## Qué se hizo ahora

- Se bajó `main` a la rama `damask-c8-mt2`: `origin/main` en `db40f3e78` (41 commits nuevos desde la base de la rama).
- Se unió `main` en la rama con merge commit `bf8d19092`.
- Hubo **un solo conflicto**, en `apps/server/src/app.ts`: `main` añadió el responsable del espacio de juegos (`aCargoDe`) al crear `Drive` y la rama de Damask había añadido el aviso de cambio de bytes (`archivoCambiado`) en la misma línea. Se conservaron los dos: `Drive` se crea con `aCargoDe` y con el aviso del puente de Damask, y el puente `DamaskDrive` sigue cableado igual.
- No hubo otros conflictos. El resto de archivos de la rama (paquete `agntia-damask` 1.1.0, puente Drive, lector de escaneos, pruebas, manual, pin y `.env.example`) quedó intacto.

## Qué hay en la rama

| Pieza | Estado |
|---|---|
| Paquete C8 nativo `agntia-damask` 1.1.0, 9 capacidades (6 lecturas, 3 escrituras) | Hecho y probado con Damask simulado |
| Pin del paquete (`scripts/pin-damask.ts`) | Hecho |
| MT3 · Puente Drive ↔ Damask y rutas `/api/drive/:id/damask` | Hecho en código; sin prueba propia |
| MT4 · Lectura de escaneos con Gemini (`damask.asset.text`) | Hecho en código; sin prueba propia |
| MT5 · Agentes y grafo | Cubierto por el registro C8; falta configuración de bundle y `allowedTools` |
| MT6 · Pantalla | Solo contrato documentado; no se tocó el frontend |
| MT7–MT8 · Certificar y encender | Pendiente: faltan variables, vínculo real y prueba con Damask real |
| Documentación | Manual, estado, handoff y este informe |

## Comprobaciones ejecutadas

Ejecutadas el 29-12-2026 después de unir `main`:

| Comprobación | Resultado |
|---|---|
| `corepack pnpm typecheck` | PASS (exit 0) |
| `corepack pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=60000 tests/capacidades/damask-package.test.ts` | PASS, 14 de 14 |

## Qué no se comprobó

- No se ejecutó la suite completa ni la CI.
- Las pruebas usan un Damask simulado. **No se probó contra un servidor Damask real, ni Drive con el puente, ni Gemini.**
- El puente de Drive y el lector de escaneos no tienen prueba propia: se escribieron y el typecheck pasa.
- Antesala comprobada antes: `apagada`. No se abrió PR ni se hizo merge a `main`.

## Qué falta para encenderlo

1. Definir en el servidor `DAMASK_URL` y `DAMASK_CAPABILITY_BINDINGS_JSON` con un vínculo real del tenant.
2. Añadir el pin de 1.1.0 a `CAPABILITY_PACKAGE_PINS`.
3. En modo gobernado, añadir los 9 ids de capacidad al bundle de la empresa y a `allowedTools` del rol ejecutor.
4. Para escaneos, definir `KNOWLEDGE_RECORDING_LLM_MODEL` y `KNOWLEDGE_RECORDING_LLM_API_KEY`.
5. Hacer la prueba real (lectura, escritura, puente de Drive y escaneos) y revisar la forma real de `POST /api/v1/assets` de Damask.
6. Abrir PR hacia `main` cuando el responsable lo autorice.

## Cómo repetir las pruebas

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=60000 tests/capacidades/damask-package.test.ts
corepack pnpm typecheck
```

No se necesita servidor, base de datos ni variables de entorno para estas pruebas.
