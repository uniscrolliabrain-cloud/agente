# Campaña PMV: los 5 agentes del founder sobre el runtime (v2)

**Objetivo:** conversar con LAIA, Marcos, Pedro, Antonio y Juan a través del runtime real de AgntiaPro (compilador de actores, publicación VIVA, aprobación, activación y Cognition V2 Fast). Cada uno tiene identidad, conocimiento profesional y memorias, y todo encaja con la estrategia comercial vigente ("auditor e implementador independiente").

**Base:** `main` @ `6773bbd` (2026-12-07 19:31, "compile the minimal selling company for the founder").
**Rama:** `campaign/pmv-agentes-founder`.
**Estado:** olas 1 y 2 aplicadas y verificadas en sandbox (`EVIDENCIA.md`). La ola 3 (LLM real) la hace el founder.

La v1 de esta campaña (base `6d2bb09`) quedó obsoleta por el commit `6773bbd`. El motivo está en `CRUCES.md`.

## Principio de no pisar

- **No toca core:** ni kernel, runtime, cognition, observer, bus, grafo, loader ni bootstrap.
- **No toca los `persona.json` de `clientes/agntia/personas/`:** son las personas operativas de la empresa `agntia` que instala `bootstrap-agency`.
- **Solo añade ficheros nuevos** (`clientes/agntia/personas/<p>/actor/*.json`, `scripts/pmv-agentes.ts`, `tsconfig.pmv.json`) **y una línea** en `package.json`. En total, 18 ficheros, +697 y −0 líneas.
- **Tenant y base de datos propios:** `agntia-pmv` en `.agente/pmv-agentes/`, ignorado por git.

## Olas

| Ola | Patchset | Qué hace | Hunks |
|---|---|---|---|
| 1 | `patches/W1-componentes-actor.patch` | 15 ficheros nuevos: `actor/identity.json`, `actor/professional.json` y `actor/cognition.json` por agente | 15 |
| 2 | `patches/W2-arnes-pmv.patch` | `scripts/pmv-agentes.ts`, `tsconfig.pmv.json` y el script `pmv:agentes` en `package.json` | 3 |
| 3 | (manual) | Chat con LLM real y guion de evaluación | — |

Fichas: `OLA-1.md`, `OLA-2.md` y `OLA-3.md`. Diagnóstico en `00-DIAGNOSTICO.md`, cruces con el trabajo de hoy en `CRUCES.md`, pendientes en `PENDIENTES.md` y formato de informe en `PLANTILLA-INFORME.md`.

## Reglas para la IA ejecutora

1. Rama nueva desde `origin/main`. Nada de merge a `main`, deploy ni push forzado.
2. `git apply --check` antes de aplicar. Si falla, para y reporta (`git apply --reject` + `.rej`).
3. Pega la salida real de cada comando. Sin salida, no hay OK.
4. Error previo y ajeno: `apps/server/src/code/chat-history.ts(87,5)`. Su arreglo es `2194aa37` en `campaign/core-01-kernel-autoridad`. No lo toques aquí.
5. Si una ola falla, no modifiques core para hacerla pasar.
