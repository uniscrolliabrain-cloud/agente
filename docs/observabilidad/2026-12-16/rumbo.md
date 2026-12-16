# Rumbo frente a la hoja de ruta
Generado 2026-12-16T00:35:12.555Z · main `e739864e`

Reparto del trabajo en main por horizonte de `docs/manual/15-ROADMAP.md` (un fichero cuenta en todos sus dominios).

| Horizonte | Commits 1 d | Commits 7 d | Líneas 7 d | % del trabajo 7 d | Commits 30 d |
| --- | --- | --- | --- | --- | --- |
| Fundamentos | 0 | 124 | 4037 | 24 % | 266 |
| Capacidad operativa | 1 | 39 | 1105 | 7 % | 117 |
| Empresa | 0 | 60 | 1983 | 12 % | 113 |
| Experiencia | 6 | 101 | 3560 | 22 % | 385 |
| Uso interno y observación | 33 | 50 | 3869 | 23 % | 70 |
| Evolución cognitiva | 1 | 69 | 1987 | 12 % | 209 |

## Equilibrio código, pruebas y documentación (líneas cambiadas)
| Ventana | Commits | Código | Tests | Docs | Tests por cada 100 de código |
| --- | --- | --- | --- | --- | --- |
| 1 día | 57 | 1080 | 424 | 1200 | 39 |
| 7 días | 780 | 15735 | 6463 | 852889 | 41 |
| 30 días | 3481 | 263569 | 33066 | 1017049 | 13 |

## Horizontes sin ningún commit en 30 días · 0
- ninguno

## Commits de código sin pruebas (7 días) · 274
- `a983279f` feat(observation): expose provider-reported usage separately from legacy estimates
- `686a1435` feat(observation): preserve optional usage observer in Slow provider contract
- `3b273163` feat(observation): attribute provider usage to trusted fast and slow runtime calls
- `632f838c` feat(observation): persist tenant-scoped provider usage and distinguish missing metadata
- `c6420a8d` feat(observation): capture provider-reported token usage from terminal SDK stream metadata
- `c497b447` feat(observation): expose full installation digest evidence for exact comparison
- `dbb859c0` feat(observation): wire actual bootstrap registration evidence into capability census
- `2b5c7688` feat(observation): retain trusted bootstrap pin for installation evidence
- `0f1ac109` converge(observatorio): recover apps/server/src/engine/observation/trace.ts
- `0aebd322` converge(observatorio): recover apps/server/src/engine/observation/notebook.ts
- `71574b49` feat(observation): observatorio de campañas, documentación y fábrica de integraciones
- `83a7c300` fix(B33): avoid reentrant persona publication waits
- `f761b6a5` fix(cognition): reject missing professional provenance before hashing
- `a249be22` fix(observation): reserved tenants set satisfies tenant-default audit
- `503eec49` feat(observability-app): real census lenses in the cybersecurity/observability mega-app
- `27331e2d` fix(b33): green typecheck and audits; run CI on the convergence branch
- `417b520a` fix(B33): bind status scan cursor parameters
- `007bd7ba` fix(B33): keep file reads compatible with HTTP bodies
- `e5856b94` fix(B33): restore compilation without widening access
- `a6f31cf9` Reutiliza el panel principal de Chats en Mi Empresa
- `3f5bd32c` convergence: wire live identity, exact CAS, attention bounds and governed dispatch cancellation
- `03bb1fba` fix(actors): isolate persona registry snapshots from mutable callers
- `e94fad33` B32-AG14: deduplicate prepared RAG hits and recheck revocation after proposal
- `cf93b581` B32-AG14: normalize multilingual ranking and enforce context budget integrity
- `7ef9ecc7` fix(B32-AG13): bind retrospective derivation to fresh causal identity
- `11edc8f1` fix(B32-AG13): reject conflicting memory replay and stale recall payloads
- `c426ddd1` fix(B32-AG13): preserve expired memory tombstones against replay
- `1a421637` B32-AG12: fail closed on missing recovery cursor and expired lease before recovery
- `a0740715` fix(jev): reject cancelled classification before tenant dispatch
- `420821ec` B32-AG12: bound durable history reads and reject ambiguous message identity
- `3950e5b2` feat(cognition): render frozen skill-specific stopping contracts
- `881fc2b3` fix(jev): account for reserved requests denied before dispatch
- `4830f29b` B32 AG10: expose receipt-bound deliberation closure without execution authority
- `992f28b8` B32 AG10: bind typed Slow drafts to durable cognitive closure
- `c3bf9d3e` fix(B32-AG08): bind Google generation and fresh authority
- `10710d94` fix(B32-AG08): preserve uncertain optional errors
- `0cfd2a38` B32 AG7: require exact trusted evidence revision binding for Slow drafts
- `51e69905` B32 AG7: validate complete Slow batch before governed admission
- `4964ac37` fix(authority): verify durable review and decision before release
- `70aded0f` fix(authority): bind operation execution and resumed reads to durable decision
