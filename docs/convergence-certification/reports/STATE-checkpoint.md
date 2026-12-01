# Checkpoint — convergence-certification

```yaml
campaign: convergence-certification
repository: uniscrolliabrain-cloud/agente
branch: campaign/convergence-certification
baseline_sha: 8257d6699eaca2b2951cefc3ac360e49405b1a7a
design_sha: 99950378b262cf8538def5e3eedbe4782d6dedf8
last_verified_sha: 99950378
run_id: run-20261201-rondaI
current_node: C08
status: BLOCKED_ON_AUTHORIZATION
completed_nodes: [C00, C01, C02, C03, C04, C05, C06, C07, R05-rev2]
pending_gates: [C08, C09, C10, C11]
delivered_checkpoints: [R01, R02, R03, R04, R05, R05-rev2]
blockers:
  - id: B-AUTH-01
    severity: P0
    status: OPEN
    cause: C08 requiere autorización founder sobre la revisión y candidato separado
    impact: ronda II no puede iniciar
    recovery: autorización expresa sobre R05 rev2
  - id: B-PG-01
    severity: P1
    status: CLOSED (2026-12-01)
    cause: no había PostgreSQL 17 ni Docker
    resolution: PostgreSQL 17.12 real y desechable (binarios portables, /tmp/pg17data, puerto 55432); 34 pruebas PG-gated, 33 verdes, 1 roja por fixture
    impact: ninguno; G5 (RLS) y G6 (persistencia/concurrencia/replay/idempotencia) pasan a CERTIFICADOS
  - id: D1
    severity: P1
    status: PROPUESTA
    cause: propiedad de packages/domain/src/actors/* (compilador duplicado)
    proposal: linaje endurecido (AGNTES=VIVA, blob ea7b395d) como único dueño; FRACTAL aporta corpus; se retira su compilador
    impact: PS-07 no aplicable hasta decisión; RAG profesional bloqueado
  - id: D2
    severity: P2
    status: PROPUESTA
    cause: destino de generic-finanzas
    proposal: preservar (existe en ambos árboles); activación es decisión distinta
  - id: D3
    severity: P2
    status: OPEN
    cause: ¿certificación contra Neon aislado además del PG local?
    impact: ninguna certificación pendiente; solo cobertura de entorno
decisions_pending: [D1 owner del compilador, D2 generic-finanzas, D3 Neon]
artifacts:
  - files/convergence-certification/reports/C00.md .. C07.md
  - files/convergence-certification/reports/C07-REV2.md
  - files/convergence-certification/reports/R01.md .. R05.md
  - files/convergence-certification/reports/R05-REV2.md
  - files/convergence-certification/reports/EVIDENCE-R05-REV2.md
  - files/convergence-certification/reports/SEAM-TESTS.md
  - files/convergence-ing/SEGUNDA-COREOGRAFIA.md
next_node: phases/C08.md
recovery_node: 00-START.md
```

## Registro de ejecución

### Ronda I (C00–C07)

- **C00 PASS** — 14/14 pines vigentes; HEAD documental = main + 5 commits; git 2.43.0, Node v24.22.1, pnpm 11.19.0; sin PG ni Docker; CODE activo → `DEFERRED_CODE`.
- **C01 PASS con reserva** — 16 refs con `--cherry-pick`; 27/27 anclas TRANS; 4 refs con delta 0; FRACTAL×AGNTES: 127 rutas comunes, 80 creadas por ambas, 52 con divergencia triple.
- **C02 PASS** — `pnpm gate`: 10/10, 1197 tests, 1167 pass, 0 fail; TRANS 64/64; `gate:cognition-v2` NO_GO con 5 bloqueos; H-LONG-01 confirmado.
- **C03 PASS de completitud, NO PASS funcional** — VIVA: 212 pruebas, 202 pass, 10 fail (3 causas); P0 en `db.ts:312`.
- **C04 PASS con reserva** — FRACTAL: 579 rutas, 425 archivos, 25 nodos, 5 no resueltas, `authority: none`.
- **C05 PASS de completitud** — AGNTES: 369 rutas, 46 `NOT_RUN`.
- **C06 PARTIAL informativo** — CODE: 1 ruta documental; no bloquea.
- **C07 DESIGN_READY_PARCIAL** — 10 patchsets con preimagen y rollback.
- **R01–R05 entregados.**

### Ronda I — refinamiento (R05 rev2)

- **Suites ejecutadas.** AGNTES (`c8909181`): `tsc` 16 errores; `tests/agntes-*` 28 pruebas / 25 pass / **3 fail** (G06.02 y G07 = un solo fixture; G38 = defecto real). FRACTAL (`34b7db38`): `tsc` **2 errores propios**; `tests/actors/*` **18/18 verde**. FRACTAL consumido desde AGNTES: **12/12**, 12 drafts compilados, Juan en cuarentena. VIVA (`a56c0464`): `tsc` **21 errores** (corrige el «9» de C03). Suite completa de FRACTAL: **NO COMPLETADA** (límite de recursos del entorno).
- **Mapa causal.** 99 incidencias aparentes → **11 causas raíz** → **6 defectos reales**. Nuevas causas: K5 escape doble en literal JS (G38), K10 nombres de configuración divergentes, K11 nadie monta lo construido.
- **PostgreSQL 17.12 desechable.** RLS con rol `NOLOGIN NOBYPASSRLS` certificada (cross-tenant SELECT/DELETE = 0, INSERT forjado rechazado, políticas forzadas), concurrencia, replay e idempotencia verdes. **34 pruebas PG-gated, 33 pass, 1 fail** por expectativa obsoleta (`prompt.rendered` en el journal). **B-PG-01 cerrado.**
- **Compiladores.** No hay tres: hay dos linajes. AGNTES = VIVA byte a byte (`ea7b395d`); FRACTAL es la variante anterior (`49d8edd1`) y es subconjunto estricto en garantías. `main` no tiene el directorio.
- **Capacidades latentes.** 8 mecanismos implementados y probados sin montaje, productor o consumidor: memoria longitudinal, JEV, slow lane, catálogo FRACTAL, G01–G49, `verify:slice`, evidencia `prompt.rendered`, `audit:idempotency`.
- **Patchsets.** C07 rev1 (10) → **13**, reordenados por dependencia; nuevos PS-11 (regex), PS-12 (tipos), PS-13 (config JEV/slow).
- **FRACTAL aclarado.** 25 identidades ≠ 245 personas; 24 familias, 243 dirs, 422 archivos de corpus, 425 archivos totales, 12 drafts, 21 proyecciones, 0 personas registradas.
- **`generic-finanzas`** existe en AGNTES y FRACTAL; su corpus no se borra en ninguna rama.
- **Higiene.** 0 commits, 0 merges, 0 deploys, 0 escrituras en `main` ni en ramas fuente; 3 worktrees temporales; secretos: solo nombres.
