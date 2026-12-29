# Historial y escaneos en Drive, con Damask

29 de diciembre de 2026. **En curso.** La entrega de MT0–MT2 está en la rama `damask-c8-mt2`; ver [DAMASK-HANDOFF.md](DAMASK-HANDOFF.md).

Drive sigue siendo donde se guarda y se comparte. [Damask](https://github.com/vincent/damask), un gestor multimedia libre, se añade detrás, en privado, como motor para tres cosas que hoy faltan: guardar las versiones de un archivo, enseñar miniaturas y leer escaneos en imagen. Drive decide siempre quién puede qué.

- El plan, los contratos, las pruebas y el relevo están en el repositorio privado `agntia-wisdom`, rama `campana-damask-c8`, carpeta `docs/11-campana-damask-c8/`. Se empieza por `HANDOFF.md`.
- Se imita la Gestoría: un paquete C8 nativo ([gestoria-package.ts](../../apps/server/src/engine/capabilities/gestoria-package.ts)) y un servicio privado al lado.
- No se crea otro almacén, otro grafo ni otros permisos.
- Aquí no se escriben direcciones internas, claves ni datos: este repositorio es público.

| Macroturno | Estado |
|---|---|
| MT0 Comprobar la base | Hecho: rutas de archivos, multimedia y Drive leídas; no hay código de Damask previo en `agente` |
| MT1 Leer · MT2 Escribir | Hecho: paquete `agntia-damask` (4 lecturas, 2 escrituras), registro, pin y pruebas. Ver [DAMASK.md](../manual/capacidades/DAMASK.md) |
| MT3 Unirlo a Drive | Espera el sí del fundador |
| MT4 Escaneos · MT5 Agentes y grafo · MT6 Pantalla | Después de MT3 |
| MT7 Certificar · MT8 Encender | En el servidor, con el sí del fundador |

## Notas de continuidad (MT0–MT2)

- **Base comprobada el 29-12-2026** (base `e32b578a1`, sin Damask en `main`): archivos en `apps/server/src/files.ts`, multimedia en `apps/server/src/media-routes.ts`, Drive en `apps/server/src/espacio/drive.ts`, API web `apps/web/src/api/mediateca.ts` y pantalla `apps/web/src/workspaces/knowledge-v1/Mediateca.tsx`. No se tocaron.
- **API real de Damask** (upstream `vincent/damask`, `main` del 29-12-2026): `/healthz` público; `/api/v1/*` con `Authorization: Bearer`; `GET /api/v1/workspace/me`; `GET/POST /api/v1/assets`; `GET /api/v1/assets/{id}`; `GET /api/v1/assets/{id}/file` y `/thumb`; `GET/POST /api/v1/assets/{id}/versions`; `POST /api/v1/assets/{id}/versions/{vid}/restore`; `GET .../versions/{vid}/file` y `/thumb`. Los tokens API de rol `viewer` son solo lectura; escribir exige `editor` u `owner`.
- **Hecho**: `apps/server/src/engine/capabilities/damask-package.ts`, registro en `apps/server/src/capability-installations.ts`, `scripts/pin-damask.ts`, `tests/capacidades/damask-package.test.ts`, variables en `.env.example` y manual en `docs/manual/capacidades/DAMASK.md`.
- **Pendiente**: encenderlo (variables y vínculo del tenant), unirlo a Drive (MT3), subida de archivos grandes, lectura de PDF escaneados (MT4) y prueba con el servidor real.
- **Entrega**: el detalle de lo hecho, las pruebas ejecutadas y lo que falta está en [DAMASK-HANDOFF.md](DAMASK-HANDOFF.md).
