# Código sin uso · 2026-12-24

Base: rama `campaign/sops-empresa`, HEAD `abc91a3c4`. Estudio de solo lectura. No se ha borrado nada.

**Regla principal: sin uso no es igual a muerto.** Un fichero sin referencias puede ser andamiaje para una función futura. Este informe solo clasifica; **no autoriza ni recomienda ningún borrado**. La decisión es del responsable.

La prueba de referencia es que el fichero no se importa (ni estática ni dinámicamente), no lo llama ningún script de `package.json`, no lo usa ningún workflow y no lo referencia ninguna prueba. Que un documento de `docs/legacy/` lo nombre es evidencia histórica, no prueba de que sobre.

## 1. Andamiaje para uso futuro (`andamiaje · no borrar`)

Sin uso hoy, pero preparados para algo que se quiere usar después. No se tocan.

| Fichero | Líneas | Bytes | SHA-256 (12) | Qué es | Evidencia de intención |
| --- | ---: | ---: | --- | --- | --- |
| `apps/server/src/engine/events/exporters/kafka.ts` | 9 | 281 | `3a93aecdf8e0` | Interfaz vacía `KafkaSink` (stub) | El comentario dice «Cuando Kafka entre». Solo lo nombra otro comentario en `events/sinks/store.ts:66`. |
| `apps/server/src/engine/authority/response-edit-draft.ts` | 31 | 1596 | `3bbe14449a2d` | `buildResponseEditDraft` | Pieza de edición agéntica. La citan `docs/operaciones/2026-12-16/chat-editable/HANDOFF.md:12` y `MT03-SLOW-BINDING.md:11`. |
| `apps/server/src/engine/cognition/v2/response-edit-admission.ts` | 38 | 2287 | `b4203bb68333` | `admitResponseEdit` | Misma pieza de edición agéntica. |
| `apps/server/src/engine/cognition/v2/response-edit-reader.ts` | 41 | 2547 | `3df9e10597f2` | `responseEditSourceReader` | Misma pieza de edición agéntica. |
| `apps/server/src/engine/capabilities/branding-source.ts` | 35 | 2413 | `b49bf83fa416` | `createPublishedBrandPort` | Puerto de lectura de marca publicada. Lo citan informes de operaciones (`docs/operaciones/2026-12-14/.../CONV01.md:67`). |
| `apps/server/src/engine/notifications-stream.ts` | 81 | 2761 | `88ec18a54b68` | Variante V2 del stream de notificaciones | Sin imports. Ojo: usa `x-user-id` como autoridad; no montarla tal cual. La viva es `apps/server/src/notifications-stream.ts` (V1), montada en `app.ts:1387` y probada. |

Recomendación: conservar. Si se quiere dejar claro en el código, se puede añadir una marca de andamiaje en otra tarea autorizada; no se hace ahora.

## 2. Sin uso y sin intención futura localizada (`sin-uso · revisar con el responsable`)

Sin referencias vivas, pero **tampoco se borran**. Puede ser andamiaje no documentado. Hay que confirmarlo con quien lo diseñó.

| Fichero | Líneas | Bytes | SHA-256 (12) | Qué es | Observación |
| --- | ---: | ---: | --- | --- | --- |
| `apps/server/src/engine/authz/with-read.ts` | 55 | 2281 | `d643c133e2dc` | `withRead` (PDP + FieldFilter + AuditTrail) | Ningún import; solo comentarios `// WITH_READ_WIRE_V1` en rutas. Puede ser andamiaje de lectura con permisos. |
| `apps/server/src/middleware/user-header.ts` | 23 | 790 | `6d98f3bcd6a5` | `userHeaderMiddleware` | Su propio comentario dice que ya no se monta en `app.ts`. |
| `dev.ps1` | 94 | 5087 | `819f08b1790e` | Arranque Windows antiguo | Ninguna referencia en `package.json`, workflows ni scripts. |
| `scripts/audits/capture-log-samples.ps1` | 37 | 1578 | `13b2cdd06268` | Apoyo manual de logs | No se invoca desde ningún script, workflow ni `package.json`. `audit:anchors` solo lee `scripts/audits/blocks/*.ps1`. |
| `scripts/audits/check-secret-redaction.ps1` | 47 | 1949 | `a05b8f247a2d` | Revisión manual de redacción | Igual. |
| `scripts/audits/find-hanging-before.ps1` | 38 | 1709 | `4dffcba1aa14` | Diagnóstico de tests colgados | Igual. |
| `scripts/audits/test-coverage-report.ps1` | 40 | 1560 | `2f99a4051e4c` | Cobertura manual | Igual. |

Efecto de un hipotético borrado, solo si el responsable lo confirma: no cambia el comportamiento en ejecución; solo bajan recuentos de inventario y auditorías. No se ha hecho.

## 3. Limpieza mecánica de `package.json` (`limpieza · sin efecto en ejecución`)

Claves sin consumidores en código, tests ni workflows. No son andamiaje de código, pero se quitan solo si lo autorizas.

| Línea | Clave | Motivo |
| ---: | --- | --- |
| 15 | `// DEMO_SCRIPTS_V1` | Comentario metido como script. |
| 53 | `// GATE_SINGLE_ENTRYPOINT_V1` | Comentario metido como script. |
| 55 | `// VERTICAL_SLICE_VERIFY_V1` | Comentario metido como script. |
| 58 | `// CONNECTIONS_CLI_V1` | Comentario metido como script. |
| 61 | `// TRANS00_READINESS_V1` | Comentario metido como script. |
| 64 | `// TRANS06_DIAGNOSE_V1` | Comentario metido como script. |
| 76 | `SEED_AGENTS_REMOVED` | Resto de un seed que ya no existe. |

No quitar `dev:doppler` (`package.json:66`): `.doppler.yaml:7` lo menciona y `deploy.yml` usa Fly y Doppler.

## 4. No tocar

- Andamiaje de la sección 1: no se borra ni se modifica.
- Todo lo de la web: `apps/web/**` y `apps/ui-lab/**`. Fuera de alcance por instrucción.
- `docs/legacy/**`: evidencia histórica.
- `.github/workflows/deploy.yml`, `.doppler.yaml` y `package.json:66` (`dev:doppler`): configuración de despliegue actual hasta tener los datos del servidor.
- `apps/server/src/notifications-stream.ts` (V1): viva y sujeta a pruebas.

## 5. Totales

- `andamiaje`: 6 ficheros, 235 líneas, 11.885 bytes. No borrar.
- `sin-uso · revisar`: 7 ficheros, 334 líneas, 14.954 bytes. Sin borrar; pendiente de confirmar con el responsable.
- `package.json`: 7 claves sin consumidores; limpieza mecánica opcional.

## 6. Comprobación antes de cualquier cambio futuro

```bash
# 1. Confirmar referencias fuera de legacy y de estos informes
git grep -n -E 'kafka|with-read|user-header|response-edit|userHeaderMiddleware|withRead|branding-source' \
  -- ':!docs/legacy' ':!docs/observabilidad' ':!*lock*'

# 2. Verificar huellas
sha256sum apps/server/src/engine/events/exporters/kafka.ts \
  apps/server/src/engine/authz/with-read.ts \
  apps/server/src/middleware/user-header.ts \
  dev.ps1 scripts/audits/capture-log-samples.ps1 \
  scripts/audits/check-secret-redaction.ps1 \
  scripts/audits/find-hanging-before.ps1 scripts/audits/test-coverage-report.ps1

# 3. Si se autoriza un cambio: typecheck y gates focalizados
corepack pnpm typecheck
corepack pnpm -s audit:coherence
corepack pnpm -s audit:contracts
```

No se ejecutaron estas comprobaciones porque no se cambió nada.
