# C09.01 — Sandbox and IADev consolidation
Sources: C02 docs/C02-HANDOFF.md at 37221d6; C03 docs/operations/C03-CODE-HANDOFF.md at ea8afe5; parent 08-W04-SANDBOX-EDITOR-PATCHSETS.md and W02/W08. Static self-review, no independent certification.
## Ordered patchsets
S1 child sandbox package.json/lockfile: generate reviewed lockfile, frozen install, typecheck/test/build. No parent changes. Rollback candidate commit.
S2 child src/local-provider.ts, local-edit.ts, file-cas.ts: implement scoped read/tree and typed outcomes, preserve CAS, binary/size/symlink denial; tests local-provider/local-workflow. S1 prerequisite.
S3 docker-provision.ts/docker-test-launcher.ts/process-boundary.ts: compose pinned isolation and workspace transfer, verify actual termination, quarantine unknown, controlled dependency fetch; dedicated worker tests. S2 prerequisite.
S4 coordinator and checkpoint-store.ts: durable lifecycle/receipt port, restore authenticity and retention; parent runtime remains durable authority, child provider persistence only physical resource reconciliation. Tests crash/duplicate/restore/corruption. S3 prerequisite.
S5 git-boundary.ts/local-publish.ts: scoped broker leased session ref, reconcile uncertain push; local bare remote not GitHub. S4 prerequisite. No main writes.
I1 IADev pyproject.toml and tools/code-symbols/package.json: pinned install, lockfile, Python and Node tests; complete original K00 source audit. 
I2 src/iadev/repository_inventory.py, code_symbols.py, tools/code-symbols/symbols.mjs: bind extracted bytes to Git blob and commit, hard deadline including stdout read, secret filtering; test oversize/timeout/mismatch. I1 prerequisite.
I3 code_graph.py/code_context.py: normalize schemas, collision-safe identities, bounded graph and import candidates, deterministic retrieval budget; test aliases/ambiguous imports. I2 prerequisite.
I4 ingest.py/storage.py/engineering_context.py: verify source spans and excerpts against immutable bytes, distinguish historical claims from validated practices; tests CRLF/role/hash/range and budget. I1 prerequisite.
I5 parent_port.py and tools/code-symbols/parent-contract.ts: strict nested schema, authenticated tenant/repo/revision-bound transport, revocation and no caller filesystem paths. I3/I4 prerequisite.
P1 W04.01–02 parent adapter: reconcile sandbox/<uuid> vs agntia-code/<uuid> with explicit mapping or single agreed canonical naming; principal owner/actor/tenant mapping, build vs build-server profiles explicit, no silent translation. Reuse TaskWorker and governed runner; no second queue. S1–S5 and convergence prerequisite.
P2 W02/W04.03–09: editor/read/CAS/test/checkpoint/push projections and actual isolated repo acceptance. P1 prerequisite.
P3 W08.04/W09.04: IADev authorized index/read adapter, exact repo/commit/blob/source provenance, no duplicate RAG; index confirmed commits, never treat working tree as committed evidence. I5 and convergence prerequisite.
## Cross-lane simulation (static)
Onboard pinned repo → authorize sandbox → prepare → edit CAS → test → commit → approved publication → confirmed revision → IADev inventory/index → evidence retrieval → LLM-authored report → canonical receipt/journal. Failure at publish unknown blocks indexing that purported revision until reconciled; index failure does not undo confirmed commit. Read-only retrieval cannot authorize edits. No production credentials.
## Gate and rollback
Child build/test and strict consumer first, then two tenants, restart, resource cleanup, provenance and source range tests. Disable adapters independently, retain receipts and checkpoints; no destructive rollback or forced push. Exact hunks and test commands require actual converged parent and child source inspection; this is ordered consolidation, not executable patch certification. No tests run. Next C09.02.
