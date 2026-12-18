# 03 — Recibo: Ana y Carla en producción

- SHA de partida (origin/main): `c783baed391d7df8bb1568dbeaee0a914629a8f6` (PR #164 fusionado).
- SHA final: commit de este recibo en `cierre/03-ana-carla`.
- Archivos: solo `docs/cierre/03-RECIBO.md`. Sin cambios de código.
- Estado: BLOQUEADA. La minicampaña 03 es del Founder y exige acceso a producción.
## Comprobaciones

- `git fetch origin main:refs/remotes/origin/main` — exit 0.
- PR #164 en GitHub — PASS: fusionado en `main` como `c783baed3`.
- Despliegue de la 02 en producción — NOT_RUN: no hay acceso a Fly para verificarlo.
- Consulta read-only previa — NOT_RUN: falta `DATABASE_URL` de producción y no se encontró en el entorno.
- Publicación `ana-publicista,carla` — NOT_RUN: faltan `DATABASE_URL`, emails de owners sin inferir y `--confirmo` del Founder.
- Consulta read-only posterior y recibos — NOT_RUN: depende de la publicación.
- Prueba real en la app de producción — NOT_RUN: falta sesión real; no se probó el selector ni respuestas.
- `pnpm typecheck` y `pnpm test` — NOT_RUN: no hay cambios de código; solo recibo de bloqueo.
- `git diff --check` — exit 0.

## PASS / FAIL / NOT_RUN

- PASS: base actualizada y PR #164 fusionado.
- FAIL: ninguno de código.
- NOT_RUN: despliegue verificado, consulta previa, publicación, consulta posterior, prueba real y reinicio de API/worker.

## Pendientes

- Founder: confirmar despliegue de la 02 y ejecutar la publicación en producción con los emails vigentes.
- Repetir la consulta hasta ver siete identidades activas con recibo y las legacy intactas.
- Probar Ana y Carla en producción; si no aparecen, reiniciar API y worker.
- No se publicó, no se tocaron datos productivos, no hubo merge ni deploy.
