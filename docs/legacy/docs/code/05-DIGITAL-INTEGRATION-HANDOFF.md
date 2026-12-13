# C05 — Digital integration handoff
Status: static design complete; NO_GO production. No parent executable changes. Baseline campaign/code 16180389b0926deeac0b3359bb664bd730ddf4c7. Rebase documentation only after convergence review.
## Authority
Slow proposes, kernel authorizes, runtime executes, Fast/Presenter communicates. Child repositories provide bounded capabilities, not autonomous agents or independent enterprise authority. Existing parent capability registry and tenant resolver remain canonical. No direct cross-child writes.
## Pinned candidates and admission
| Child | Observed candidate | Package / interface | Missing admission evidence |
|---|---|---|---|
| agnte-sandbox | 37221d6808724fbf115ead15702fb78bc9cce9bf | @agntia/sandbox alpha.0 | lockfile, compile/test, durable sessions, isolated provider, Git broker |
| agntia-iadev | ea8afe5ceeddaa6e67cc049925153631ba620fb7 | Python knowledge service and parent port | K00 source audit, pinned build, TS bridge, tenant binding, real fixtures |
| agntia-ciberseguridad | 10d71d8949e46646e82ae97a9721c9f35bc7abad | @agntia/ciberseguridad alpha.3 | CP gates, SDK compile/test, provenance, parent alpha.2 migration |
| agntia-iamotion | 627f3167738596ffcf7711321568f729bff4c964 | @agntia/motion and /conversation | frozen install, browser/pack/performance gates, exact IA TYPO surface identification |
| agntia-video | 030adac8d9dec297cae83b2a3757df97f1be719d | @agntia/video + Python/FFmpeg | tenant isolation, durable jobs, cancellation, typed responses, provider rights |
| agntia-webstudio | 913e4c791cc6630fbd37a42d0e13f87b29f5bd5b | proposed @agntia/webstudio | implementation and G1–G4 admission |
WebDesign separate repository name unresolved (404). IAMotion and WebStudio read-only; IA TYPO hardening owned by parallel campaign. Video README updated on isolated branch, not main.
## Capability mapping (families, not registered IDs)
Sandbox: session/read/edit/test/git; revision CAS, diff/checkpoint/commit receipts. IADev: knowledge/context/graph; source hash and line spans. Cyber: assets/audit/findings/jobs/report/remediation/retest; snapshot, policy, evidence IDs; remediation fixture-only. Motion: assets/spec/preview/render/documents/templates/bindings; exact template version, source revision, export budget. Video: project/edit/upload/analyze/beats/render/download; plan revision, source media, render job and delivery; publication separate. WebStudio: brief/style/design IR/compile/audit/preview/infrastructure/lifecycle; proposed contracts, no executable capability claims.
## Integration patchsets (planning only)
V01 document/revision adapter; V02 capability mapping; V03 export budgets; V04 artifact references and receipts; V05 parent projections; V06 synthetic/real separation; V07 cross-domain compatibility. TYPO01 exact version; TYPO02 semantic binding; TYPO03 browser adapter; TYPO04 accessibility/static fallback; TYPO05 provenance. Do not duplicate child engines or precompile per token. Parent runtimeOutcomeSchema at baseline is restricted to slow cognition jobs; reconcile with VIVA before extending.
## Installation
Pin source SHA and toolchain per child. Build/test in isolated runner, generate versioned artifact and SHA256 manifest, verify strict clean consumer and dependency graph, then reviewed parent vendor/lockfile patch. Parent baseline Node >=22.6, pnpm 11.19; Video requires >=22.13; IAMotion pnpm 11.25, Sandbox 10.11, Video 10.15, Cyber npm. Resolve actual runtime versions and workspace after convergence; apps/server/package.json absent at inspected path. Python services and heavy renderers outside browser/edge. Browser only safe presentation exports, no server credentials.
## Trace and acceptance
Bind tenant/project/actor, capability/version, authorization, correlation/causation, input revision/hash, job, receipt, artifact digest and dependencies, durable event and projection. Verify access on retrieval. Accepted is not completed; unknown reconciles before retry; export is not publish; synthetic never substitutes real. Tests: two tenants, revoked scope, stale revision, duplicate dispatch, timeout/unknown, malformed result, missing provider, artifact integrity, browser accessibility/performance, rollback and own-tenant dogfooding. Record exact SHA, command, exit, evidence; no PASS inferred from source. GO controlled preparation only. NO_GO production until convergence, executed gates and owner approval.
## Next
C06 artifacts and vibe coding; C07 workspaces; C08 granular patchsets; C09 simulation; C10 convergence; C11 certification. No merge/deploy authorization.
