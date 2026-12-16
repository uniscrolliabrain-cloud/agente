# Rumbo frente a la hoja de ruta
Generado 2026-12-16T14:49:43.814Z · main `410be41a`

Reparto del trabajo en main por horizonte de `docs/manual/15-ROADMAP.md` (un fichero cuenta en todos sus dominios).

| Horizonte | Commits 1 d | Commits 7 d | Líneas 7 d | % del trabajo 7 d | Commits 30 d |
| --- | --- | --- | --- | --- | --- |
| Fundamentos | 18 | 148 | 4613 | 22 % | 287 |
| Capacidad operativa | 21 | 87 | 3355 | 16 % | 165 |
| Empresa | 14 | 75 | 2283 | 11 % | 129 |
| Experiencia | 46 | 140 | 4347 | 21 % | 419 |
| Uso interno y observación | 33 | 50 | 3869 | 19 % | 70 |
| Evolución cognitiva | 16 | 84 | 2156 | 10 % | 219 |

## Equilibrio código, pruebas y documentación (líneas cambiadas)
| Ventana | Commits | Código | Tests | Docs | Tests por cada 100 de código |
| --- | --- | --- | --- | --- | --- |
| 1 día | 301 | 4286 | 2714 | 6876 | 63 |
| 7 días | 1096 | 19896 | 9981 | 854535 | 50 |
| 30 días | 3818 | 267790 | 36194 | 1020795 | 14 |

## Horizontes sin ningún commit en 30 días · 0
- ninguno

## Commits de código sin pruebas (7 días) · 388
- `86186756` fix(web): unblock the production publication and drop the failing view call
- `84200af4` chore(legacy): retirar catálogo y perfiles base sin regeneración automática
- `c49dd62d` fix(rescate): restore the explicit JEV egress denial for tenants without policy
- `8619b2ac` feat(ag08): connect idempotent append client API
- `cbd24496` feat(ag08): restore idempotent thread message append under exact CAS
- `fc46faa9` fix(chat): freeze interlocutor controls during turn and isolate history view by thread
- `5adc53fa` feat(authority): connect authorized review status HTTP endpoint
- `5046a427` feat(authority): expose tenant-scoped review status to authorized humans
- `6d5c13e0` feat(chat): render catalog portraits with safe initials fallback (AG09 R3)
- `86ea5f17` fix(runtime): validate receipt binding before final operation projection
- `d2f6a80c` feat(cognition): bind off-path professional RAG preparation to current publication evidence
- `3bc8caac` fix(runtime): project exact structural operation outcomes without raw evidence leakage
- `d1c3b59d` fix(authority): verify durable review revision and operation binding at release port
- `58ba0f80` fix(ag08): revalidate automation link scope and execution on recovery
- `4e5bb9df` feat(chat): expose older loaded history with anchored scrolling (AG09 R3)
- `9f961d3c` fix(ag08): recover coherent thread revision and reject missing history
- `80832019` fix(r3-ag07): stop notification polling on stream cancel and respect backpressure
- `fb337acc` fix(runtime): reject inconsistent procedure checkpoints before dispatch
- `199ef146` fix(authority): keep unreleased reviewed decisions pending in public projection
- `2dbc989f` fix(approvals): restore explicit reconciliation for unique uncertain action and deny ambiguous selection
- `e13b57fe` fix(sop): prevent ambiguous optional effects and missing checkpoint results from becoming success
- `b8e3e26f` fix(authority): fail closed on missing or changed capability during input validation
- `5dc8c1d8` fix(context): revalidate exact selected projection content before snapshot persistence
- `15ea9b85` feat(ag08): expose authenticated thread presence client methods
- `f36b026a` fix(r3-ag07): page retained notifications and serialize SSE recovery
- `42fe8389` feat(ag08): authorized read-only thread presence endpoint
- `07dbb6b9` fix(chat): verify thread identity and hide stale history during navigation (AG09 R3)
- `b2c748b8` fix(api): apply existing tenant response verification to governed operations (AG09 R3)
- `7e2be2ba` fix(authority): bind review operation and capability to approved target
- `9df456a3` fix(runtime): optional procedure steps only skip durably fenced no-effect failures
- `bded803a` fix(delivery): prevent reopening invalidated leases and revalidate ACK replay scope
- `f8830479` fix(jev): recover jev-composition.ts from CORE12 without replacing current implementation
- `51ef6551` fix(jev): recover workers.ts from CORE12 without replacing current implementation
- `4e099592` fix(jev): recover stable operation dedupe and independent accounting recovery
- `d0d57c69` fix(context): enforce unique projection references during snapshot selection
- `0ba01ed0` fix(authority): revalidate held task policy and target before release
- `233c8dd8` fix(cognition): bind prepared RAG references to exact actor and source version
- `ec27bfe5` AG10 corrective: bind current view hint to chat turn
- `567303ae` AG10 corrective: carry navigation identifiers through existing chat transport
- `bfdc607d` AG10 R3 corrective: mount existing workspace resolver in parent Fast runtime
