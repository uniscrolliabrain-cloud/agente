# Historial y escaneos en Drive, con Damask

29 de diciembre de 2026, con las versiones de Drive rehechas el 31. **En curso.** La entrega está en la rama `damask-c8-mt2`; ver [DAMASK-HANDOFF.md](DAMASK-HANDOFF.md).

Drive sigue siendo donde se guarda y se comparte. [Damask](https://github.com/vincent/damask), un gestor multimedia libre, se añade detrás, en privado, como motor para tres cosas que hoy faltan: guardar las versiones de un archivo, enseñar miniaturas y leer escaneos en imagen. Drive decide siempre quién puede qué.

- El plan, los contratos, las pruebas y el relevo están en el repositorio privado `agntia-wisdom`, rama `campana-damask-c8`, carpeta `docs/11-campana-damask-c8/`. Se empieza por `HANDOFF.md`.
- Se imita la Gestoría: un paquete C8 nativo ([gestoria-package.ts](../../apps/server/src/engine/capabilities/gestoria-package.ts)) y un servicio privado al lado.
- No se crea otro almacén, otro grafo ni otros permisos.
- Aquí no se escriben direcciones internas, claves ni datos: este repositorio es público.

| Macroturno | Estado |
|---|---|
| MT0 Comprobar la base | Hecho: rutas de archivos, multimedia y Drive leídas; no hay código de Damask previo en `agente` |
| MT1 Leer · MT2 Escribir | Hecho: paquete `agntia-damask` 1.1.0 (6 lecturas, 3 escrituras), registro, pin y pruebas. Ver [DAMASK.md](../manual/capacidades/DAMASK.md) |
| MT3 Unirlo a Drive | Hecho en código: puente `damask-drive.ts` y rutas `/api/drive/:id/damask`; solo archivos elegidos, Drive manda |
| MT4 Escaneos | Hecho en código: `damask.asset.text` lee PDF e imágenes con el perfil de lectura de la empresa |
| MT5 Agentes y grafo | Hecho por registro C8: las capacidades ya están en el registro de herramientas; en modo gobernado falta añadirlas al bundle y a `allowedTools` del rol |
| MT6 Pantalla | Contrato documentado en [DAMASK.md](../manual/capacidades/DAMASK.md); no se creó pantalla ni se tocó el frontend |
| MT7 Certificar · MT8 Encender | En el servidor, con el sí del fundador: faltan variables, vínculo real y prueba con Damask real |

## Notas de continuidad

- **Base comprobada el 29-12-2026** (base `e32b578a1`, sin Damask en `main`): archivos en `apps/server/src/files.ts`, multimedia en `apps/server/src/media-routes.ts`, Drive en `apps/server/src/espacio/drive.ts`, API web `apps/web/src/api/mediateca.ts` y pantalla `apps/web/src/workspaces/knowledge-v1/Mediateca.tsx`. No se tocaron.
- **API real de Damask** (upstream `vincent/damask`, `main` del 29-12-2026): `/healthz` público; `/api/v1/*` con `Authorization: Bearer`; `GET /api/v1/workspace/me`; `GET/POST /api/v1/assets`; `GET /api/v1/assets/{id}`; `GET /api/v1/assets/{id}/file` y `/thumb`; `GET/POST /api/v1/assets/{id}/versions`; `POST /api/v1/assets/{id}/versions/{vid}/restore`; `GET .../versions/{vid}/file` y `/thumb`. Los tokens API de rol `viewer` son solo lectura; escribir exige `editor` u `owner`.
- **MT0–MT2**: `damask-package.ts`, registro en `capability-installations.ts`, `scripts/pin-damask.ts`, pruebas, variables en `.env.example` y manual.
- **MT3**: `apps/server/src/espacio/damask-drive.ts` (enlace por archivo en `drive-damask`, alta con `damask.asset.create`, versión nueva al cambiar bytes, restaurar), aviso `archivoCambiado` en `Drive` (no frena ni rompe Drive) y rutas en `apps/server/src/espacio/rutas.ts`. Cableado en `apps/server/src/app.ts`.
- **MT4**: `apps/server/src/engine/scan-reading.ts` (Gemini, solo texto) y capacidad `damask.asset.text`, cableada en `app.ts` con el perfil `KNOWLEDGE_RECORDING_LLM_*`.
- **Pendiente**: encenderlo (variables, pin en `CAPABILITY_PACKAGE_PINS`, vínculo del tenant y, en modo gobernado, bundle y `allowedTools`), prueba con el servidor real, subida de archivos mayores de 8 MB (Damask admite 100 MB), y MT7–MT8.
- **Unión con `main` (29-12-2026)**: `main` en `db40f3e78` unido con el merge commit `bf8d19092`; un conflicto en `app.ts` resuelto conservando `aCargoDe` y el aviso de Damask. Ver [DAMASK-INFORME.md](DAMASK-INFORME.md).
- **Entrega y pruebas ejecutadas**: ver [DAMASK-HANDOFF.md](DAMASK-HANDOFF.md).
