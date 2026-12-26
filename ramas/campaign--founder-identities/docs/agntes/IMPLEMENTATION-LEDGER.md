# AGNTES implementation ledger

2026-11-30 — G01 partial, provisional branch created. VIVA base 94b9b5e64f92c9ac862430d901ffa446c420fc6e; canonical design bd5d63b31a94247310d3f2336a7bc2ffb3c06785; FRACTAL b4158e9a0bb85325267cbee5363b792944ca0ba8; main cd2eaa1db5e5e11aeb9dc4074dddcd206db36bc2. Integration commit 9818b9bdbbe5d32e2c69cbb0011602f9226c1005 copies 28 original document blobs, zero path conflicts, no functional changes. VIVA certification document remains NO_GO; historical 1180 pass not certification of current HEAD. Tests NOT_RUN. No main/deploy/provider effects. FRACTAL comparison returned 300 files (potential API truncation), not exhaustive; do not merge wholesale. Main diverged 34/463, requires selective reconciliation of deployed web and other changes. AGNTES diverged 42/126, 28 docs only. G01 remains partial until VIVA gate evidence and selective FRACTAL/main/Trans reconciliation. G02–49 planned; no verified code units claimed. Next: reconcile native company compiler and existing FRACTAL artifacts against current VIVA, prepare G02 granular changes without replacing publication or activation. No live provisioning. Supervisor rechecks HEAD before changes; branch is provisional and may require forward integration of VIVA updates. See design/08-COREOGRAFIA-IMPLEMENTACION.md.


2026-11-30 — G02.03 / A01 ORG01, base 209b63d6f2f672fb113a7d2626342bd4e8a0c04c. Preserve existing compiler and installer. Complete pure planner identity checks: safe integer version, own-property name claims, reject foreign-template snapshot and skip tenant operation. Three regression tests authored, NOT_RUN. No installer, runtime, VIVA or external effects changed. G02 remains partial; replay through actual installer not demonstrated. Rollback: revert this commit. Next: reconcile installer snapshot and operation receipt semantics before G02 closure. VIVA testing/refactor proceeds independently per founder; no certification prerequisite for patchset preparation.


2026-11-30 — G02.04 / A01 ORG01, base 83fff65200f0b774e381dde0ba59c73eae9c1595. Preserve transaction/advisory lock, bootstrap, activation and publication receipts. Complete name-claim map (null prototype; reject contradictory claims) and read-only check (exact installation/registry provenance, version, status and all journal steps). Regression test authored, NOT_RUN. No live provisioning. G02 partial: version upgrades, same-version content drift and actual replay remain to reconcile. Revert commit for rollback.


2026-11-30 — G02.05 / A01 ORG01, base 3cd0d232c2ab7cc688192745d86d3a0a30e09e6b. Bind new installations and version upgrades to canonical bundle SHA-256 inside existing transaction. Reject same-version content drift before reservation writes; exact replay retains digest. Legacy records without digest remain unverified, not silently backfilled. Digest covers bundle only, not operator options or publication approvals. Regression authored, NOT_RUN. Membership changes on version upgrade remain separate pending governed reconciliation; do not infer revocation or automatically grant roles. No live provisioning. G02 partial. Rollback: revert commit (optional digest remains harmless).


2026-11-30 — G02.06 / A01, A02 boundary, base 924a2021151e714cec9bfb64f036482563e912fc. Compare requested human roster against completed installation journal before writes, including person/user uniqueness, owner binding, cardinality, normalized email and effective role. Reject composition drift with AGNTES_MEMBERSHIP_RECONCILIATION_REQUIRED; unchanged roster can upgrade. This is a conservative guard, not a membership migration workflow or proof of live membership state. Governed changes belong to G03+; no automatic grants/revocations. Regression authored, NOT_RUN. No live provisioning. Revert commit for rollback.


2026-11-30 — G03.01 / A02 ORG02, base 37a577a576c376a7a1158e8425ca7be1a4748d55. Preserve UserService, TenantService, ActorService and JWT. Add descriptive tenant/user professional profile contract and internal self-context reader using fresh membership, active user and tenant suspension checks, no legacy fallback. Dedicated collection is a proposed native Store extension, not a second identity registry. No writer or route; caller must bind authenticated principal. Schema test authored, NOT_RUN; persistence, governed publication, schedule/relationship resolution and two-tenant revocation integration tests pending. G03 partial. No main/deploy changes.


2026-11-30 — G03.02 / ORG02, base af48ec5fb3ddec03e137411b5426b69c44d6c305. Bind self reader to native tenant scope; add internal reviewed persistence port with mandatory approval callback, strict schema, fresh target membership, active user, tenant state and revision CAS/insertIfAbsent. Callback is an integration seam, not a PDP or durable approval receipt; no route or production caller. Integration test authored for two tenants, stale revision and revocation; NOT_RUN. Atomic authorization against concurrent revocation and approval receipt binding remain pending before exposure. No auth/runtime modifications.


2026-11-30 — G03.03 / ORG02, base 4cf7853a93a95f215cd575cd98b7276a231e3c12. Optional descriptive profile in BundlePerson, validated by native domain schema subset; pure compiler binds person IDs to installed user IDs and returns initial revision drafts. No automatic persistence, grants or activation. Missing/duplicate bindings fail closed for profiled persons. Existing bundles remain compatible. Draft revision 1 is for initial publication only; upgrades require CAS and approved revision. Test authored NOT_RUN. Production receipt/PDP integration remains pending; no claim of operational authorization. Revert commit for rollback.


2026-11-30 — G03.04 / ORG02, base f26b740d44818b6fd8fcea21ffda80571236a1ce. Reviewer must have active durable membership in current tenant before and after approval callback, inside existing Store transaction. No role grants; callback remains trusted internal authorization seam, not a durable native receipt. Added scope-denial and deterministic draft/binding tests. NOT_RUN. Structural contract/reader/compiler/persistence port implemented; G03 production integration remains pending (native approval receipt, atomic revocation coordination, caller wiring, relationship/schedule resolution). Do not expose port as endpoint or mark verified. Proceed G04 independently. No live effects.


2026-11-30 — G04.01 / ORG03, base ad76074d12a337b1d84e68a63d0f6aaaf8610693. Exact editorial catalog copied from b4158e9a0bb85325267cbee5363b792944ca0ba8:docs/actors/fractal/identity-reconciliation.json; pure strict reconciliation validation, canonical digest, unique IDs, separate quarantine and unresolved evidence. No name merge, no source-byte verification, no manifest publication or activation. Test authored NOT_RUN. Next reconcile catalog against native manifests and organization; no wholesale FRACTAL merge. Rollback revert.


2026-11-30 — G04.02 / ORG03, base d19db7c9914083bbc6e87be61a3b4703b27b6391. Bind native manifest to reconciled exact identity, family and pinned source path/commit/blob reference; quarantine denied. Return canonical manifest digest and no authority. Native compileActor/compileActorCandidate still verify actual source bytes and component integrity; no new compiler or publication. Tests authored NOT_RUN. Dossier materialization and real manifest mapping pending. Founder directs continued implementation waves before dedicated audit/testing. No live effects.


2026-11-30 — G04.03 / ORG03, base b3e30ccdf25c4c3695fa1699d1978dac600703e2. Materialize five exact editorial source documents for generic-finanzas from b4158e9a0bb85325267cbee5363b792944ca0ba8, with pinned Git blob references. Add reusable dossier compiler using native verifyActorSource, identity quarantine, source scope and duplicate checks. No prose-to-prompt conversion or invented identity attributes. First representative dossier only; remaining dossiers and reviewed component transformation pending. NOT_RUN. No activation.


2026-11-30 — G05.01 / ORG04 SEM04, base b1411a89998342137c78142e79c55b5793b217b8. Reuse FRACTAL organization compiler and exact organization catalog from b4158e9a0bb85325267cbee5363b792944ca0ba8; join complete candidate/quarantine sets to reconciled identities, preserve descriptive taxonomy/workspace references and peers, bind both digests. No membership, grants or activation. Test authored NOT_RUN. Tenant-specific mixed human/agent composition and semantic resolution pending G05.02/G09. No live effects.


2026-11-30 — G05.02 / ORG04 SEM04, base e0133827123f2a11dccc7b78567fd94b86c9606b. Pure tenant-specific mixed organization proposal, positions independent of principals, human profile revision/position binding, agent archetype eligibility, root/parent/cycle/duplicate checks, digest. No membership verification, instance resolution, persistence, authorization or grants. Tests authored NOT_RUN. Profile revision binding assumes immutable reviewed revisions; native publication/semantic integration pending. Proceed G06.


2026-11-30 — G06.01 / ORG05, base 63744fcd7d27a74d7ffcdfcef88017458beab5b7. Native PersonaRegistry already implements exact identity/revision/digest resolution, ambiguity rejection and tenant eviction; preserve these. Add descriptive immutable instance reference with explicit cache evidence and no authority, plus two-tenant/revision/eviction test. NOT_RUN. Durable publication and activation remain native; no new registry or publication path. Next wire mixed organization consumer to governed instance evidence.


2026-11-30 — G06.02 / ORG05, base f6ab853d08b4be0c6ec0119b5ca16eaede6878d3. Internal organization instance projection joins compiled mixed composition to exact registry pins and native durable professional-context evidence. Distinguishes unresolved, absent, cache-disabled and publication-evidence; no grants, no activation, no knowledge content returned. Scope check and principal authorization callback before/after; caller wiring and actual PDP/membership callback pending, no endpoint. Per-instance reads are not a common MVCC snapshot. Test authored NOT_RUN. Proceed G07.


2026-11-30 — G07.01 / ORG09 W01, base 245c536c09b55f74d33786932783caa7859b7d8f. Preserve native activation approval, transactional receipts and actor.activation.changed event. Revalidate observed registry identity pins after final principal check; reject eviction, replacement or changed cached enabled state. Test authored NOT_RUN. This is a local cache fence only, not durable revocation fencing or dispatch authorization. Native assignment revocation and event consumer integration remain pending. No live effects.


2026-11-30 — G08.01 / SEM01, base 4ef95604286041654fed3ee738ae7ad2939971d6. M02 nine professional domain candidates; extensible tenant proposal with subdomains, many-to-many position assignment, reference/cycle/duplicate validation and normalized digest. Preserve taxonomy.ts technical families unchanged. Position IDs are supplied by caller, not durable tenant proof; composition binding and crosswalk provenance pending. Tests authored NOT_RUN. No grants or live effects. FRACTAL 03-ORGANIZATION.md guessed path returned 404 and was not used; M02 is the source for this unit.


2026-11-30 — G09.01 / SEM02, base 744ac96110599f2c3980a9c31dbd136658ad1c8b. Materialize M02 18 taxonomy ordinal keys and compile selected many-to-many classification of native ontology entity/relation kinds. Strict tenant/version/vocabulary/reference validation, normalized digest; no new kinds, tables, grants or publication. Native ontology and compileTenantDomain unchanged. Actual tenant mapping and instance relations remain pending G10/G13. Tests authored NOT_RUN.


2026-12-01 — G10.01 / SEM03, base 8cc6a71e6d184925b63834c75642b57ac1869573. Pure source reference index using native semanticReferenceSchema, tenant and source allowlist, one-to-one instance/native reference, deterministic digest. No actual persistence adapters wired; fixture source only, not verified evidence. Tests NOT_RUN. Founder clarification: LAIA is a digital person aware of being AI; persistent professional roleplaying, natural communication, simulated biography and personal life, professional competence without engineering self-description, real contrasted business results. Synthetic consciousness is narrative/functional continuity, not phenomenal claim. Apply to G14–18 and G41–44; never treat narrative as operational evidence. No changes to kernel or runtime.


2026-12-01 — G11.01 / SEM05. Separate observed references, plans, forecasts, simulation and narrative; effective/recorded time, as-of cutoff, tenant scope and exact minor-unit monetary representation. Pure classification, not receipt verification; native operational-facts reader unchanged. Currency syntax only, no ISO membership or aggregation. Tests authored NOT_RUN. Native source adapters and evidence verification pending G31/G48. No live effects.


2026-12-01 — G12.01 / SEM06. Resolve professional manifest domain/capability/SOP/skill aliases against pinned native semantic lexicon revision and digest, exact bidirectional resolution, reject missing/ambiguous/unused aliases. Preserve opaque native IDs and manifest slug constraints. Caller must supply tenant-authorized lexicon; no durable tenant binding or knowledge reference resolution yet. No grants, native lexicon unchanged. Tests authored NOT_RUN.


2026-12-01 — G13.01 / SEM08. Compose native compileTenantDomain unchanged with G05/G08/G09/G10 descriptive proposals; validate tenant and source instance/kind against native batch, digest composite. No publication payload changes, no live effects. G12 professional aliases and G11 facts not wired into this proposal; source adapters, durable membership and publication pending. Tests authored NOT_RUN. O1 structural first pass, not closed operationally.


2026-12-01 — G14.01 / KNOW01–02. Compile tenant editorial corpus using native dossier/source verification, shared source deduplication, explicit domain and identity refs, personal classification fences and deterministic digest. No RAG indexing or serving; company policy source authorization and complete FRACTAL corpus recovery pending. Classification checks cover supplied dossiers only; source integrity is not truth or authorization. Tests authored NOT_RUN. No live effects.


2026-12-01 — G15.01 / KNOW03. Add pure document-reference resolution in native actor-knowledge module; exact tenant/identity, indexed verified professional/company-policy metadata, ambiguous/retired/pending/personal refs unresolved. Existing publication/activation reader unchanged. Caller-authorized metadata and declared refs required; no wiring to durable reader or RagService yet, no proof of current revision. Tests authored NOT_RUN.


2026-12-01 — G16.01 / KNOW05. Optional professional pin filter in native PreparedRagContext, exact source version, maximum five hits, empty allowlist no retrieval, authorization callback before preparation/write/return. Existing owner scope retained; search ranks owner corpus before filtering (recall limitation), no shared corpus grants. Callback and pins require trusted caller wiring, no durable professional revocation fence or G15 adapter yet; existing private memory lifecycle unchanged. Tests authored NOT_RUN.


2026-12-01 — G17.01 / KNOW04. Native conversation profile renderer adds explicit Fast/Slow guidance, digital-person identity, natural communication, simulated biography vs business facts, evidence-based attribution and no authority. Authorized cache selection uses same entry snapshot and rejects system/colon tenant. Default Fast preserves signature compatibility; Slow caller wiring and durable authorization pending. Tests authored NOT_RUN.


2026-12-01 — G18.01 / KNOW07. Add composition adapter over native ContextServingFacade.prepared/readSnapshot and PromptRegistry.record, lane profile, publication/activation digest provenance, UTF-8 byte budget, snapshot/profile revalidation. No remote RAG or new storage. Trusted durable profile callback and runtime call-site integration pending; revalidation not atomic with registry write, no new event schema. Budget test authored NOT_RUN; integration/revocation tests pending.


2026-12-01 — G19.01. Reconcile descriptive candidates against fresh native CapabilityProvider.resolveBundle and pinned semantic lexicon/publication, exact IDs and contract versions/digests, unresolved candidates retained. No dispatch or registration. Caller authorization and full FRACTAL 217-row crosswalk adapter pending; no inventory endpoint. Uses native cognition digest convention. Tests authored NOT_RUN.


2026-12-01 — G20.01. Native CapabilityRunner validates selected contract for every dispatch path and rejects mismatched IDs and ambiguous tenant bundles at initial and fresh reads. Existing PDP, claims, approvals and executor selection unchanged. No professional inventory dispatch bridge or input/output schema interpreter yet. Tests authored NOT_RUN.


2026-12-01 — G21.01. Compose native G05 organization proposal and G19 inventory into descriptive position assignments, retain mixed occupants and unresolved declarations, validate tenant and inventory digest. No permission grants, individual competency verification, live membership or activation checks; trusted compiled organization input required. Tests authored NOT_RUN.


2026-12-01 — G22.01. Bind native SOP snapshots to G21 positions with exact revision/digest, explicit timestamps and active flag, tool allowlist and tenant validation. Descriptive only; trusted snapshots required. PatternCompiler search returned no results; compiler/executor integration deferred to next pass, no replacement introduced. Tests authored NOT_RUN.


2026-12-01 — G23.01. Reuse native skill schema and owner-scoped skills store for pinned metadata projection, exact version/digest, active status, repeated read and caller authorization. No installation, prompt or entrypoint exposure. Marketplace and SOP consumer wiring pending; scope convention must be verified by trusted caller. Tests authored NOT_RUN.


2026-12-01 — G24.01. Compose native skillPackageSchema and workspaceTemplateSchema into inactive descriptive template with exact registered skill/role references and unique workspace mapping. No new marketplace, installation or role grants. Caller supplies trusted tenant-local registered IDs; versioned source provenance, SOP composition and marketplace publication pending. Tests authored NOT_RUN.


2026-12-01 — G27.01. Native SOP executor rejects stale/cross-kind interaction state before conditional skip, preserves pending interaction through condition changes, restricts answer consumption to ask_user. No new task engine. Durable approval receipt verification and resume endpoint CAS remain pending; legacy tasks with unbound answers may reject and need migration review. G25/G26 unresolved. Tests authored NOT_RUN.


2026-12-01 — G28.01. Legacy ConversationAgent no longer copies client roleId into kernel personaId. Preserve authenticated owner/actor, thread and correlation. V2 cutover untouched. Durable authorized professional profile and prompt registry wiring still pending; legacy kernel turns now omit persona attribution intentionally. No runtime tests executed; regression test pending.


2026-12-01 — G29.01. Native WorkspaceRegistry validates and freezes registered templates, rejects duplicate roles, exposes exact registeredForRole lookup separate from legacy chat fallback. Presentation only; no command authorization. Dispatcher/workspace-adapter paths queried returned 404; actual query/command wiring remains pending. Tests authored NOT_RUN.


2026-12-01 — G30.01. Native CapabilityRunner rejects retry claims with missing attempt identity or invalid/overflow fence; invalid claim timestamps cannot trigger stale recovery; invalid approval expiry denies. Existing CAS and outcome reconciliation retained. Legacy malformed claims require manual reconciliation. Tests authored NOT_RUN; no provider effects.


2026-12-01 — G31.01. Native outcome classifier prioritizes explicit uncertainty markers over contradictory confirmed/accepted/no-effect declarations, preventing false confirmation and unsafe retry. Existing outcome taxonomy unchanged. RuntimeOutcomeProjector currently verifies Slow receipts only; business claim-to-evidence projection remains pending. Tests authored NOT_RUN.


2026-12-01 — G32.01. Native CognitiveProjector projects evidence edges for verified Slow terminal outcome and reported meta hint within one transaction, including cancelled outcome without hint. Reuses existing evidence graph and receipt verifier. Business capability receipt projection remains pending G31; transaction/replay/revocation regression tests pending NOT_RUN. No new memory store.


2026-12-01 — G33.01. Materialized M05 exact 16-child inventory with strict descriptive compiler. Observed main package manifests for IAMotion and video at pinned commits; cybersecurity parent vendor dependency observed, child package read 404; iadev package read 404. Other children unverified. No operation verified, no install/dispatch, no child changes. G34 founder selection pending; tests NOT_RUN and not authored.


2026-12-01 — G34.01. Compile explicit tenant child selection against G33 inventory, exact commit/version and unique priorities; empty selection valid. No founder priority assumed, no operation verified, no install or grants. Inventory provenance remains caller-supplied; actual distribution verification and durable approval pending. Tests authored NOT_RUN.


2026-12-01 — G35.01. Native email/calendar SOP proposal keys bind task, SOP revision, step and canonical data digest; no raw message contents in new keys. Existing approval path unchanged. Legacy pending proposals may need reconciliation across key migration; no provider dispatch. WhatsApp route path queried 404; child operations and founder selection pending. Tests authored NOT_RUN.


2026-12-01 — G36.01. Native BusinessGraph rejects losing entity/relation insertIfAbsent races with 409 instead of returning fabricated success; entity.created emitted only after successful insert. No new CRM. Natural-key dedup concurrency and event atomicity remain pending; relation duplicate behavior changes to conflict. Social route queried 404; child commercial operations not integrated. Tests not authored or run.


2026-12-01 — G37.01. Exact BigInt calculation on native business fact partition, explicit modality/currency, rejects duplicate semantic subjects and missing/mixed currency amounts. No accounting balance or verified evidence asserted. Caller must select homogeneous additive facts; no ledger, FX, fiscal or legal engine, no child integration. Tests authored NOT_RUN.


2026-12-01 — G38.01. Read pinned video 0.4.0 client/types and IAMotion public exports. Added local video Job projection, exact project/job and terminal revision/mode, bounded output paths, pending vs reported-done vs unknown. Assumes render kind and render path job ID; server implementation not verified, must reconcile before wiring. No artifact byte verification, dependency installation or child edits. Tests authored NOT_RUN.


2026-12-01 — G39.01. Reused native C14 CyberSdkBridge; snapshot delegation fields before asynchronous authorization, reject malformed token type, recheck parent authorization after result minimization. No new SDK, dispatch or child changes. Snapshot shallow (trusted client reference retained); no atomic revocation fence. Formation and IADev wiring pending; tests not authored/run.


2026-12-01 — G40.01. Read-only reconciliation of explicit child selection pins with fresh native published capability bundle and contract digests; duplicate bindings rejected, authorization checked before/after, bundle reread. No runtime wiring, artifact verification, installation or rollback execution. Caller-supplied inventory/bindings are descriptive; no proof of implementation. Tests not authored/run. O4 first pass only.


2026-12-01 — G41.01. Existing apps/web TeamView no longer converts role API failure to empty team. Clears stale roster/overview/detail/modals on failed load and marks counters and empty state unavailable. All-or-nothing load chosen; demo unchanged in normal flow. No actor screen-reader wiring, session race fence or profile/universe integration yet. Tests not authored/run.


2026-12-01 — G42.01. TasksView restricts synthetic task rows and approval banner to explicit demo session with empty unfiltered roster; disables sample review action. Real empty lists no longer fabricate invoices or completed work. Existing layout preserved. Upstream loading/error, agenda and actor Hoy reader pending; tests not authored/run.


2026-12-01 — G43.01. Native ActorScreenReader projects bounded published professional topics/trust/memory class/truncation into inteligencia-13 alcance and declaration revision into inteligencia-01 revisión, retaining exact provenance and existing authorization/reload. No narrative fields added; no document retrieval, competence claim, new store or frontend wiring. Tests not authored/run.


2026-12-01 — G44.01. Native screen reader projects current retained SOP assignment revision/count, declared scope restriction and current identity revision in evolution; no inferred learning, history, effective permission or execution. Existing authorization and reload retained. Historical receipts, evaluations, pattern drafts and UI consumers pending. Tests not authored/run.


2026-12-01 — G45.01. Native workspace API validates catalog rows and unique IDs, rejects stale session responses, validates view query/action declarations and duplicate actions. No new workspace mapping or grants; existing UI preserved. Strict nonempty fields chosen from current interface; compatibility with all demo/live producers needs tests. Tests not authored/run.


2026-12-01 — G46.01. TeamView keyed by native session revision; session capture and latest-request fence prevent stale roster responses and callbacks; verifies company tenant ID, guards add/toggle/demo activation. No global session audit or tests run. Server authorization remains authoritative.


2026-12-01 — G47.01. Reusable synthetic mixed company fixture (3 humans, LAIA and Marcos, 3 positions) and two-tenant deterministic compiler acceptance test. No persistence, membership, activation, real data or runtime effects. Tests authored NOT_RUN; operational dogfood pending.


2026-12-01 — G48.01. Native business facts observed boolean ratio, explicit half-open effective period and recorded cutoff, numerator/denominator, null empty population, duplicate subject and nonboolean rejection. Caller selects homogeneous population; no evidence verification, completeness, Observer wiring or tests run. No new store.


2026-12-01 — G49.01. First-pass continuation index and explicit NO_GO acceptance boundary. G25/G26 and production consumer connections remain development work, not tester-only work. No tests run, no merge/deploy. Continue implementation before final handoff.


2026-12-01 — C02.01. Organization instance reader snapshots composition and expected pins before async authorization; recomputes native mixed composition digest and checks descriptive authority/installable flags. Prevents caller mutation from changing projection mid-read. Digest is integrity only, not publication proof; durable composition/membership consumer remains pending. Tests not run or authored.


2026-12-01 — D01.01. Founder-first organization compiler delegates to native mixed organization compiler; one explicit human founder and five exact eligible catalog identities (including agntia-juan-gestoria, not conflicted finance identity). Caller supplies reviewed founder profile and catalog pin. No membership, tenant provisioning, activation or permission grants. Proposed roster pending founder review; tests NOT_RUN.

2026-12-05 — D01, prueba integrada del equipo founder. `tests/viva-c10-positive-slice.test.ts` fija los cinco perfiles por commit y Git blob, pasa por el compilador, publica las cinco revisiones desactivadas y comprueba la repetición idempotente. El tenant de prueba usa decisiones de publicación sintéticas y aprobación HTTP de activación. Fast recibe el perfil correspondiente en cinco turnos. LAIA recorre también Slow, Kernel, solicitud humana, SOP local y dossier Observer. Los otros cuatro perfiles se activan sin SOPs asignados. Inferencia simulada, sin conexiones externas. La prueba no acredita publicación, asignación de capacidades o inferencia en un tenant real.
