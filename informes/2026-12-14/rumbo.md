# Rumbo frente a la hoja de ruta
Generado 2026-12-14T12:46:01.809Z · main `d37883a7`

Reparto del trabajo en main por horizonte de `docs/manual/15-ROADMAP.md` (un fichero cuenta en todos sus dominios).

| Horizonte | Commits 1 d | Commits 7 d | Líneas 7 d | % del trabajo 7 d | Commits 30 d |
| --- | --- | --- | --- | --- | --- |
| Fundamentos | 15 | 150 | 5280 | 31 % | 275 |
| Capacidad operativa | 3 | 50 | 1494 | 9 % | 116 |
| Empresa | 3 | 66 | 2126 | 12 % | 113 |
| Experiencia | 9 | 117 | 4801 | 28 % | 384 |
| Uso interno y observación | 14 | 17 | 1225 | 7 % | 37 |
| Evolución cognitiva | 6 | 77 | 2150 | 13 % | 213 |

## Equilibrio código, pruebas y documentación (líneas cambiadas)
| Ventana | Commits | Código | Tests | Docs | Tests por cada 100 de código |
| --- | --- | --- | --- | --- | --- |
| 1 día | 67 | 2563 | 1118 | 811331 | 44 |
| 7 días | 846 | 18878 | 10523 | 846515 | 56 |
| 30 días | 3513 | 264805 | 33563 | 1018889 | 13 |

## Horizontes sin ningún commit en 30 días · 0
- ninguno

## Commits de código sin pruebas (7 días) · 291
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
- `67d76bc4` fix(authority): fail closed on invalid risk and foreign tenant policy (B32 AG5)
- `e897fe90` fix(authority): bind review to full proposal and revalidate execution preconditions (B32 AG5)
- `61194672` fix(actions): publish approval only after deferred quorum
- `9eb1d23a` fix(actions): fence deferred release and reconcile approval projection
- `572cfba2` fix(authority): bind retry CAS and synchronize recovered approval projection
- `f7e5fcaf` fix(kernel): validate snapshot export scope and graph within available transaction
- `57e96d48` fix(kernel): fail closed on unsupported durable reservation and scope fallback reads
- `02170585` AG2 MT02: scope graph reads and suppress duplicate reservation hooks
- `0acd8758` AG2 MT02: validate snapshot reverse references and reject incomplete replay
- `affb43fd` fix(kernel): enforce tenant owner and open state on thread lookup
- `ba754d02` fix(kernel): probe actual store for lifecycle write readiness
