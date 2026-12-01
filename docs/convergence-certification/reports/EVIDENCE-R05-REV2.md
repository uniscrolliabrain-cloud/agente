# EVIDENCIA — Macroturno de refinamiento de R05

```yaml
run_id: run-20261201-rondaI
checkpoint: R05-rev2
observed_at: "2026-12-01 15:45–16:30 UTC"
mode: READ_ONLY sobre ramas fuente
source_refs:
  agntes: integration/agntes @c8909181
  fractal: campaign/actors-fractal-consolidation @34b7db38
  viva: integration/viva-codex @a56c0464
  main: 8257d669
worktrees: wt-a, wt-f, wt-v (temporales, fuera de repo/, sin commits)
product_writes: 0
secrets_read: solo NOMBRES en Doppler; ningún valor
```

## 1. Entorno

| Componente | Valor |
|---|---|
| Node | v24.22.1 |
| pnpm | 11.19.0 (`~/.local`) |
| git | 2.43.0 |
| CPU / RAM / disco | 4 vCPU / 7,9 GiB / 28 GiB libres |
| Docker | **ausente** (`docker: command not found`; `sudo` bloqueado por `no new privileges`) |
| PostgreSQL | **17.12 real**, binarios portables theseus-rs, `initdb` propio |
| Cluster | `/tmp/pg17data`, puerto 55432, `listen_addresses=127.0.0.1`, `auth=trust` |
| Bases | `cogtest`, `apptest` (desechables) |
| Base productiva / Neon | **no contactadas** |

`postgres --version` → `PostgreSQL 17.12 on x86_64-pc-linux-gnu, compiled by gcc (Debian 12.2.0-14+deb12u1) 12.2.0, 64-bit`.

## 2. Árboles y compilación

```bash
git -C repo worktree add -f ../wt-a origin/integration/agntes --detach
git -C repo worktree add -f ../wt-f origin/campaign/actors-fractal-consolidation --detach
git -C repo worktree add -f ../wt-v origin/integration/viva-codex --detach
# en cada uno:
pnpm install --frozen-lockfile   # OK ×3, lockfile intacto
pnpm exec tsc --noEmit
```

| Árbol | exit | errores | archivos con error |
|---|---|---|---|
| wt-a (AGNTES) | 2 | **16** | agntes-conversation-profile 1, agntes-organization-instances 1, agntes-persona-instance 1, actions.ts 1, otel.ts 1, runtime-binding.ts 1, viva-persona-reconciliation 5, viva-turn-evidence 1, viva04-admission 4 |
| wt-f (FRACTAL) | 2 | **2** | observability/lifecycle.ts 1, observer/runtime-binding.ts 1 |
| wt-v (VIVA) | 2 | **21** | actions.ts 1, authz/pdp.ts 2, otel.ts 1, execution/outcome.ts 1, runtime-binding.ts 1, service.ts 4, viva-composition-boundary 1, viva-persona-reconciliation 5, viva-turn-evidence 1, viva04-admission 4 |

Comparación de conjuntos: AGNTES ⊂ VIVA en 8 errores; AGNTES añade **3 propios**; FRACTAL **no comparte ninguno**.

## 3. Suites

### 3.1 AGNTES (`tests/agntes-*.test.ts`)

```bash
pnpm exec tsx --import ./tests/setup.ts --test --test-concurrency=1 --test-timeout=60000 tests/agntes-*.test.ts
```

```
ℹ tests 28   ℹ pass 25   ℹ fail 3   ℹ skipped 0   ℹ duration_ms 11423
```

Fallos:

| Test | Error | Línea | Causa |
|---|---|---|---|
| G06.02 unresolved organization references… | `AGNTES_ORG_COMPOSITION_DIGEST` | `organization-instances.ts:29` | fixture `digest:"a"×64` no satisface el digest real |
| G07 eviction during principal revalidation… | `AssertionError` esperaba `/AGNTES_ORG_INSTANCE_CHANGED/` | test:38 | mismo fixture; nunca llega a la revalidación |
| G38 video result is bound to the requested render | `VIDEO_OUTPUT_SCOPE` | `video-render-result.ts:14` | regex sobre-escapada |

Reproducción aislada de G38 (script temporal en `/tmp`, sin tocar el repo):

```
url: /api/projects/aaaa…/renders/bbbb…/podcast.mp4
slice: podcast.mp4
ERR VIDEO_OUTPUT_SCOPE
```

Literal real en el fuente: `^(podcast|clip-\\\\d{2})\\\\.mp4$` → exige barra invertida literal.

### 3.2 FRACTAL (`tests/actors/*.test.ts`)

```bash
pnpm exec tsx --import ./tests/setup.ts --test --test-concurrency=1 --test-timeout=60000 "tests/actors/*.test.ts"
```

```
exit 0 — 18 pruebas, 18 pass
✔ organizational plan, compiler, manifest, projections, ui-projection (18 casos)
```

Suite completa de FRACTAL: **NO COMPLETADA**. El proceso se interrumpió por límite de recursos del entorno; no se reporta como PASS ni como FAIL.

### 3.3 FRACTAL consumido desde AGNTES

```bash
pnpm exec tsx --import ./tests/setup.ts --test tests/fractal-identity-reconciliation.test.ts \
  tests/fractal-reconciled-organization.test.ts tests/viva-fractal-catalog.test.ts \
  tests/mixed-organization.test.ts tests/human-professional-profile.test.ts
```

```
exit 0 — ℹ tests 12  ℹ pass 12  ℹ fail 0
✔ FRACTAL catalog compiles twelve pinned drafts, preserves all identities and quarantines Juan
```

### 3.4 VIVA (referencia de C03, sin re-ejecutar aquí)

212 pruebas, 202 pass, 10 fail (3 causas). Se mantiene tal cual; no se duplica el trabajo de C03.

## 4. Certificación PostgreSQL 17

```bash
export PATH="$HOME/.local/pg17/postgresql-17.12.0-x86_64-unknown-linux-gnu/bin:$PATH"
initdb -D /tmp/pg17data -U postgres --auth=trust
pg_ctl -D /tmp/pg17data -o "-p 55432 -c listen_addresses=127.0.0.1 -k /tmp" start
createdb cogtest; createdb apptest

COGNITION_TEST_POSTGRES_URL='postgres://postgres@127.0.0.1:55432/cogtest' \
DATABASE_URL='postgres://postgres@127.0.0.1:55432/apptest' \
pnpm exec tsx --import ./tests/setup.ts --test --test-concurrency=1 --test-timeout=120000 \
  tests/cognition-v2-rls.test.ts tests/cognition-v2-rls-modules.test.ts \
  tests/cognition-v2-postgres.test.ts tests/cognition-v2-kernel-receipts.test.ts \
  tests/cognition-v2-delivery-recovery.test.ts tests/cognition-v2-business-read.test.ts \
  tests/cognition-v2-jev-egress.test.ts tests/cognition-v2-backfill.test.ts \
  tests/cognition-v2-workers.test.ts tests/trans01-runtime-login-preflight.test.ts \
  tests/trans02-human-journal.test.ts
```

```
ℹ tests 34   ℹ pass 33   ℹ fail 1   ℹ duration_ms 36107
```

Verdes relevantes (extracto textual):

```
✔ restricted Postgres role isolates voice and cyber module records across tenants
✔ C01 restricted Postgres role: RLS rejects cross-tenant reads and writes without relying on SQL filters
✔ C01 native concurrent backfill journals one import across two connections
✔ C08 native concurrent workers admit one in-flight request and rollback quota with failed transaction
✔ C02 audit and notification effects rollback together with inbox, then recover from durable journal
✔ C02 native competing receipt workers commit one projection under tenant fence
✔ C02 real Postgres: pinned connections, concurrent rollback, atomic event ordering and kernel capture
```

Roja:

```
✖ Postgres human journal: two connections admit one run and rollback a failed capture
  assertion trans02-human-journal.test.ts:228  actual: [ 'human:7bde0da1…', '766c1100…' ]  expected: [ 'human:7bde0da1…' ]
```

Reproducida 2/2. Diagnóstico por consulta directa al journal (`cogtest`):

```
select tenant, human, prompt, proposed from … group by tenant
journal-<id>  | 1 | 1 | 0     ← por tenant: 1 turn.admitted + 1 prompt.rendered
journal-<id>  | 1 | 1 | 0
journal-<id>  | 1 | 1 | 0
```

Tipos presentes: `system.maintenance` 20, `cognition.v2.prompt.rendered` 3, `cognition.v2.turn.admitted` 3, `cognition.v2.record.proposed` 2, `policy.denied` 2.

Conclusión: **1 admisión humana por run** (invariante intacto, el perdedor de la carrera no escribe nada); el extra es `prompt.rendered`, evidencia legítima que el test no esperaba. Defecto **de expectativa**, no de producto. RLS forzada verificada en catálogo:

```
Policies (forced row security enabled) — cognition_tenant_isolation
USING (tenant = NULLIF(current_setting('app.tenant_id', true), ''))
```

## 5. Compiladores: comparación por blob

```bash
git -C repo hash-object ../wt-{a,f,v}/packages/domain/src/actors/compiler.ts
```

| Archivo | AGNTES | FRACTAL | VIVA |
|---|---|---|---|
| `compiler.ts` | `ea7b395d` | `49d8edd1` | `ea7b395d` |
| `manifest.ts` | `e7e35f4e` | `a69f68aa` | `e7e35f4e` |
| `fractal.ts` | `491b4482` | `ce12644c` | `491b4482` |
| `projections.ts` | `b8b79bb8` | `68d72cdf` | `b8b79bb8` |
| `ui-projection.ts` | `0f261d05` | `2fef95d0` | `0f261d05` |

`main`: `packages/domain/src/actors/` **no existe**.

Consumidores del endurecido: `scripts/actors/compile.ts:71`, `scripts/provision-vertical-slice.ts:492`, `scripts/lib/viva-actor-publication.ts:13,23`, `packages/domain/src/actors/fractal.ts:123`, `tests/viva-actor-compiler.test.ts:49-67`.

## 6. Configuración (solo nombres)

Doppler: workplace `AGNTIA PRO`, proyecto `agntiapro`, config única `dev_campaign_transversal_leads_ia` (70 nombres).

Presencia relevante: `JEV_API_KEY`, `OPENROUTER_API_KEY`, `MUSE_API_KEY`, `ANAM_API_KEY`, `ANAM_AVATAR_ID_2`, `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_APP_SECRET`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_BUSINESS_ACCOUNT_ID`, `WHATSAPP_VERIFY_TOKEN`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`, `GOOGLE_MAPS_API_KEY`, `DATABASE_URL`, `SUPABASE_DATABASE_URL`, `GEMINI_API_KEY`.

Ausencias relevantes: `JEV_OPENROUTER_API_KEY`, `JEV_MODEL`, `OPEN_ROUTER_API_KEY`, `OPENAI_API_KEY`, `FAST_LLM_API_KEY`, `SLOW_LLM_API_KEY`.

Contrato en código: `jev-composition.ts` (`JEV_OPENROUTER_API_KEY` → fallback `OPENROUTER_API_KEY`, `JEV_MODEL`), `llm-config.ts` (`OPEN_ROUTER_API_KEY` para slow; `MUSE_API_KEY` para fast; `DEFAULT_SLOW_MODEL=deepseek/deepseek-v3.2`, `DEFAULT_FAST_MODEL=muse-spark-1.3-contributor`), `scripts/lib/connections.ts` (47 contratos).

Montaje: `app.ts:167` JEV solo con `options.jevEgressPolicies` (sin productor); `runtime.ts:46` longitudinal sin 4.º argumento; `engine/model.ts:523,757` slow lane vía `configuredLaneProfile("slow")`; `/api/whatsapp` montado (2 rutas); `google-auth.ts`/`oauth-login.ts` montados.

Anam/ElevenLabs/GPT Image: aparecen **solo** en `scripts/lib/connections.ts`, `scripts/audits/contracts-criterion.ts` y `scripts/gate-cognition-v2.ts`. **Cero adaptadores** en `apps/` y `packages/`.

`pnpm connections` (modo sample, sin red): `0/47 presentes` — mide el `.env` local del workspace, no Doppler. No se ejecutó `--probe` (efecto externo, sin autorización).

## 7. Cifras FRACTAL (medición directa en `34b7db38`)

```bash
find clientes/agntia -type f | wc -l                      # 425
find clientes/agntia -name '*.md' | wc -l                 # 390
find clientes/agntia -name '*.json' | wc -l               # 32
find clientes/agntia -type d | wc -l                      # 244
find clientes/agntia/personas -type d | wc -l             # 243
find clientes/agntia/personas -maxdepth 1 -type d | wc -l # 25 (24 familias + raíz)
find clientes/agntia/personas -type f | wc -l             # 422
```

`identity-reconciliation.json`: 25 filas, 25 `identityId` únicos, 5 `unresolved`, estados `candidate` 12 / `historical-candidate` 6 / `existing-draft` 5 / `continuity-candidate` 1 / `conflicted` 1 (`agntia-juan-finanzas`).

`organization-candidate.json`: 25 nodos (24 `proposed` + 1 `quarantined-conflict`), 10 `peerRelations`.

`legacy-candidates.json`: 12 candidatos, 10 no resueltos. `historical-squad.json`: 7 actores. `sops.ts`: 40 `id`.

«245 directorios de persona» (C04) **no se reproduce**: la medición da 243 dirs bajo `personas/` y 244 bajo `clientes/agntia/`.

## 8. Lo que NO se ejecutó (declarado, no inferido)

| Elemento | Estado | Motivo |
|---|---|---|
| Suite completa FRACTAL | NOT_RUN | interrupción por límite de recursos del entorno |
| Suite completa AGNTES (`tests/**`) | NOT_RUN | solo se ejecutó `agntes-*` y los `fractal-*` asociados |
| Suites CODE y repos hijos | NOT_RUN | mandato READ_ONLY |
| Neon (rama aislada) | NOT_RUN | sin autorización explícita; no se abrió conexión |
| Sondas de proveedores (`connections --probe`) | NOT_RUN | efecto externo; requiere autorización |
| `build:server` aislado | NOT_RUN | fuera del alcance del refinamiento |
| `gate:cognition-v2` | NOT_RUN | depende de `pnpm gate` recién ejecutado y de un candidato |
| Hunks PS-09/PS-10 contra `main` | NEED_EVIDENCE | blobs divergentes; requiere diff semántico |

## 9. Higiene

- 0 commits, 0 merges, 0 pushes, 0 deploys, 0 cambios en `main` ni en ramas fuente.
- 3 worktrees temporales creados fuera de `repo/`; `repo/` permanece en `8257d669`, `dirty=0`.
- Cluster PG en `/tmp`, borrable; ninguna credencial productiva usada.
- Ningún valor de secreto leído, impreso ni persistido.
