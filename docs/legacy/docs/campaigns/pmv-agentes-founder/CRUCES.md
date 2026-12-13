# Cruces con el trabajo del 2026-12-07

Revisión de todas las ramas con commits de hoy contra los ficheros de esta campaña (`git diff --name-only`).

| Rama | Commits hoy | Ficheros | Solape con v1 | Solape con v2 |
|---|---|---|---|---|
| `main` | `6773bbd` compile the minimal selling company | 7: `agency.json`, `laia/persona.json`, `marcos/persona.json`, `sops.ts`, `bootstrap-agency.ts`, `lib/agency-bootstrap.ts`, `tests/agency-bootstrap.test.ts` | **`laia/persona.json`, `marcos/persona.json`** | ninguno |
| `dogfooding/empresa-minima-venta` | `d353f38` (el mismo cambio) | 7 | igual que `main` | ninguno |
| `campaign/core-01-kernel-autoridad` | 15 commits (kernel, authz, actions, workspaces, code) | 26 | ninguno | ninguno |
| `audit/product-completion-20` | 24 commits, solo informes | 21 (docs) | ninguno | ninguno |
| `algoritmos-bots-crawlers` | 3 commits de evidencia | 3 (docs) | ninguno | ninguno |

## Por qué la v1 pisaba

1. **Ficheros.** `6773bbd` convierte `clientes/agntia/personas/{laia,marcos}/persona.json` en personas operativas del tenant `agntia` (`metadata.enabled: true`, `tenantScoped: true`, SOPs asignados por `bootstrap-agency`). La v1 los reescribía con la variante de identidad gobernada (`enabled: false`, `identityId`) y habría roto la empresa mínima.
2. **Contenido.** `6773bbd` cambia la oferta de `agency.json`: de planes mensuales de 490/890/1490 € a auditoría gratis, intervención puntual a precio cerrado (desde 360 €, por validar), acompañamiento a presupuestar y sin vender plataforma. Los perfiles de la v1 habrían hecho que Marcos y Antonio defendieran precios y un discurso ya retirados.
3. **Core.** La ola 0 de la v1 tocaba cognition y observer. `core-01` no toca esos ficheros hoy, pero es tu zona de trabajo, y la v2 no la necesita porque el runtime de `main` ya tiene todo lo que usa el arnés.

## Cómo lo evita la v2

- Los perfiles del PMV viven en `actor/identity.json`, que el loader no autodetecta, y se publican como identidades gobernadas `agntia-*` en el tenant aparte `agntia-pmv`.
- El contenido sale de `agency.json` @ `6773bbd` y de `docs/campaigns/runtime-cognitivo-dogfooding/V2/Lanzar nuestra empresa/Estrategia comercial - Auditor e implementador IA.md`.
- Roles alineados con `6773bbd`: LAIA "Coordinación y atención al cliente"; Marcos "Comercial: oportunidades, auditorías y propuestas".

## Si vuelve a cambiar la oferta

Edita los 5 `actor/cognition.json` (temas comunes) y las pautas de `actor/identity.json`, haz commit y republica (ver `OLA-3.md`, apartado "Republicar"). Los `topics` comunes son idénticos en los cinco: son las primeras 16 entradas de cada `cognition.json`.
