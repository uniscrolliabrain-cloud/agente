# 03 · Orquestación de agentes: conexión de interfaces + realidad empresarial

> v1 · 2026-12-09 · Estado: propuesta para el founder · Autor: agente integrador

Este documento cruza las tres fuentes que hay hoy sobre la mesa y deja escrito
quién hace qué, en qué orden y con qué contrato. Lo que aquí se afirma se ha
comprobado contra el código y contra GitHub Actions el 2026-12-09.

Fuentes:

- `00-ESTUDIO.md` y `01-PROMPT-AGENTES.md` (método por espacio, registro de
  espacios conectados).
- `01-PROMPT-AGENTES.md`, Anexo A (commit `af838a31`): relación con la campaña
  tenant.
- `02-RESPUESTA-HANDOFF-CHATGPT.md`: 16 macroturnos, Equipo y Apps primero.
- Repo `agntiapro-tenant`, rama `feat/enterprise-reality-middleware` (HEAD
  `528f4d7`): manifest, roadmap (30 macrorrecorridos), knowledge (30 perfiles),
  `compiler.mjs`, `context.mjs`. `node --test middleware/compiler.test.mjs`: 0
  fallos.
- `main` del repo `agente` (`07c23689`), `AGENTS.md` y `ROADMAP_ACTUAL_DEC8.md`.

## 1. Estado verificado

| Hecho | Evidencia |
| --- | --- |
| CORE 01–10 está en `main` | merge `07c23689` (rama `campaign/convergence-core-01-10`, `265c21ac`) |
| **CI de `main` está en rojo desde ese merge** | run CI de `07c23689`: `unit` falla en typecheck; `integration` falla en 3 tests |
| Producción **no** lleva CORE 06–10 | último deploy certificado = `1908a9bb` (CI verde `48124057271`); la puerta de deploy funcionó |
| Conexión base (empresas, selector, espacios conectados) sigue en `main` | `apps/web/src/lib/connected-spaces.ts`: today, chat, whatsapp, formation |
| Las tres empresas ya están compiladas en el padre | `clientes/agntia`, `clientes/agntia-iadev`, `clientes/agntia-sevende` (`agency.json`, `team.json`, `sops.ts`, `personas/`) |

Fallos concretos de `main` (`07c23689`):

- Typecheck: `apps/web/src/api/chat.ts` (imports sin extensión bajo el
  tsconfig raíz, `error` unknown, `event` any) y
  `tests/core-10/learning.test.ts:9` (cast a `Observation`).
- Tests: `437 LearningObserver guarda un hecho con la forma LearningFact`,
  `503 replay aplica fuente y proyecto antes del límite`,
  `504 recent binds sinceId as a SQL parameter`.

Consecuencia: **nada nuevo puede desplegarse hasta que `main` vuelva a verde**.
Es el primer turno de todo el plan y no lo hace ninguna campaña de producto.

## 2. Lectura de las tres propuestas

Las tres son compatibles; lo que hay que fijar es la frontera.

1. **Conexión de interfaces (01 + 02).** Correcta: un espacio por rama, test
   rojo→verde, dos empresas, entra en `CONNECTED` solo con datos reales. La
   propuesta 02 de empezar por **Equipo** y **Apps** es buena: leen datos que el
   padre ya tiene (`team.json`, personas, capacidades) y no necesitan escrituras
   nuevas.
2. **Middleware tenant (Anexo A + repo).** Es un *paquete de lectura*: compila
   el roadmap y el conocimiento en un plan *dry-run* (`compile`), lo filtra
   (`select`) y arma contexto con fuentes hasheadas (`contextFor`). No tiene
   UI, ni servidor, ni BD, y `manifest.authority = host-only`. Eso encaja con
   la regla 1 de `AGENTS.md` (no sistemas paralelos) **siempre que el padre lo
   consuma a través de sus puertos**, no al revés.
3. **ROADMAP_ACTUAL_DEC8.** Define el *para qué*: 30 macrorrecorridos de
   dogfooding real en tres empresas. El middleware es su forma ejecutable.

Riesgo principal: que el middleware acabe siendo un segundo origen de verdad
sobre departamentos/personas (hoy `knowledge.json` repite lo que ya está en
`clientes/*/team.json`). Regla propuesta:

> **El padre es la verdad de identidad** (empresas, personas, permisos, SOPs
> instalados). **El middleware es la verdad del plan de trabajo** (recorridos,
> sprints, actividades, fuentes AUTONOMO). Lo que el middleware sepa de
> personas lo referencia por id del padre y un test cruzado lo comprueba.

## 3. Contrato padre ⇄ middleware (propuesta)

Fase 1 — solo lectura, sin puertos nuevos de escritura:

1. El middleware se instala como dependencia versionada (tag del repo tenant)
   en `packages/` o vía `pnpm` git dep; no se copia código.
2. Un **único adaptador** en el padre (`apps/server/src/engine/reality/` o
   dentro del módulo de workspaces existente) llama a `compile` + `select` +
   `contextFor`. El tenant sale **solo** de `ctx` de la request; `tenantHint`
   del manifest se compara con él y, si no coincide, 404.
3. Expuesto como *query* del contrato de workspaces (no ruta suelta), con PDP:
   lectura para owner/admin de la empresa.
4. Test cruzado: cada `personaHint` del roadmap existe en
   `clientes/<tenant>/team.json`; cada SOP citado existe en `sops.ts` o queda
   marcado como "pendiente de instalar".

Fase 2 — escrituras, solo tras decisión del founder:

- Hallazgos del Anexo A que bloquean: `AgentTask` no tiene `kind` manual,
  `Assignment` es proyección, `POST /projects` genera UUID (no hay upsert por
  `externalKey`). Cualquier importación de proyectos/tareas necesita **un
  puerto de importación idempotente por `externalKey`** dentro del
  ActionService (propose → approve → run → receipt). No antes.

## 4. Reparto de agentes

| Carril | Agente | Rama(s) | Entregable | Depende de |
| --- | --- | --- | --- | --- |
| 0 · Verde | integrador (yo) | `fix/main-green-after-core-10` | `main` con CI verde; deploy certificado de ese commit con tu OK | — |
| A · Espacios | agente de branching (Codex/FreeBuff) con `01-PROMPT-AGENTES.md` | `conexion/equipo`, luego `conexion/apps` | espacio en `CONNECTED`, test dos empresas, QA Vercel verde | 0 |
| B · Middleware | agente tenant | `feat/enterprise-reality-middleware` (repo tenant) | T01–T08 del Anexo A; tag `v0.x` instalable; sin escrituras | — |
| C · Adaptador | integrador (yo) | `conexion/realidad-lectura` | adaptador de lectura + query + test cruzado (§3 fase 1) | 0 y un tag de B |
| D · Espacio "Plan/Recorridos" | agente de branching | `conexion/recorridos` | vista que lee la query de C (Centro de mando o Proyectos) | C |
| E · Certificación | integrador (yo) | — | revisar cada rama de A/B/D antes de que pidas merge | — |

Reglas de convivencia:

- Ningún agente toca la rama de otro. Si necesita algo, lo anota en el
  documento de su rama.
- Ningún carril añade escrituras hasta que se apruebe la fase 2.
- Todo merge a `main` lo pides tú; yo te doy el veredicto (tests, typecheck,
  QA Vercel, revisión de autoridad/tenant).

## 5. Orden propuesto (sin fechas, por dependencias)

1. Carril 0 (bloquea deploy).
2. En paralelo: A (Equipo → Apps) y B (T01–T08).
3. Cuando B publique tag: C.
4. Con C en `main`: D.
5. Decisión de fase 2 (puerto de importación + `kind` manual) con lo
   aprendido al usar D en dogfooding real.

## 6. Decisiones que necesito del founder

1. ¿Aceptas la regla de §2 (identidad en el padre, plan en el middleware)?
2. ¿El middleware se instala como dependencia versionada (recomendado) o se
   vendoriza?
3. ¿Dónde vive la vista de recorridos: Centro de mando (recomendado, ya
   conectado) o Proyectos/Cartera?
