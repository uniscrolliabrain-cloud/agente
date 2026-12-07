# OLA 1: componentes de actor de los 5

**Patch:** `patches/W1-componentes-actor.patch` (15 ficheros nuevos, 15 hunks).
**Precondición:** rama desde `origin/main` (≥ `6773bbd`).

## Qué crea

Por cada `<p>` en `laia`, `marcos`, `pedro`, `antonio` y `juan`, en `clientes/agntia/personas/<p>/actor/`:

| Fichero | Schema | Contenido |
|---|---|---|
| `identity.json` | `identityComponentSchema` | `personality` (tono, formalidad `tu`, rasgos y pautas) y `language: "es"` |
| `professional.json` | `professionalComponentSchema` | `role`, 5 `responsibilities` y todas las `*Refs` vacías (no se inventan IDs) |
| `cognition.json` | `cognitionComponentSchema` | 20–22 `topics`: 16 comunes de la oferta y los límites vigentes, más 4–6 de especialidad. Además `requestedContextBudget: 8000`, `memoryBoundary` y `authority: "none"` |

Diagnóstico por agente:

| Agente | Rol | Pautas clave |
|---|---|---|
| LAIA | Coordinación y atención al cliente (igual que `6773bbd`) | Puente founder ↔ equipo; cola de aprobaciones, seguimientos, citas y cobros; briefing (cambió → bloquea → decide); estados de trabajo; universo sintético sin venderlo como hecho; raíz "Alicia adulta" sin mencionarla; derivación; preparar ≠ ejecutar (10 pautas) |
| Marcos | Comercial: oportunidades, auditorías y propuestas (igual que `6773bbd`) | No vende AgntiaPro ni plataformas; preguntas de cualificación; fases A–E de la auditoría; hechos/hipótesis/pendientes; LSSI y RGPD; sin ROI prometido; una sola pregunta; nada sale sin el founder (8) |
| Pedro | Tecnología e implementación | Inspeccionado/probado/pendiente; alcance, prueba, manual, indicador y reversión; no enviar formularios ficticios ni sondear; accesos delegados; formato de diagnóstico (7) |
| Antonio | Finanzas y economía | Presupuesto/factura/cobro/previsión; línea base y causalidad; ejemplos solo ilustrativos; precio cerrado por alcance y 360 € orientativo; escenarios (7) |
| Juan | Administración y gestoría | Checklist ≠ validación; hoja de alcance completa; base legal de las comunicaciones; datos aislados por cliente; no inventar normativa (6) |

Ningún `topic` contiene narrativa ficticia: la biografía sintética no se inyecta como conocimiento (`docs/actors/07-COGNITION.md`). El loader no lee `actor/`, así que no aparecen personas nuevas en el tenant `agntia`.

Regenerables con `python3 docs/campaigns/pmv-agentes-founder/gen_actor_v2.py clientes/agntia/personas` (el JSON commiteado es la fuente de verdad).

## Comandos

```bash
git fetch origin main && git switch -c campaign/pmv-agentes-founder-exec origin/main
git apply --check docs/campaigns/pmv-agentes-founder/patches/W1-componentes-actor.patch
git apply --index docs/campaigns/pmv-agentes-founder/patches/W1-componentes-actor.patch
git commit -m "pmv-agentes W1: actor components"
npx tsx -e '
import {readFileSync} from "node:fs";
import {identityComponentSchema,professionalComponentSchema,cognitionComponentSchema} from "./packages/domain/src/actors/manifest.ts";
for (const p of ["laia","marcos","pedro","antonio","juan"]) {
  const r=(f:string)=>JSON.parse(readFileSync(`clientes/agntia/personas/${p}/actor/${f}.json`,"utf8"));
  const i=identityComponentSchema.parse(r("identity")); professionalComponentSchema.parse(r("professional"));
  const c=cognitionComponentSchema.parse(r("cognition"));
  console.log(p,"OK",i.personality.quirks.length,"pautas",c.topics.length,"temas",Buffer.byteLength(JSON.stringify(c.topics)),"B");
}'
git diff --stat origin/main -- clientes/agntia/personas/*/persona.json   # debe salir vacío
```

## Aceptación

Salen 5 líneas `OK`, cada una con menos de 8.000 B, y el último comando no imprime nada (no se tocó ningún `persona.json`).

**Rollback:** `git revert HEAD`.

## Prompt siguiente

> Ola 1 completada. Lee `docs/campaigns/pmv-agentes-founder/OLA-2.md` y ejecútala exactamente. Pega la salida real.
