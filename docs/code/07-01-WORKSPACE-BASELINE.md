# C07.01 — Workspace baseline
Observed at 16180389b0926deeac0b3359bb664bd730ddf4c7, not a live deployment verification. apps/web/src/workspaces/code-v1/CodeApp.tsx (1922 lines), code-data.ts (855), code.css; separate apps/ui-lab/src/code-v1/CodeApp.tsx is not integration target. Preserve approved visual composition, MetaChats, MetaDock, SplitPane, navigation and CSS. CodeApp onClose; RepoCtx defaults REPOS[0]; synthetic ORG interfaz-demo, READ_DATE Escenario sintético, REPOS, ACTIVITY, SESSIONS, JOURNAL, totals derived from fixtures.
## Surface mapping (proposed canonical sources)
estudio/Home: aggregate project/task/session/checkpoint projections.
proyectos/Projects: existing projects, campaign refs, tasks.
chats/Chats: canonical threads and source refs.
agente/Agent: proposals, authorized work, receipts; persona communicates.
editor/Editor: sandbox file read/CAS/diff.
terminal/TerminalView: authorized fixed profiles and output receipts.
repositorios/Repos: tenant-authorized GitHub inventory.
ramas/Pulls: refs and pull requests, scoped mutations.
revisiones/Review: diff/test evidence and approval.
despliegues/Deploys: CI/provider receipts and separate deploy authority.
infraestructura/Infra: provider inventory and verified probes.
dominios/Domains: DNS inventory and governed change.
datos/DataView: authorized database/storage metadata and metrics.
entornos/Env: secret metadata only, never values.
pruebas/Tests: exact execution receipts, not fixture totals.
observabilidad/Logs: correlated telemetry, redacted.
academia/Academy: IADev source-backed retrieval, TRAINING boundary.
bitacora/Journal: canonical events, decisions and checkpoints.
## Integration policy
Explicit demo/real mode, no synthetic fallback for real tenant; loading/empty/denied/unavailable/stale/uncertain states. Tenant scope and permissions enforced server side, projection not authority. No 18 independent stores. Existing navigation and visual system preserved; inspect per-component literals/actions in subsequent passes. Recheck converged HEAD before exact patches.
## C07 sequence
01 baseline; 02 study/projects/chats; 03 agent/editor/terminal; 04 repositories/branches/review; 05 deploy/infra/domains; 06 data/env/tests; 07 observability/academy/journal; 08 shared projection and state contract; 09 vertical artifact presentation; 10 acceptance/handoff. No executable changes or tests run.
