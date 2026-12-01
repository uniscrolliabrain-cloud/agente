# C07 — Revisión 2 de los patchsets

```yaml
report_id: C07
revision: 2
supersedes: reports/C07.md §2 (PS-01…PS-10)
status: DESIGN_READY (preimágenes verificadas; PS-09/PS-10 siguen NEED_EVIDENCE)
base_sha: 8257d669
evidence: reports/R05-REV2.md, reports/EVIDENCE-R05-REV2.md
applied: []
```

Cambios respecto a C07 rev1: los diez patchsets se **reordenan por dependencia real** y se añaden tres (PS-11, PS-12, PS-13) que la evidencia nueva obliga a reconocer. También cambia el criterio: un patchset no "arregla la compilación", **consolida una garantía** de alguno de los cinco linajes (TRANS, Cognition V2, VIVA, FRACTAL, AGNTES).

## 1. Orden de aplicación (por dependencia, no por prioridad nominal)

```
PS-08  integrar main en candidato        ← primero, o todo lo demás se calcula sobre base vieja
  ├─ PS-11  regex de video                ┐
  ├─ PS-12  tipos únicos / headers        ├─ dejan el árbol compilando
  └─ PS-01  SQL tenant                    ┘
      ├─ PS-02  guarda C10
      ├─ PS-03/04/05  fixtures
      ├─ PS-06  memoria longitudinal
      ├─ PS-13  config JEV/slow + montaje
      └─ PS-07  compilador único         ← último: invalida digests
PS-09 / PS-10  guardas S04–S06            ← NEED_EVIDENCE, no bloquean
```

Regla: **nada se aplica en `main`**. Todo en `convergence/rondaII`, con un commit por patchset.

## 2. Los trece patchsets

### PS-01 · SQL de scoping por tenant sin `$` — P0
- **Preimagen** (`apps/server/src/db.ts:312`, solo VIVA): `sql += \` AND left(owner,length(${params.length}::text))=${params.length}::text\`;`
- **Defecto**: el parámetro se interpola como `3` en lugar de `$3`; PostgreSQL responde `42P18 could not determine data type of parameter $3`. Reproducido.
- **Postimagen**: `left(owner,length($${params.length}::text))=$${params.length}::text`
- **Prueba**: `trans02-human-journal` + consulta con prefijo de longitud ≠ 2 y owner exacto sobre PG 17; debe devolver filas, no vacío.
- **Rollback**: revert del commit (1 línea).
- **Riesgo**: cambia semántica de comparación de prefijo; probar `owner` exacto, prefijo corto y prefijo con `%`/`_`.

### PS-02 · Guarda `RECONCILIATION_CROSSWALK_SET` — P1
- **Preimagen** (`scripts/lib/viva-reconciliation.ts`, `buildReconciliation`): acepta un crosswalk incompleto y calcula denominador sobre el subconjunto presente.
- **Postimagen**: rechazo explícito cuando el conjunto de IDs del crosswalk no cubre el inventario esperado, con error tipado; el *positive slice* debe seguir verde.
- **Prueba**: 4 tests que hoy esperan rechazo + 1 positivo; el denominador se define antes de codificar.
- **Rollback**: revert; la guarda es aditiva.
- **Riesgo**: una guarda demasiado estricta tumba el positivo. Mitigación: definir el denominador en el patchset, no en el test.

### PS-03/04/05 · Fixtures al contrato vigente — P2 (test-only)
- **PS-03** `tests/viva-persona-reconciliation.test.ts` — 5 sitios: `{enabled, owners:string[], sopIds:string[]}` contra `{owners:never[], sopIds:never[]}` inferido del uso. 5 errores TS + 5 fallos.
- **PS-04** `tests/viva04-admission.test.ts` — 4 sitios: falta `corpus{threadId,runId,inputEventId}` y `consentDigest`.
- **PS-05** `tests/viva-turn-evidence.test.ts` — `stages.fast: string` contra unión cerrada `"partial"|"confirmed"|"absent"`.
- **Prueba**: `tsc --noEmit` 0 errores en esos archivos; las suites pasan sin tocar el esquema.
- **Prohibido**: relajar el schema para que el fixture pase. Se ajusta el fixture.
- **Rollback**: revert (test-only).

### PS-06 · Montar la memoria longitudinal — P1
- **Preimagen**: `installLongitudinal`/`LongitudinalMemory` con 0 apariciones en producción; el único call site (`runtime.ts:46`) no pasa el 4.º argumento del facade (`context.ts:65` ya acepta `Pick<LongitudinalMemory,"context">`).
- **Postimagen**: bootstrap que construye **un** `LongitudinalMemory` por proceso y lo inyecta en el facade; `installLongitudinal` en la ruta de migración, no en el constructor.
- **Prueba**: `tests/trans05-longitudinal-mounted` con montaje real (hoy inexistente) + `assertAuthorized` antes **y** después de leer.
- **Rollback**: revert; el facade acepta `undefined` y el comportamiento vuelve a ser el actual.
- **Riesgo**: doble inyección o memoria sin aislamiento por actor. Mitigación: un único productor, scope obligatorio.

### PS-07 · Compilador único de actores — P1
- **Preimagen**: `packages/domain/src/actors/` no existe en `main`; FRACTAL `49d8edd1` (47 L, sin `compileActor` ni procedencia); AGNTES=VIVA `ea7b395d` (91 L, endurecido); `manifest.ts` FRACTAL `a69f68aa` ≠ `e7e35f4e`.
- **Postimagen**: un solo dueño del directorio con el linaje endurecido; se retira el compilador de FRACTAL; `fractal.ts`/`projections.ts`/`ui-projection.ts` desde el linaje endurecido; corpus intacto.
- **Prueba**: `viva-actor-compiler` (procedencia, alias, assignments, candidate), `viva-fractal-catalog` (12 drafts + cuarentena Juan), `provision-vertical-slice`.
- **Rollback**: revert del commit; los digests emitidos con el compilador retirado deben re-staging, no sobrescritura.
- **Riesgo**: digests y aprobaciones previas invalidadas. Mitigación: re-staging gobernado documentado en el mismo commit.
- **Pérdida funcional esperada: ninguna medida.** FRACTAL ⊂ endurecido en garantías; la cuarentena vive en `fractal.ts`, que se conserva.

### PS-08 · Integrar `main` en candidato — P0 operativo
- **Preimagen**: `agntes` 527 commits detrás, `viva` 539 detrás.
- **Postimagen**: `convergence/rondaII` = `main 8257d669` + los deltas elegidos, un commit por delta, sin tocar ramas fuente.
- **Prueba**: `pnpm install --frozen-lockfile`, `typecheck`, `gate` 10/10 antes de aplicar nada más.
- **Rollback**: la rama se descarta; `main` nunca se modificó.
- **Riesgo**: reintroducir conflictos en S04–S06. Mitigación: sellar esos 3 archivos antes, o revisar hunk a hunk.

### PS-09 · CapabilityRunner: guardas de suma — P1, NEED_EVIDENCE
- **Preimagen**: blobs divergentes por rama (`2bfd8831` base / `84649699` main / `7ae1930e` agntes / `d517377c` viva).
- **Qué consolida**: que la suma de resultados parciales no exceda el presupuesto declarado.
- **Estado**: los hunks exactos siguen sin verificar contra `main` actual. **No se aplica a ciegas.**

### PS-10 · SOPExecutor: conjunción verificada — P1, posible NO_OP
- **Preimagen**: tres versiones semánticamente equivalentes de `outcome` (`d4b7f59e` / `006ce2ae` / `4fb6cf17` / `650fca4c`).
- **Estado**: puede que la conjunción ya exista en `main`. Antes de parchear: diff semántico, no textual.

### PS-11 · Regex de video sin doble escape — P1 (nuevo)
- **Preimagen** (`apps/server/src/engine/capabilities/video-render-result.ts:14`, rama AGNTES):
  `/^(podcast|clip-\\\\d{2})\\\\.mp4$/` — el literal TS contiene **doble** barra, así que la regex exige una barra invertida literal antes de `.mp4`.
- **Defecto**: toda salida legítima (`…/podcast.mp4`) se rechaza con `VIDEO_OUTPUT_SCOPE`. Reproducido aislado: `slice = "podcast.mp4"` → error.
- **Postimagen**: `/^(podcast|clip-\d{2})\.mp4$/`
- **Prueba**: `G38` verde y, además, caso negativo (`…/otro.mp4`, duplicado, `srt` desalineado) sigue rechazando.
- **Rollback**: revert (1 carácter).
- **Nota de causa**: es la **tercera** aparición del mismo patrón (escape escrito para un literal de cadena, aplicado a una regex; antes `ESCAPE '\\\\'` y el `$` de `db.ts`). Merece una regla de revisión, no solo un parche.

### PS-12 · Tipos únicos y headers estándar — P2 (nuevo)
- **Preimagen**:
  - `apps/server/src/engine/observer/runtime-binding.ts` — TS2719 en las **tres** ramas: dos declaraciones del mismo tipo, no relacionadas.
  - `apps/server/src/engine/events/exporters/otel.ts:27` (A y V) — `Headers.keys` no existe en el tipo usado.
  - `apps/server/src/engine/observability/lifecycle.ts:23` (F) — unión `{Authorization:string}|{Authorization?:undefined}` no asignable a `Readonly<Record<string,string>>`.
- **Postimagen**: un solo dueño del tipo de `runtime-binding`; headers construidos como `Record<string,string>` estándar.
- **Prueba**: `tsc --noEmit` exit 0 en las tres ramas (hoy 16 / 2 / 21 errores).
- **Rollback**: revert por archivo.

### PS-13 · Configuración JEV/slow y montaje de JEV — P1 (nuevo, no es código de producto)
- **Preimagen**:
  - `jev-composition.ts` lee `JEV_OPENROUTER_API_KEY` (fallback `OPENROUTER_API_KEY`) y `JEV_MODEL`.
  - `llm-config.ts` lee `OPEN_ROUTER_API_KEY` para la lane lenta (guion bajo deliberado: "cuenta antigua separada para Slow").
  - Doppler (`agntiapro` / `dev_campaign_transversal_leads_ia`) tiene `JEV_API_KEY`, `OPENROUTER_API_KEY`, `MUSE_API_KEY`; **no** tiene `JEV_OPENROUTER_API_KEY`, `JEV_MODEL` ni `OPEN_ROUTER_API_KEY`.
  - `app.ts:167` monta JEV **solo si** `options.jevEgressPolicies` existe; no hay productor en el repo.
- **Postimagen** (a decidir, dos opciones válidas):
  - (a) renombrar en Doppler a los nombres que el código ya lee, o
  - (b) aceptar alias explícitos en el lector de configuración.
  Más un productor de `JevEgressPolicy` por tenant (gobernanza, no secreto).
- **Prueba**: `pnpm connections` pasa de 0/47 a las claves presentes; `gate:cognition-v2` deja de citar C08 por credencial; **sin** sonda externa hasta autorización.
- **Rollback**: los alias son aditivos; los secretos no se versionan.
- **Prohibición**: ningún valor de secreto en el repo, en el commit, en el informe ni en el log.

## 3. Arquitectura única que resulta de los trece

```
main 8257d669  ── sustrato gobernado (gate 10/10, 1197 tests)
  ├─ TRANS 27 anclas + 64 suites        → criterios y comportamiento (se conserva, no se fusiona)
  ├─ Cognition V2                       → núcleo: memorias, atención, evidencia, RLS
  │    ├─ + PS-06  memoria longitudinal (L1 encendida)
  │    ├─ + PS-13  JEV + slow lane      (L2, L3 encendidas)
  │    └─ + PS-11/12                    (resultado y telemetría correctos)
  ├─ VIVA                               → autoridad, fences, receipts, observer
  │    └─ + PS-01/02/03-05              (2 defectos y 3 fixtures)
  ├─ FRACTAL                            → corpus: 25 identidades, 425 archivos, 12 drafts
  │    └─ + PS-07                       (compilador único, corpus intacto)
  └─ AGNTES                             → profesionales G01–G49 + consumo del catálogo
       └─ PS-09/10 tras evidencia
```

Cinco linajes, una arquitectura: **núcleo gobernado (main+TRANS+Cognition)**, **autoridad y evidencia (VIVA)**, **contenido profesional (FRACTAL)**, **ejecución profesional (AGNTES)**, **criterios de aceptación (TRANS)**. Ningún linaje aporta lo que otro ya tiene; todos aportan algo que los demás no tienen.

## 4. Criterio de aceptación del candidato

1. `pnpm install --frozen-lockfile` sin cambios de lockfile.
2. `pnpm typecheck` → **0 errores** (hoy 16 en AGNTES, 21 en VIVA, 2 en FRACTAL).
3. `pnpm gate` → 10/10, 0 fallos.
4. PG 17 desechable: `cognition-v2-rls`, `rls-modules`, `postgres`, `kernel-receipts`, `delivery-recovery`, `workers`, `backfill`, `jev-egress`, `trans01-preflight` → **34/34** (hoy 33/34, el 1 rojo por fixture).
5. Suites VIVA **212/212** (hoy 202/212) y AGNTES **28/28** (hoy 25/28).
6. `tests/trans05-longitudinal-mounted` con montaje real.
7. `viva-actor-compiler` + `viva-fractal-catalog` + `provision-vertical-slice` tras PS-07.
8. `gate:cognition-v2` re-ejecutado **después** de `gate` (dependencia de `artifacts/gate/report.json`).
