# Anexo A · Inventario Git reproducible

Base: `d5cb375cac2804f620bc09340081599b6a0c8298`. 215 heads observadas; 77 referencias seleccionadas recuperadas, 62 sin commits exclusivos y 15 con commits exclusivos. No es una auditoría exhaustiva de las 215.

La diferencia es `git rev-list --left-right --count main...rama`; los ficheros son `git diff --name-only main...rama` (desde ancestro común, no diff directo entre puntas). Las ramas antiguas no deben fusionarse completas. Ancestro no significa funcionalidad viva.

| Rama | SHA | Main exclusivo | Rama exclusiva | Ficheros en diff | Ficheros de dominio/runtime/tests/empresa |
|---|---|---:|---:|---:|---:|
| `DOGFOODING` | `1268d7bd9fedc89f22cfabba9e198e6b6b057774` | 2043 | 1 | 1 | 0 |
| `LAIA` | `3605e5a3e0256fdfd851ea82f6ce829261dd1f93` | 2106 | 0 | 0 | 0 |
| `NOWAIT` | `5a4b25d229f338ae7257206ac337a09611cc01bc` | 2111 | 0 | 0 | 0 |
| `ORACLE` | `256a7ae558601cf5788c33bf944c086eb9f7f389` | 2111 | 0 | 0 | 0 |
| `TRAINING` | `608b3344dc139f4d4141c80d68d3f5c7cb78bb96` | 2111 | 0 | 0 | 0 |
| `Trans00` | `d455f0e6308c55e6f5b1ba49d2f7c55837a9797f` | 2317 | 0 | 0 | 0 |
| `Trans01` | `61b76ac514039fd9d3188dffc33abf2a2c28016a` | 2715 | 0 | 0 | 0 |
| `Trans02` | `5fc0ec4a90c3ce22755cb87b57c3d224664d2018` | 2708 | 0 | 0 | 0 |
| `Trans03` | `7e847bf86c46b192d79d76e96ed791af52a21bd6` | 2729 | 0 | 0 | 0 |
| `Trans04` | `7c422f9a0f6d5686434466669c7df2f12255311e` | 2739 | 0 | 0 | 0 |
| `Trans05` | `46529cabd8479c9e1be6da8459485137999f40f2` | 2697 | 0 | 0 | 0 |
| `Trans06` | `db5da93775401fe0d582d3cffe30f8d33a8b21c6` | 2409 | 0 | 0 | 0 |
| `campaign/actor-department-experience` | `be4db95e55b6a9b7e4a381b924b797256013fdcd` | 2143 | 0 | 0 | 0 |
| `campaign/actors-fractal-consolidation` | `34b7db38ddb67d9f34cca5868ed995c40857f77b` | 1915 | 0 | 0 | 0 |
| `campaign/agntes-canonical` | `bd5d63b31a94247310d3f2336a7bc2ffb3c06785` | 1764 | 0 | 0 | 0 |
| `campaign/business-automation-contracts` | `07f1d4ddad731eb91647a5c354d6907cade6d50a` | 49 | 14 | 13 | 0 |
| `campaign/c01-arqueologia` | `28bb383e6f0595a7d4f97062df77d76f88abaff4` | 3081 | 0 | 0 | 0 |
| `campaign/c03-cognition` | `add8798b71a6a4cb16855d76085e84d737cd5117` | 3081 | 0 | 0 | 0 |
| `campaign/c04-conversacion-universal` | `c8293e8bb56f3a549e64affc336c139b61979447` | 3082 | 11 | 23 | 13 |
| `campaign/convergence-core-01-08` | `f1c1d4b5a1a90b6942941b82c34af924dde09def` | 202 | 0 | 0 | 0 |
| `campaign/convergence-core-01-10` | `265c21ac7d19944336f8f2746cfd7908922484af` | 160 | 0 | 0 | 0 |
| `campaign/convergence-repair` | `7a62f1611d7f80f8f12a4351d06413144ae76da0` | 1605 | 0 | 0 | 0 |
| `campaign/convergencia-operativa-12x4` | `8672f8c1035067e77de76080aabbe8d4c8030fe5` | 2724 | 0 | 0 | 0 |
| `campaign/core-01-kernel-autoridad` | `63c79417cd04242a1df3217e9da3f8ca76b9abc3` | 275 | 0 | 0 | 0 |
| `campaign/core-02-identidad` | `13403aabe80592f274bfa265c25c30b13159228b` | 270 | 0 | 0 | 0 |
| `campaign/core-03-runtime` | `e9e772ae724b5a6d87fab52196b30fd5bdc5d326` | 265 | 0 | 0 | 0 |
| `campaign/core-04-capacidades` | `e6ae687fcd94ded2383df554f5c1c90b3921f81e` | 260 | 0 | 0 | 0 |
| `campaign/core-05-sops` | `00fbba2cbed6c3fc4983d9df04b35f1fdf33181d` | 253 | 0 | 0 | 0 |
| `campaign/core-06-cognicion` | `438cfbdeeffd0ee82b77a3b53b1c8d902f77ad69` | 244 | 0 | 0 | 0 |
| `campaign/core-07-fast` | `f4994f62fa767408062a71480488b806a0a552da` | 235 | 0 | 0 | 0 |
| `campaign/core-08-eventos` | `cc130362c5bc5ed1b11ae6823aaaf72e696f7f1c` | 225 | 0 | 0 | 0 |
| `campaign/core-09-memorias` | `819bcd3acb123f5c75c046890a1dd85e134ff277` | 195 | 0 | 0 | 0 |
| `campaign/core-10-ontologia` | `abbb08c16ec28e7efe1d0f45f8277fd6e5960496` | 187 | 0 | 0 | 0 |
| `campaign/core-11-rag-atencion` | `eb89f0c5e8915660f7479d2b509ed98c4fb9923c` | 159 | 11 | 10 | 7 |
| `campaign/core-12-compilador` | `0fcc43fc7a425fb0370077f6ce45d20f19c8e093` | 159 | 15 | 14 | 11 |
| `campaign/core-13-organizacion` | `c67fb91bcdefc48b1ca63fe75e602f0414d228b9` | 159 | 20 | 19 | 16 |
| `campaign/founder-identities` | `21e103173d78255feec523587c98bd2a5cd77df9` | 306 | 5 | 22 | 18 |
| `campaign/pmv-agentes-founder` | `c0211db92ac93885508a5c526e85c397ba119ee6` | 286 | 0 | 0 | 0 |
| `convergence/repair-agntes-base` | `c71284af90529e444b271f1d51f53af3b72256cc` | 1609 | 0 | 0 | 0 |
| `dogfooding/carla-community-manager` | `8cdff645e67103e08d136078bca51522e2f2750b` | 0 | 8 | 99 | 98 |
| `dogfooding/empresa-minima-venta` | `d353f384c7a5158b2d9981a1aeddc22cd21b67d0` | 290 | 1 | 7 | 6 |
| `dogfooding/tres-empresas` | `259092d7ed8948cdd511cf61b7b17defd8659fa5` | 276 | 0 | 0 | 0 |
| `exec/Trans01` | `bd3a31ecececde01067b4f8d37200cfda69e7e3c` | 2222 | 0 | 0 | 0 |
| `exec/Trans02` | `c99951fe653ceadbd70cf8ad479a35f62023a300` | 2221 | 0 | 0 | 0 |
| `exec/Trans03` | `5e8b1272284624faf653e122268f66292b91ec82` | 2267 | 0 | 0 | 0 |
| `exec/Trans04` | `9eb03fd57b5200bf0b1b41a6107962c27de8d2d8` | 2219 | 0 | 0 | 0 |
| `exec/Trans05` | `ba56896b23b926b1a4fe134af92e4b30e4ab3434` | 2247 | 0 | 0 | 0 |
| `exec/Trans06` | `7663df43e73ab8e116c39e105b8d1bb3475a9cf5` | 2245 | 0 | 0 | 0 |
| `feat/business-command-studio-demo` | `f9c344b828b391df65bf873bf5155897c3c03fef` | 3040 | 0 | 0 | 0 |
| `feat/cognition-v2-W4-backfill` | `88f4246e930e3cea9f96ae8be97a7f5475358804` | 3117 | 0 | 0 | 0 |
| `feat/cognition-v2-W5-outcomes` | `33f97608c2d62935e019e06ab38963b4fc51b9b7` | 3115 | 0 | 0 | 0 |
| `feat/cognition-v2-W6-jev-contract` | `1f63fa9929a48c16f02344a0b1efa52216f2e91a` | 3114 | 0 | 0 | 0 |
| `feat/cognition-v2-runtime-C00-C15` | `685ef3a17e77245fdb2d7b438584c237beccd91e` | 3103 | 0 | 0 | 0 |
| `feat/cognition-v2-stepwise-001-504c0b5b` | `770f86e86f84cf66790884f59e2734228db9e934` | 3094 | 0 | 0 | 0 |
| `feat/cognition-v2-worker-reliability-504c0b5b` | `2b117b6fa4f030651ced611da9860dfcfdd6fd71` | 3095 | 0 | 0 | 0 |
| `feat/continuacion-c05-voz-cognition-v2` | `54f7fbfe99c20559049c0af585d70c475e306e32` | 3082 | 84 | 46 | 32 |
| `feat/dogfooding-v1` | `6ea0c400314f849518b4b7c164a2e584b28afa8d` | 2654 | 0 | 0 | 0 |
| `integration/agntes` | `c890918189766e3ab6b52e5ca85aefe41c563c25` | 1615 | 0 | 0 | 0 |
| `integration/trans00-core` | `892061c98f21c371739c16c781a7ad8d9bbe4c61` | 2218 | 0 | 0 | 0 |
| `integration/viva-codex` | `a56c04648612ffa7f64f6165dd1c63ffb0eef338` | 1603 | 0 | 0 | 0 |
| `plano/ag1-autoridad` | `e009a3595529441540adbc718df9a9d5b004ace6` | 0 | 3 | 0 | 0 |
| `plano/ag2-a02-encender-slow` | `a819b89c50f3089b1c59626e917d11c7efab798d` | 0 | 4 | 9 | 8 |
| `plano/ag2-a03-recibos-memoria` | `9523dbba4d2869d4d83eeb3b7a802871f969d5cf` | 0 | 8 | 18 | 17 |
| `plano/b01-resto` | `328bdf5e82f619a675a2c1df9307f0d2eaac469d` | 0 | 2 | 8 | 3 |
| `plano/reparto-5-agentes` | `f9ae73223657e90ac953e89a5a01de1552bc1785` | 0 | 2 | 1 | 0 |
| `viva/01-baseline` | `c448b5303d11f87e59a1f18ea97fb396f499f610` | 2129 | 0 | 0 | 0 |
| `viva/02-observability` | `0a7b6f1658b3b6beb1e01c67e7c2b7f801538b4d` | 2128 | 0 | 0 | 0 |
| `viva/03-cognitive-evidence` | `ea00f1539041fcf5d85b971687202dce147ecf95` | 2136 | 0 | 0 | 0 |
| `viva/04-slow-observer` | `d5278500a3f17eec76840f8edb6344b245d4a6dd` | 2129 | 0 | 0 | 0 |
| `viva/05-fast-agents` | `eb0020fee03cc07c455b3aac9da347e93aa3a975` | 2138 | 0 | 0 | 0 |
| `viva/06-owner-compiler` | `b7783f2a162d01932bb33cd1ac4f8357295cf835` | 2135 | 0 | 0 | 0 |
| `viva/07-domains` | `52be8eda84e8e6f0242ac7a6c7de4497535b55ee` | 2136 | 0 | 0 | 0 |
| `viva/08-propagation` | `5aefc54971dd7d1b006831b3454413a0fc55a108` | 2139 | 0 | 0 | 0 |
| `viva/09-sop-factory` | `89180026802b3825df927ba301f1f159ecd191b4` | 2135 | 0 | 0 | 0 |
| `viva/10-verticals` | `889be9fdb6a4a7f04ff225d3945fa340df77d66e` | 2141 | 0 | 0 | 0 |
| `viva/11-served-views` | `ea58504972ee36323296672853d336893a1cd25a` | 2139 | 0 | 0 | 0 |
| `viva/12-dogfooding` | `1c59dd6e62dbe4b29bb03a7748762da7939222f7` | 2139 | 0 | 0 | 0 |

## Ramas con divergencia: commits y paths (sin interpretar equivalencia semántica)

### DOGFOODING

```text
1268d7bd docs(dogfooding): document 20 prioritized commercial services and GitHub automation design
```

```text
docs/campaigns/runtime-cognitivo-dogfooding/V2/Lanzar nuestra empresa/20 microservicios prioritarios y automatizaciones GitHub.md
```

### campaign/business-automation-contracts

```text
07f1d4dd docs(automation): close ten-turn design campaign and preserve isolated integration handoff
68822158 docs(automation): complete forty remaining SOP mappings and tenant activation design
86e5cbbd docs(automation): map document ingestion and financial SOPs to existing owners and safety gates
4d0bc1f8 docs(automation): map business domain ownership and forty SOPs against wave-one integration
ddb2878a docs(automation): design explicit Code handoff preserving coding authority and runtime
545b6227 docs(automation): design shared governed chat flow and A19 integration gates
9ce4e67b docs(automation): specify four pilot SOP flows and acceptance gates without implementation
9fb5885e docs(automation): specify reusable atomic contracts for candidate WhatsApp pilot
fe2bc51c docs(automation): reformat MT02 audit and matrix per supervisor guidance
f38cfaf3 docs(automation): align phase-3 backlog and supervisor handoff with execution guides
03c4a099 docs(automation): audit main history, producer branches, existing capabilities and child dependencies
a807a51c docs(automation): crosswalk all 100 SOPs to existing code and explicit gaps
dadbb0bf docs(automation): specify 100 candidate SOPs with triggers inputs outputs and effect gates
5038b623 docs(automation): design business capabilities against current plano and three chat surfaces
```

```text
docs/campaigns/business-automation-contracts/CATALOGO-100.md
docs/campaigns/business-automation-contracts/INFORME-SUPERVISOR-2026-12-10.md
docs/campaigns/business-automation-contracts/MT02-AUDITORIA.md
docs/campaigns/business-automation-contracts/MT02-MATRIZ-REUTILIZACION.md
docs/campaigns/business-automation-contracts/MT03-CONTRATOS-ATOMICOS.md
docs/campaigns/business-automation-contracts/MT04-COMPOSICION-SOPS.md
docs/campaigns/business-automation-contracts/MT05-CHAT-PRINCIPAL-TRANSVERSAL.md
docs/campaigns/business-automation-contracts/MT06-AGNTIA-CODE-HANDOFF.md
docs/campaigns/business-automation-contracts/MT07-CRM-VENTAS-COMUNICACIONES-AGENDA.md
docs/campaigns/business-automation-contracts/MT08-INGESTION-DOCUMENTOS-FINANZAS.md
docs/campaigns/business-automation-contracts/MT09-VERTICALES-Y-ACTIVACION.md
docs/campaigns/business-automation-contracts/MT10-CIERRE-Y-HANDOFF.md
docs/campaigns/business-automation-contracts/README.md
```

### campaign/c04-conversacion-universal

```text
c8293e8b fix(voice): abort active inference and recover expired sessions
020f6a1d feat(voice): expose authenticated sessions on the common chat thread
ebf22065 feat(voice): commit consented turns to the shared thread
3a77831b feat(voice): load authorized chat history for shared inference
44d04c93 feat(chat): persist authorized attachments with V2 turns
4d411912 feat(chat): persist completed V2 text turns on the server
f396fed6 feat(cognition): apply the active chat role in the authenticated tenant
4bb86045 fix(chat): build inference context from persisted thread history
142805f8 fix(chat): authorize the thread before starting inference
cc788a93 fix(chat): bind thread history to the authenticated tenant
90aeeebd fix(chat): append concurrent turns without replacing thread history
```

```text
apps/server/src/agent.ts
apps/server/src/app.ts
apps/server/src/conversation-history.ts
apps/server/src/conversation-turn.ts
apps/server/src/engine/cognition/v2/runtime.ts
apps/server/src/engine/conversation.ts
apps/server/src/engine/service.ts
apps/server/src/engine/voice-v2/contracts.ts
apps/server/src/engine/voice-v2/coordinator.ts
apps/server/src/engine/voice-v2/fast-adapter.ts
apps/server/src/threads-routes.ts
apps/server/src/voice-session-routes.ts
apps/web/src/api/chat.ts
apps/web/src/api/threads.ts
apps/web/src/demo/router.ts
apps/web/src/hooks/useChat.ts
docs/integracion-transversal-2026-11-21/evidence/C04-REPORT.md
packages/domain/src/errors.ts
tests/cognition-v2-http.test.ts
tests/cognition-v2-runtime.test.ts
tests/cognition-v2-voice.test.ts
tests/concurrency.test.ts
tests/tenant-http-e2e.test.ts
```

### campaign/core-11-rag-atencion

```text
eb89f0c5 docs(core-20): record CORE-11 and founder-approved convergence baseline
93dc45ca docs(core-11): report revalidated RAG and context patchsets, residuals and certification gates
0e27eb7f fix(core-11): preserve mixed longitudinal snapshots in the record-only attention view
3e9820f1 test(core-11): longitudinal excerpts must not break attention record projection
d9e99635 fix(core-11): validate HTTP search limits and consolidate text-only reingestion
b37fecd7 test(core-11): reject invalid search limits and binary reingest
b363bc6b fix(core-11): bind prompt segments and enforce historical prompt authority on direct lookup
b744e841 test(core-11): make prompt fixture schema-valid and check allowed lookup first
784eeb20 test(core-11): reproduce revoked prompt serving and mismatched segment
334b1182 fix(core-11): enforce chunk progress, scoped vector retrieval and positive integral limits
3c5b13e0 test(core-11): reproduce unsafe RAG configuration and vector scope
```

```text
apps/server/src/engine/cognition/v2/attention.ts
apps/server/src/engine/cognition/v2/prompts.ts
apps/server/src/engine/rag.ts
apps/server/src/rag-routes.ts
docs/campaigns/core-20/11-rag-atencion.md
docs/campaigns/core-20/README.md
tests/core-11/attention-longitudinal.test.ts
tests/core-11/prompt-authority.test.ts
tests/core-11/rag-boundaries.test.ts
tests/core-11/rag-routes.test.ts
```

### campaign/core-12-compilador

```text
0fcc43fc fix(core-12): resolve existing owner by exact normalized email without bounded scan
e1051f4f test(core-12): exact owner lookup bypasses bounded list and rejects ambiguity
2a9adee3 fix(core-12): preserve registry metadata, live pipeline and governed persona publication during bootstrap
7f3ba154 test(core-12): reproduce registry, live pipeline and governed persona overwrite
eb89f0c5 docs(core-20): record CORE-11 and founder-approved convergence baseline
93dc45ca docs(core-11): report revalidated RAG and context patchsets, residuals and certification gates
0e27eb7f fix(core-11): preserve mixed longitudinal snapshots in the record-only attention view
3e9820f1 test(core-11): longitudinal excerpts must not break attention record projection
d9e99635 fix(core-11): validate HTTP search limits and consolidate text-only reingestion
b37fecd7 test(core-11): reject invalid search limits and binary reingest
b363bc6b fix(core-11): bind prompt segments and enforce historical prompt authority on direct lookup
b744e841 test(core-11): make prompt fixture schema-valid and check allowed lookup first
784eeb20 test(core-11): reproduce revoked prompt serving and mismatched segment
334b1182 fix(core-11): enforce chunk progress, scoped vector retrieval and positive integral limits
3c5b13e0 test(core-11): reproduce unsafe RAG configuration and vector scope
```

```text
apps/server/src/engine/cognition/v2/attention.ts
apps/server/src/engine/cognition/v2/prompts.ts
apps/server/src/engine/rag.ts
apps/server/src/rag-routes.ts
docs/campaigns/core-20/11-rag-atencion.md
docs/campaigns/core-20/README.md
scripts/lib/agency-bootstrap.ts
scripts/lib/viva-owner-preflight.ts
tests/core-11/attention-longitudinal.test.ts
tests/core-11/prompt-authority.test.ts
tests/core-11/rag-boundaries.test.ts
tests/core-11/rag-routes.test.ts
tests/core-12/bootstrap-preservation.test.ts
tests/core-12/owner-preflight.test.ts
```

### campaign/core-13-organizacion

```text
c67fb91b fix(core-13): fail closed generic assignment writes until native lifecycle dispatch exists
92501801 fix(core-13): enforce persona scope and honest owner-local activity projections
ce03c1eb fix(core-13): enforce persona scope and honest owner-local activity projections
a77428ed fix(core-13): enforce persona scope and honest owner-local activity projections
f255099a test(core-13): verify scoped persona reads and absence of fabricated activity
0fcc43fc fix(core-12): resolve existing owner by exact normalized email without bounded scan
e1051f4f test(core-12): exact owner lookup bypasses bounded list and rejects ambiguity
2a9adee3 fix(core-12): preserve registry metadata, live pipeline and governed persona publication during bootstrap
7f3ba154 test(core-12): reproduce registry, live pipeline and governed persona overwrite
eb89f0c5 docs(core-20): record CORE-11 and founder-approved convergence baseline
93dc45ca docs(core-11): report revalidated RAG and context patchsets, residuals and certification gates
0e27eb7f fix(core-11): preserve mixed longitudinal snapshots in the record-only attention view
3e9820f1 test(core-11): longitudinal excerpts must not break attention record projection
d9e99635 fix(core-11): validate HTTP search limits and consolidate text-only reingestion
b37fecd7 test(core-11): reject invalid search limits and binary reingest
b363bc6b fix(core-11): bind prompt segments and enforce historical prompt authority on direct lookup
b744e841 test(core-11): make prompt fixture schema-valid and check allowed lookup first
784eeb20 test(core-11): reproduce revoked prompt serving and mismatched segment
334b1182 fix(core-11): enforce chunk progress, scoped vector retrieval and positive integral limits
3c5b13e0 test(core-11): reproduce unsafe RAG configuration and vector scope
```

```text
apps/server/src/engine/agents/personas/activity.ts
apps/server/src/engine/agents/personas/resolver.ts
apps/server/src/engine/agents/personas/routes.ts
apps/server/src/engine/assignments/service.ts
apps/server/src/engine/cognition/v2/attention.ts
apps/server/src/engine/cognition/v2/prompts.ts
apps/server/src/engine/rag.ts
apps/server/src/rag-routes.ts
docs/campaigns/core-20/11-rag-atencion.md
docs/campaigns/core-20/README.md
scripts/lib/agency-bootstrap.ts
scripts/lib/viva-owner-preflight.ts
tests/core-11/attention-longitudinal.test.ts
tests/core-11/prompt-authority.test.ts
tests/core-11/rag-boundaries.test.ts
tests/core-11/rag-routes.test.ts
tests/core-12/bootstrap-preservation.test.ts
tests/core-12/owner-preflight.test.ts
tests/core-13/persona-scope.test.ts
```

### campaign/founder-identities

```text
21e10317 Verify founder roster publication and activation through VIVA
7cae0e2c Trace verified Slow memory usage in Observer
08e9fc56 Trace verified memory usage in Observer turn evidence
b6b138c7 Prepare the five founder profiles and clarify Observer dispatch evidence
52f811e8 Resolve Juan identity and ground Laia in founder dogfooding
```

```text
apps/server/src/engine/agents/personas/conversation-profile.ts
apps/server/src/engine/cognition/v2/context.ts
apps/server/src/engine/cognition/v2/slow.ts
apps/server/src/engine/cognition/v2/turn-evidence.ts
apps/server/src/engine/observer/diagnostic-session.ts
apps/server/src/engine/observer/dossier.ts
clientes/agntia/personas/antonio/persona.json
clientes/agntia/personas/juan/persona.json
clientes/agntia/personas/laia/knowledge/CONTEXT-ASSEMBLY.md
clientes/agntia/personas/laia/persona.json
clientes/agntia/personas/marcos/persona.json
clientes/agntia/personas/pedro/persona.json
docs/actors/fractal/03-FRACTAL-ORGANIZATION.md
docs/actors/fractal/identity-reconciliation.json
docs/agntes/IMPLEMENTATION-LEDGER.md
docs/agntes/fractal/identity-reconciliation.json
tests/agntes-conversation-profile.test.ts
tests/cognition-v2-durability.test.ts
tests/cognition-v2-prompt-runtime.test.ts
tests/fractal-identity-reconciliation.test.ts
tests/viva-c10-positive-slice.test.ts
tests/viva-observer-dossier.test.ts
```

### dogfooding/carla-community-manager

```text
8cdff645 docs(carla): add channel prompt boilerplates and nine native pilot drafts
3a4aab96 docs(carla): stage 14-day social launch, brandbook, SOPs and image pilot
1f8b0394 docs(carla): specify contextual system prompt composition by brand and medium
6775a224 docs(carla): distinguish personal voice from adaptive tenant brand voice
4f4e23fe docs(carla): preserve founder editorial feedback and corpus import ledger
dfcebbe3 docs(carla): catalog 100 PAS problems and reconcile commercial reel numbering
694bbc34 docs(carla): preserve 300 technical differential IDs and source narrative plan
2d9e9c7d feat(dogfooding): stage Carla persona and tenant editorial library (phase 1)
```

```text
clientes/agntia/departamentos/branding-redes/01-fuentes/CONTROL-IMPORTACION.md
clientes/agntia/departamentos/branding-redes/01-fuentes/README.md
clientes/agntia/departamentos/branding-redes/01-fuentes/guion-maestro-300-recuperado.md
clientes/agntia/departamentos/branding-redes/02-diferenciales/D001-D300.md
clientes/agntia/departamentos/branding-redes/02-diferenciales/EVIDENCIAS.md
clientes/agntia/departamentos/branding-redes/02-diferenciales/README.md
clientes/agntia/departamentos/branding-redes/02-diferenciales/catalogo.jsonl
clientes/agntia/departamentos/branding-redes/03-storytelling-web/README.md
clientes/agntia/departamentos/branding-redes/04-problemas-pas/P001-P100.md
clientes/agntia/departamentos/branding-redes/04-problemas-pas/README.md
clientes/agntia/departamentos/branding-redes/04-problemas-pas/catalogo.jsonl
clientes/agntia/departamentos/branding-redes/04-problemas-pas/ranking-20.md
clientes/agntia/departamentos/branding-redes/05-reels/MAPA-TANDAS-PAS.md
clientes/agntia/departamentos/branding-redes/05-reels/README.md
clientes/agntia/departamentos/branding-redes/06-campanas/CONTRATO-BRIEF-EDITORIAL.md
clientes/agntia/departamentos/branding-redes/06-campanas/README.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/00-MANDATO.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/01-CANALES.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/02-SEMILLAS-30.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/03-AGENDA-14-DIAS.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/04-PIPELINES-Y-SOPS.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/05-CAPACIDADES-BRANDING.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/06-WORKFLOW-IMAGENES.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/07-CAJAS-DIARIAS.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/08-BOILERPLATE-POST.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/09-LEDGER.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D01/README.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D01/queue.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D02/README.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D02/queue.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D03/README.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D03/queue.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D04/README.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D04/queue.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D05/README.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D05/queue.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D06/README.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D06/queue.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D07/README.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D07/queue.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D08/README.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D08/queue.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D09/README.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D09/queue.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D10/README.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D10/queue.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D11/README.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D11/queue.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D12/README.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D12/queue.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D13/README.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D13/queue.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D14/README.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/diario/D14/queue.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/perfiles/bluesky.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/perfiles/facebook.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/perfiles/google-business-profile.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/perfiles/instagram.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/perfiles/linkedin.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/perfiles/mastodon.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/perfiles/pinterest.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/perfiles/substack-newsletter.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/perfiles/substack-notes.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/perfiles/threads.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/perfiles/tiktok.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/perfiles/whatsapp-status.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/perfiles/x.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/perfiles/youtube-shorts.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/piloto/README.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/piloto/facebook/S01/brief.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/piloto/facebook/S01/post.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/piloto/facebook/S15/brief.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/piloto/facebook/S15/post.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/piloto/facebook/S25/brief.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/piloto/facebook/S25/post.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/piloto/instagram/S01/brief.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/piloto/instagram/S01/post.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/piloto/instagram/S15/brief.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/piloto/instagram/S15/post.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/piloto/instagram/S25/brief.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/piloto/instagram/S25/post.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/piloto/linkedin/S01/brief.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/piloto/linkedin/S01/post.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/piloto/linkedin/S15/brief.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/piloto/linkedin/S15/post.md
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/piloto/linkedin/S25/brief.json
clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/piloto/linkedin/S25/post.md
clientes/agntia/departamentos/branding-redes/07-marca-y-criterio/BRANDBOOK-V0.1.md
clientes/agntia/departamentos/branding-redes/07-marca-y-criterio/CRITERIO-EDITORIAL-CARLA.md
clientes/agntia/departamentos/branding-redes/07-marca-y-criterio/README.md
clientes/agntia/departamentos/branding-redes/README.md
clientes/agntia/personas/carla/01-identidad.md
clientes/agntia/personas/carla/knowledge/BRAND-VOICE.md
clientes/agntia/personas/carla/knowledge/ONTOLOGY.md
clientes/agntia/personas/carla/knowledge/README.md
clientes/agntia/personas/carla/knowledge/SYSTEM-PROMPT-EDITORIAL.md
clientes/agntia/personas/carla/persona.json
clientes/agntia/personas/carla/stats.json
tools/image-pipeline/jobs/carla-launch-pilot.json
```

### dogfooding/empresa-minima-venta

```text
d353f384 feat(agntia): compile the minimal selling company for the founder
```

```text
clientes/agntia/agency.json
clientes/agntia/personas/laia/persona.json
clientes/agntia/personas/marcos/persona.json
clientes/agntia/sops.ts
scripts/bootstrap-agency.ts
scripts/lib/agency-bootstrap.ts
tests/agency-bootstrap.test.ts
```

### feat/continuacion-c05-voz-cognition-v2

```text
54f7fbfe test(c06): verify midnight deferral recovery and competing worker single enqueue
f628a54c refactor(c06): share injectable UTC clock across observation quota and durable cursor
7659d354 test(c06): quota pause defers until next UTC day with zero failed attempts
e8bc0dc0 fix(c06): defer daily quota exhaustion to next UTC day without dead-letter
449b7efb fix(c06): allow bounded consumer-specific deferrals without consuming projector dead-letter retries
337a80eb test(c06): account for slow status receipt consumed in same durable observer batch
7b0782a6 test(c06): verify actual slow queue SQL job and status receipt with dormant observer
b4a2cd5d test(c06): exhausted quota preserves unprocessed event and cursor for retry
4f9fc99a fix(c06): never silently acknowledge slow observations when daily quota is exhausted
dca1235c ci(c06): execute durable observation worker integration regressions
f184b0b7 test(c06): exercise durable observation worker receipt provenance, cursor, quota rollback and revocation
4adf1ff3 test(c06): verify concurrent quota ceiling and tenant-scoped business receipt revocation
2b23a3b8 fix(c06): reject revoked business receipts before reserving observer quota
bcadb2e0 ci(c06): verify SQL transaction rollback for observation quota and cursor
1229e2bf test(c06): exercise real SQL rollback of observer quota and cursor after failed enqueue
92dd1e32 ci(c06): validate dormant slow observation worker boundaries
6789a91b test(c06): add fail-closed tenant and quota validation for dormant observation worker
5f06827b db(c06): install additive per-tenant slow observation quota table
53b88115 feat(c06): implement dormant durable slow observer with receipt provenance and tenant quotas
eefa5287 fix(c06): permit clone initialization of private scoped agent dependencies under TS strict
896e3f56 test(c06): cover CopilotKit agent clone and cross-tenant owner preservation
49368e31 fix(c06): preserve tenant-scoped cognition and owner across CopilotKit per-request agent clone
d3fa4635 docs(c06): link real HTTP CI failure to targeted CopilotKit callback binding fix
205ee036 test(c06): reproduce CopilotKit extracted run callback without this binding
a2a21bd2 fix(c06): bind CognitionV2ChatAgent.run for CopilotKit callback invocation
03071f6a fix(c06): allow legitimate same-event provenance; exclude feedback by origin and record family
9ed1355e fix(c06): allow legitimate same-event provenance; exclude feedback by origin and record family
43f479a1 ci(c06): run slow event admission regression tests
4e2a1e35 test(c06): cover event admission and slow feedback-loop exclusions
b7df7e38 feat(c06): introduce fail-closed event admission policy for future slow observer, disabled by default
9fcb2f07 docs(c06): record P03a audit-driven hardening and remaining executable gates
b6f2fc7c test(c06): add regression coverage for forged evidence, malformed inputs and queue conflict
39214a0e fix(c06): validate slow observation identity, source bounds and exact resolved record before enqueue
4f426ca7 docs(c06): record bounded slow observation handoff and pending event-worker wiring
cbaae1d7 ci(c06): include durable slow observation security tests
bd89fadd test(c06): explicitly type observation test doubles under strict TypeScript
e32a43b2 test(c06): verify slow observation provenance, stable idempotency and evidence denial
14e56f41 fix(c06): reject contradicted evidence in automatic slow observation boundary
c9942edb feat(c06): add authorized evidence-to-durable-slow observation boundary
b59b2950 docs(c06): independent agent testing handoff for V2 chat, event-to-card pipeline and branch reconciliation
3399450d docs(c06): record actual tenant-scoped V2 chat cutover and legacy boundaries
a0579fc8 ci(c06): cover tenant-scoped V2 AG-UI routing adapter
70522ec0 test(c06): verify AG-UI V2 adapter delegates to tenant scoped runtime without V1
899e0cb8 feat(c06): route opted-in tenant CopilotKit chat through Cognition V2 agent
e82ec3c2 feat(c06): add AG-UI adapter for governed Cognition V2 chat without legacy fallback
edafe2ea docs(c06): register concrete provider stub patchset and activation constraints
77ab5a52 ci(c06): include external provider stub security regression suite
7b69545c test(c06): assert connector stubs fail closed and outbound grants are scope fenced
b26f5af8 feat(c06): add fail-closed JEV Anam ElevenLabs connector boundary and readiness contracts
f6216a9c docs(architecture): identify opt-in Cognition V2 and live legacy routes blocking backend cutover
ac03264c docs(architecture): audit live cognition V2 vs legacy and define backend branch convergence gates
2f420e43 docs(c05): document explicit-active security regression and HTTP coverage
27b63123 test(c05): deny roles with omitted or false active flag on voice discovery
2f56a3fd fix(c05): require explicit active true instead of schema default for voice authorization
0989df2a docs(c05): record branch-scoped GitHub Actions validation gate and evidence limits
75e1df12 ci(c05): run voice V2 typecheck, unit and authenticated HTTP tests on branch pushes
12cf53e8 docs(c05): record partial-open cleanup regression and explicit validation gates
2e37d2f5 test(c05): assert cleanup on partial media allocation failure and mid-open abort
dfbe4c8f fix(c05): clean up partially opened media on transport errors and aborts
e99e1231 docs(c05): record lifecycle adapter, tests and explicit non-production gate
40bd64ea test(c05): cover tenant fencing, revocation, epoch races and durable media teardown
bda6582f feat(c05): bridge durable voice coordinator and injectable media transport with epoch revalidation
9ce54bdb docs(c05): document mock media transport and outstanding integration gates
72d0b8ed test(c05): cover mock transport cancellation, epoch fencing and idempotent close
b49378a8 feat(c05): introduce abortable epoch-fenced mock media transport port
ed63985e docs(c05): report session inspection and cross-tenant HTTP test coverage
9aacead3 test(c05): cover authorized media discovery and cross-tenant session inspection over HTTP
cc30b462 feat(c05): enforce canonical active roles and add durable authorized voice session inspection
31af88c2 docs(c05): record authorized media discovery implementation and pending gates
e3795bc1 feat(c05): expose tenant-authorized voice media capability discovery
e195004d test(c05): cover provider readiness, denied roles and secret-free descriptors
da7c75c2 feat(c05): add fail-closed media capability descriptor for authorized roles
9c16880f docs(c05): audit legacy voice scaffold against Cognition V2 contracts
c8293e8b fix(voice): abort active inference and recover expired sessions
020f6a1d feat(voice): expose authenticated sessions on the common chat thread
ebf22065 feat(voice): commit consented turns to the shared thread
3a77831b feat(voice): load authorized chat history for shared inference
44d04c93 feat(chat): persist authorized attachments with V2 turns
4d411912 feat(chat): persist completed V2 text turns on the server
f396fed6 feat(cognition): apply the active chat role in the authenticated tenant
4bb86045 fix(chat): build inference context from persisted thread history
142805f8 fix(chat): authorize the thread before starting inference
cc788a93 fix(chat): bind thread history to the authenticated tenant
90aeeebd fix(chat): append concurrent turns without replacing thread history
```

```text
.github/workflows/c05-voice.yml
apps/server/src/agent.ts
apps/server/src/app.ts
apps/server/src/conversation-history.ts
apps/server/src/conversation-turn.ts
apps/server/src/engine/cognition/v2/chat-agent.ts
apps/server/src/engine/cognition/v2/external-connectors.ts
apps/server/src/engine/cognition/v2/runtime.ts
apps/server/src/engine/cognition/v2/slow-observation-candidates.ts
apps/server/src/engine/cognition/v2/slow-observation-worker.ts
apps/server/src/engine/cognition/v2/slow-observation.ts
apps/server/src/engine/cognition/v2/storage.ts
apps/server/src/engine/conversation.ts
apps/server/src/engine/service.ts
apps/server/src/engine/voice-v2/contracts.ts
apps/server/src/engine/voice-v2/coordinator.ts
apps/server/src/engine/voice-v2/fast-adapter.ts
apps/server/src/engine/voice-v2/media-capabilities.ts
apps/server/src/engine/voice-v2/media-lifecycle.ts
apps/server/src/engine/voice-v2/media-transport.ts
apps/server/src/threads-routes.ts
apps/server/src/voice-session-routes.ts
apps/web/src/api/chat.ts
apps/web/src/api/threads.ts
apps/web/src/demo/router.ts
apps/web/src/hooks/useChat.ts
docs/integracion-transversal-2026-11-21/HANDOFF-AUDITOR-INDEPENDIENTE-C06.md
docs/integracion-transversal-2026-11-21/evidence/C04-REPORT.md
docs/integracion-transversal-2026-11-21/evidence/C05-RECONCILIACION-INICIAL.md
docs/integracion-transversal-2026-11-21/evidence/C06-CONVERGENCIA-BACKEND-COGNITION-KERNEL.md
packages/domain/src/errors.ts
tests/cognition-v2-chat-agent.test.ts
tests/cognition-v2-external-connectors.test.ts
tests/cognition-v2-http.test.ts
tests/cognition-v2-runtime.test.ts
tests/cognition-v2-slow-observation-atomicity.test.ts
tests/cognition-v2-slow-observation-candidates.test.ts
tests/cognition-v2-slow-observation-worker-integration.test.ts
tests/cognition-v2-slow-observation-worker.test.ts
tests/cognition-v2-slow-observation.test.ts
tests/cognition-v2-voice.test.ts
tests/concurrency.test.ts
tests/tenant-http-e2e.test.ts
tests/voice-v2-media-capabilities.test.ts
tests/voice-v2-media-lifecycle.test.ts
tests/voice-v2-media-transport.test.ts
```

### plano/ag1-autoridad

```text
e009a359 Merge canonical certified direct-integration coordination into plano/ag1-autoridad
c07fb29b Merge branch 'plano/reparto-5-agentes' into plano/ag1-autoridad
f1743b7f docs(plano): ledger y rama de carril de AG1
```

```text

```

### plano/ag2-a02-encender-slow

```text
a819b89c feat(AG2 A02): route authorized journal observations through existing cognitive skill selector
65b9e778 test(AG2 A02): cover budget and align worker fixtures; deny revoked observations
7cd68ed7 feat(AG2 A02): drain completed chat receipts through existing Slow observation and worker
a30fffba test(AG2 A02): characterize durable completed-turn observation
```

```text
apps/server/src/engine/cognition/v2/context.ts
apps/server/src/engine/cognition/v2/longitudinal/selector.ts
apps/server/src/engine/cognition/v2/runtime.ts
apps/server/src/engine/cognition/v2/slow-observation.ts
apps/server/src/engine/cognition/v2/storage.ts
apps/server/src/engine/cognition/v2/workers.ts
docs/plano/informes/LEDGER-AG2.md
tests/cognition-v2-workers.test.ts
tests/core-06/slow-completed-turn.test.ts
```

### plano/ag2-a03-recibos-memoria

```text
9523dbba feat(AG2 A03): persist validated additive longitudinal candidates from selected skills
0a761ee5 feat(AG2 A03): reuse owner-scoped feedback in cognitive ranking and replay
4aa39864 feat(AG2 A03): consolidate selected cognitive cards and operation episodes
5437949e feat(AG2 A03): project runtime reports into durable private memories
a819b89c feat(AG2 A02): route authorized journal observations through existing cognitive skill selector
65b9e778 test(AG2 A02): cover budget and align worker fixtures; deny revoked observations
7cd68ed7 feat(AG2 A02): drain completed chat receipts through existing Slow observation and worker
a30fffba test(AG2 A02): characterize durable completed-turn observation
```

```text
apps/server/src/engine/cognition/v2/attention.ts
apps/server/src/engine/cognition/v2/context.ts
apps/server/src/engine/cognition/v2/longitudinal/proposal.ts
apps/server/src/engine/cognition/v2/longitudinal/selector.ts
apps/server/src/engine/cognition/v2/memory.ts
apps/server/src/engine/cognition/v2/receipt-memory.ts
apps/server/src/engine/cognition/v2/runtime.ts
apps/server/src/engine/cognition/v2/slow-observation.ts
apps/server/src/engine/cognition/v2/slow.ts
apps/server/src/engine/cognition/v2/storage.ts
apps/server/src/engine/cognition/v2/workers.ts
apps/server/src/engine/feedback/scoring.ts
docs/plano/informes/LEDGER-AG2.md
tests/cognition-v2-workers.test.ts
tests/core-06/slow-completed-turn.test.ts
tests/core-09/feedback-attention.test.ts
tests/core-09/longitudinal-candidate.test.ts
tests/core-09/receipt-memory.test.ts
```

### plano/b01-resto

```text
328bdf5e fix(core): AG1 MT-03 integrate fenced runtime repairs and itemized B01 triage
afb9340d fix(core): MT-03 fence failed run admission and clear cancellation state
```

```text
apps/server/src/engine/service.ts
apps/server/src/engine/worker.ts
docs/plano/informes/B01-MT01-historico.md
docs/plano/informes/B01.md
docs/plano/informes/LEDGER-AG1.md
docs/plano/informes/LEDGER-CODEX.md
docs/plano/informes/MT-03.md
tests/core-03/runtime-residual-unit.test.ts
```

### plano/reparto-5-agentes

```text
f9ae7322 coord(AG2): announce A03 accumulated candidate
9c8515ec coord(AG2): reserve cognition runtime for A02
```

```text
docs/plano/informes/BITACORA.md
```
