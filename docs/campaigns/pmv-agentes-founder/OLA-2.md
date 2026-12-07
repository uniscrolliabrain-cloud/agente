# OLA 2: arnés `pnpm pmv:agentes`

**Patch:** `patches/W2-arnes-pmv.patch` (3 ficheros, 3 hunks).
**Precondición:** ola 1 **commiteada**, porque la procedencia apunta a `HEAD`.

## Hunks

| Fichero | Diagnóstico |
|---|---|
| `package.json` | +1 línea: `"pmv:agentes": "tsx scripts/pmv-agentes.ts"` |
| `tsconfig.pmv.json` | Extiende `tsconfig.json` y solo incluye el arnés (`scripts/` no está en el typecheck del core) |
| `scripts/pmv-agentes.ts` | Arnés que compone las mismas piezas que `viva-c10-positive-slice` |

## Estructura de `scripts/pmv-agentes.ts`

- **`roster`:** sale de `founderDigitalPositions`, con `personaId = identityId` y alias cortos.
- **`candidateFor`:** lee los tres `actor/*.json` con `git cat-file` en `HEAD`, arma el manifiesto `reviewed` y ejecuta `compileActor`. No lee ningún `persona.json`.
- **`preparar` (idempotente):**
  1. Crea el founder y su membership en `agntia-pmv`. Las credenciales locales van a `.agente/pmv-agentes/pmv.json` (modo 600, ignorado por git).
  2. Registra las aprobaciones de publicación del operador local, ligadas al digest.
  3. Ejecuta `applyProvision`.
  4. Activa a los 5 por HTTP real (`requests` → `decisions` → `apply`).
- **`openSession`:** ofrece `say` (llama a `runtime.chat`), `remember` (memoria de trabajo de 1 h), `recall` y `lastPrompt`. Los hilos se guardan en `.agente/pmv-agentes/threads.json`.
- **`chat`:** REPL con los comandos `/agente`, `/memoria`, `/recuerdos`, `/prompt`, `/nuevo` y `/salir`. La opción `--simulado` usa un modelo local.
- **`probar`:** 33 comprobaciones.

El arnés no concede SOPs ni herramientas (`sopIds: []`), no usa Slow y no toca producción ni el tenant `agntia`.

## Comandos

```bash
git apply --check docs/campaigns/pmv-agentes-founder/patches/W2-arnes-pmv.patch
git apply --index docs/campaigns/pmv-agentes-founder/patches/W2-arnes-pmv.patch
git commit -m "pmv-agentes W2: PMV harness"
pnpm install --frozen-lockfile
npx tsc --noEmit -p tsconfig.json       # 1 error previo admitido: chat-history.ts(87,5)
npx tsc --noEmit -p tsconfig.pmv.json   # ídem; ningún error en scripts/pmv-agentes.ts
npx tsx --import ./tests/setup.ts --test --test-timeout=120000 --test-force-exit \
  tests/agency-bootstrap.test.ts tests/viva-c10-positive-slice.test.ts tests/agent-persona.test.ts \
  tests/viva-actor-knowledge.test.ts tests/kernel-persona-isolation.test.ts
rm -rf .agente/pmv-agentes && pnpm pmv:agentes probar
```

## Aceptación

- Los tests dan `fail 0`. `agency-bootstrap` es la prueba de que no se rompe la empresa mínima de `6773bbd`.
- `probar` acaba con `Todas las comprobaciones pasan.` (33 OK). Para cada agente comprueba:
  - que el chat atraviesa el runtime y devuelve recibo;
  - que el prompt lleva su tono, todas sus pautas y todos sus temas;
  - que el prompt cabe en menos de 32 KB;
  - que se mantiene la continuidad del hilo.

  Además, una vez para el conjunto, comprueba:
  - que la memoria de trabajo se registra y se recupera;
  - que esa memoria llega al contexto de LAIA;
  - que un agente no publicado es rechazado.

**Si falla:** pega la línea `FALLO` y las 40 líneas anteriores.

**Rollback:** `git revert HEAD` y `rm -rf .agente/pmv-agentes`.

## Prompt siguiente

> Ola 2 completada. La ola 3 la ejecuta el founder con su clave de LLM: `docs/campaigns/pmv-agentes-founder/OLA-3.md`.
