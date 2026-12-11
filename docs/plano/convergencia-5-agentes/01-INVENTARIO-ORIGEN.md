# Inventario de origen y disposición

Base main: `d5cb375cac2804f620bc09340081599b6a0c8298`. Inventario fijado el 2026-12-11. Importación de archivos, no certificación.

| Rama de origen | SHA exacto | Disposición |
|---|---|---|
| `plano/ag1-autoridad` | `17dff8bcdfdc66b18b82484bebed03e30bcd2a63` | Importada por contenido (ver manifiesto) |
| `plano/ag1-cierre-01` | `2d5394997f9a63ba0fdc24d2b89ca06e856b7d91` | Importada por contenido (ver manifiesto) |
| `plano/ag1-cierre-02` | `037219c24fce0f239d87116419152855e2876c14` | Importada por contenido (ver manifiesto) |
| `plano/coordinacion-ag1-ag2-ag2` | `d556accf573e004e5aad18f734401ef93ca618bb` | Importada por contenido (ver manifiesto) |
| `plano/ag2-a03-recibos-memoria` | `e0febc65c1adb69d9af97f53bd058c298aee0fe4` | Importada por contenido (ver manifiesto) |
| `plano/ag3-mt07-consolidacion` | `74f77f837a18f8a4509f8c550caf015551220c32` | Importada por contenido (ver manifiesto) |
| `plano/ag4-empresa` | `afa1be2d431b08142f14e749d403e84495610f95` | Importada por contenido (ver manifiesto) |
| `plano/ag5-a15-voz-recuperacion` | `3687049b2e668c981dc34ebe4802006cac8efcc7` | Importada por contenido (ver manifiesto) |
| `plano/ag1-mt03-action-idempotency` | `7ac485887820ae37d62ff4f71e964efe3c22a9e3` | Ancestro o consolidada; historia conservada |
| `plano/b01-resto` | `328bdf5e82f619a675a2c1df9307f0d2eaac469d` | Ancestro o consolidada; historia conservada |
| `plano/ag2-a02-encender-slow` | `a819b89c50f3089b1c59626e917d11c7efab798d` | Ancestro o consolidada; historia conservada |
| `plano/ag2-cognicion` | `2c82affc9a9c5daa8b6f76c65a81b4a8a6b0005f` | Ancestro o consolidada; historia conservada |
| `plano/ag3-capacidades` | `d9ec269ee16d372f67b4ff1ec1a97b9c62aafc0a` | Ancestro o consolidada; historia conservada |
| `plano/ag3-mt01-recuperacion` | `5f102e4b0be309fa900f39f9618378c37881940a` | Ancestro o consolidada; historia conservada |
| `plano/ag3-mt02-cobertura` | `e8dd618c73fe1872034d7d0228b1bcae1e73ef8b` | Ancestro o consolidada; historia conservada |
| `plano/ag3-mt03-paquetes` | `281e0a0c551b8d385261a4093e306f07293fd511` | Ancestro o consolidada; historia conservada |
| `plano/ag3-mt04-verticales` | `e2d387d88342e5aab5e015b5099c4445ee480b93` | Ancestro o consolidada; historia conservada |
| `plano/ag3-mt05-vm-skills` | `ebf24525034f3bca9b037afef8b2b836fd55fd8b` | Ancestro o consolidada; historia conservada |
| `plano/ag3-mt06-conectores` | `9f0874e7fbce02c2b0c4b457e94bdac5d7b05ef5` | Ancestro o consolidada; historia conservada |
| `plano/ag5-superficies` | `a5548e7a15dacadf257fc5f423e0a298cc5bace4` | Ancestro o consolidada; historia conservada |

## Resoluciones explícitas

- AG2: las ocho divergencias de coordinación coinciden con el ancestro común 9523dbba; prevalece el candidato acumulativo posterior y se incorporan los documentos exclusivos de coordinación.
- AG3: los seis MT originales no son ancestros de MT07, pero todos sus blobs de código y pruebas coinciden exactamente con MT07; el único reemplazo es LEDGER-AG3 por el ledger final.
- AG1: cierre 01 conserva B01 y A06 PS01; LEDGER-CODEX queda como estaba en main (el bloque histórico alternativo sigue accesible por el padre B01). Cierre 02 es independiente y se incorpora.
- Bitácora viva permanece en plano/reparto-5-agentes, no se sobreescribe.
- No se importan ramas históricas externas a las cinco entregas automáticamente. Se consultan por los responsables para arqueología y recuperación selectiva.
- Nuevos commits posteriores a este corte deben registrarse y reconciliarse antes de congelar el candidato.

## Manifiesto de blobs incorporados

| Ruta | Rama | Blob Git |
|---|---|---|
| `apps/server/src/actions.ts` | `plano/ag1-cierre-01` | `3f53d470f36467c9e1ea53b988ec904c4992c096` |
| `apps/server/src/admin-routes.ts` | `plano/ag4-empresa` | `be922af21188b02db93f7a1593af33a97f3d7060` |
| `apps/server/src/cognition-v2-routes.ts` | `plano/ag2-a03-recibos-memoria` | `5c3f8ac7b771b776873ec05bab108ca337c76782` |
| `apps/server/src/db-tenant.ts` | `plano/ag4-empresa` | `bab132dd9dac2b104fffe8dad88f148cdef2c5e9` |
| `apps/server/src/engine/agents/personas/activity.ts` | `plano/ag4-empresa` | `b1beeb62b49e23f55b1e286c530b9e023a70bc8c` |
| `apps/server/src/engine/agents/personas/agenda.ts` | `plano/ag4-empresa` | `ce36e8cb4ed2c0b6bcd3a43cd647fb8951c7875b` |
| `apps/server/src/engine/agents/personas/resolver.ts` | `plano/ag4-empresa` | `c96a9f02bdee3d8bee50c1486f10152bead368a5` |
| `apps/server/src/engine/agents/personas/routes.ts` | `plano/ag4-empresa` | `7f0c97b70b2733aed5d387de950146c5d40ea9ae` |
| `apps/server/src/engine/build-applier.ts` | `plano/ag4-empresa` | `d4132fc280b35392dcbd6abed05fc65cd257a421` |
| `apps/server/src/engine/business/company-schema-store.ts` | `plano/ag4-empresa` | `36f45c5feddf3e4ad65582f42a412c89f4356aa1` |
| `apps/server/src/engine/business/graph.ts` | `plano/ag4-empresa` | `060b2f6857017874d89a07af78b3b16203d83a16` |
| `apps/server/src/engine/capabilities/cyber-package.ts` | `plano/ag3-mt07-consolidacion` | `2c5a8f5525d89648ca299119566841c97476b405` |
| `apps/server/src/engine/capabilities/google-read-package.ts` | `plano/ag3-mt07-consolidacion` | `2afb1696176bbdeb2f70c928be742399b609e404` |
| `apps/server/src/engine/capabilities/package-loader.ts` | `plano/ag3-mt07-consolidacion` | `a3ea54dd2f72b9e2dde7f963e91a819f46f7f777` |
| `apps/server/src/engine/capabilities/registry.ts` | `plano/ag3-mt07-consolidacion` | `ba76c663d9187bd42b6adc80e2c3ee83a0761319` |
| `apps/server/src/engine/capabilities/vm-skill-package.ts` | `plano/ag3-mt07-consolidacion` | `481dbd758500039b3b93f43e5e08fd21bf72f425` |
| `apps/server/src/engine/cognition/v2/attention.ts` | `plano/ag2-a03-recibos-memoria` | `d6d0459ce3ce425c9ecb4d6ace96c443694443a3` |
| `apps/server/src/engine/cognition/v2/context.ts` | `plano/ag2-a03-recibos-memoria` | `9eeca110880d3b715093f23e58d83866085025fb` |
| `apps/server/src/engine/cognition/v2/experience.ts` | `plano/ag2-a03-recibos-memoria` | `a81417f027923ae65618a1120a32e539a4a150de` |
| `apps/server/src/engine/cognition/v2/graph.ts` | `plano/ag2-a03-recibos-memoria` | `6e8645e7daee34fb458478488d2810e4df0f39b4` |
| `apps/server/src/engine/cognition/v2/longitudinal/proposal.ts` | `plano/ag2-a03-recibos-memoria` | `9e463e541ff51a434767b8bc3a36b27b168bb0c8` |
| `apps/server/src/engine/cognition/v2/longitudinal/selector.ts` | `plano/ag2-a03-recibos-memoria` | `157372426277b066a57d271df2cb7ad45e161b13` |
| `apps/server/src/engine/cognition/v2/memory.ts` | `plano/ag2-a03-recibos-memoria` | `28c41d9149ee9cf05d5ad6a337f6f8447c8f5aa0` |
| `apps/server/src/engine/cognition/v2/meta-receipt.ts` | `plano/ag2-a03-recibos-memoria` | `ec2eb0621498575c9e7c3b6758d03caebbcd069b` |
| `apps/server/src/engine/cognition/v2/professional-prompt.ts` | `plano/ag2-a03-recibos-memoria` | `12781867887bcfaf4ce2858e4ccbb4a9ebd1001d` |
| `apps/server/src/engine/cognition/v2/projector.ts` | `plano/ag2-a03-recibos-memoria` | `58e57ab6a63bfdfb4fe827e434685e1e1c03ba2b` |
| `apps/server/src/engine/cognition/v2/prompts.ts` | `plano/ag2-a03-recibos-memoria` | `bc3293b0a9a47ed78f29eca7addad0ecc051f7a0` |
| `apps/server/src/engine/cognition/v2/rag.ts` | `plano/ag2-a03-recibos-memoria` | `de293c8447c5d314789a26931e0bf049500ec2ee` |
| `apps/server/src/engine/cognition/v2/receipt-memory.ts` | `plano/ag2-a03-recibos-memoria` | `72c92652e15f812fe7cbbd0447d74ea8e0c0c8c3` |
| `apps/server/src/engine/cognition/v2/runtime.ts` | `plano/ag2-a03-recibos-memoria` | `2df477a34d76501d6b7873b4334f94214a344a33` |
| `apps/server/src/engine/cognition/v2/slow-observation.ts` | `plano/ag2-a03-recibos-memoria` | `9551fce258df01b139891440926c901700034402` |
| `apps/server/src/engine/cognition/v2/slow.ts` | `plano/ag2-a03-recibos-memoria` | `722e2aef9fc4ac718487d5d532026efd22e3e2f8` |
| `apps/server/src/engine/cognition/v2/storage.ts` | `plano/ag2-a03-recibos-memoria` | `2f586a4018c90e6b11423bd47e1ddbd1381c411a` |
| `apps/server/src/engine/cognition/v2/workers.ts` | `plano/ag2-a03-recibos-memoria` | `43424c4847ab86c1e0935dc2193656fe2df7bf1c` |
| `apps/server/src/engine/feedback/scoring.ts` | `plano/ag2-a03-recibos-memoria` | `7309609f4972820257f066f2a1f46b645e7949a8` |
| `apps/server/src/engine/form-builder.ts` | `plano/ag4-empresa` | `ff62f94d51a52ad18d213546b61bacf19ca8469b` |
| `apps/server/src/engine/learning/observer.ts` | `plano/ag1-cierre-02` | `adacb27f7841dbf44ae6b54213519046d1584c36` |
| `apps/server/src/engine/observer/diagnostic-session.ts` | `plano/ag5-a15-voz-recuperacion` | `42f30ee00c518eedfa16b8b81a9dd16ff3b24cc2` |
| `apps/server/src/engine/rag.ts` | `plano/ag2-a03-recibos-memoria` | `9ae9f97a6c9eb799ac9546e89f1a44a95b21e3a5` |
| `apps/server/src/engine/service.ts` | `plano/ag1-cierre-01` | `5357c82724f47513da15427fbc7c07b8861c75b2` |
| `apps/server/src/engine/voice-v2/fast-adapter.ts` | `plano/ag5-a15-voz-recuperacion` | `a5e407654a390f2c5a6bcd6b2b5c5ed107e9f1d7` |
| `apps/server/src/engine/voice-v2/media-lifecycle.ts` | `plano/ag5-a15-voz-recuperacion` | `8f94c8b7f100a3674b51c975988e5ca8df5834b3` |
| `apps/server/src/engine/voice-v2/media-transport.ts` | `plano/ag5-a15-voz-recuperacion` | `f9af3d36d082385e0da854486d505588eb803f60` |
| `apps/server/src/engine/worker.ts` | `plano/ag1-cierre-01` | `aa17e726a4b2f0b9d4480bc134b38232c485296f` |
| `apps/server/src/engine/workspace/generator.ts` | `plano/ag4-empresa` | `006bc84eab41666009185fa05e45e1522419b6df` |
| `apps/server/src/rag-routes.ts` | `plano/ag2-a03-recibos-memoria` | `e35818f422e76f8f2c240e124600522d23344b15` |
| `apps/web/src/App.tsx` | `plano/ag5-a15-voz-recuperacion` | `250c8274d0bf59e361f623459301d91a87e74f2d` |
| `apps/web/src/api/chat-stream.ts` | `plano/ag5-a15-voz-recuperacion` | `3d29c9eebcde1a43047a6df3ad4165b6d902ecd9` |
| `apps/web/src/components/ContextualPanel.tsx` | `plano/ag5-a15-voz-recuperacion` | `b648fc4486978169b67356dded8d8770104e7f1e` |
| `apps/web/src/config/visual-composition.tsx` | `plano/ag5-a15-voz-recuperacion` | `bd9701e4a233cca3756f7207ed951886d06682d7` |
| `apps/web/src/lib/view-presentation.ts` | `plano/ag5-a15-voz-recuperacion` | `05c46c1ff35090985b58c3eab35915db32cfe968` |
| `apps/web/src/workspaces/code-v1/CodeApp.tsx` | `plano/ag5-a15-voz-recuperacion` | `f396e0f8cb30d803c18d7f9ca7af95b2ac50a311` |
| `apps/web/src/workspaces/code-v1/components/CodeChatShell.tsx` | `plano/ag5-a15-voz-recuperacion` | `89852b539e5759c040d37e0609d7b8629649c01f` |
| `apps/web/src/workspaces/code-v1/hooks/useCodeLive.ts` | `plano/ag5-a15-voz-recuperacion` | `d20592b166b03ab800e2a01fe5a0eef553f51bb2` |
| `docs/plano/DEFINICION-EMPRESA.md` | `plano/ag4-empresa` | `cb3571512c2cb94132bf42b9b913afb046905c33` |
| `docs/plano/agentes/ACTIVACION-AG4-7-MACROTURNOS.md` | `plano/coordinacion-ag1-ag2-ag2` | `31724d5e365bcbb8cfdead4405110d19ef18bbf9` |
| `docs/plano/agentes/ACTIVACION-AG5-7-MACROTURNOS.md` | `plano/coordinacion-ag1-ag2-ag2` | `e8d8a805c68f0da9bf99351765d367903182c0b4` |
| `docs/plano/informes/AG1-CIERRE-01.md` | `plano/ag1-cierre-01` | `a6c54942974ae513c1911e2e1ee00fa581a38781` |
| `docs/plano/informes/AG1-CIERRE-02.md` | `plano/ag1-cierre-02` | `d33d601a333905e790dff68f5cf7b2080b4700d0` |
| `docs/plano/informes/AG1-MT03-PS01-IDEMPOTENCIA.md` | `plano/ag1-cierre-01` | `a4adaecd88a1431eddc1fac3951547499687e97c` |
| `docs/plano/informes/AG3-MT01-MATRIZ.md` | `plano/ag3-mt07-consolidacion` | `facf98ca6770b453ef2f22569f7aa20d73c04294` |
| `docs/plano/informes/AG4-MT07-HANDOFF.md` | `plano/ag4-empresa` | `f67c4b654a539fa6c08fe113f031db1a111a0806` |
| `docs/plano/informes/AG5-MT04-AUDITORIA-CABLEADO-DIFERIDO.md` | `plano/ag5-a15-voz-recuperacion` | `98af0d57ddbd4fd47b7b2868546b90f289d6beb8` |
| `docs/plano/informes/AG5-MT05-ESCRITURAS-DIFERIDAS.md` | `plano/ag5-a15-voz-recuperacion` | `42caf6f5721f1e2069bf7c638731e07025edf0dd` |
| `docs/plano/informes/B01-MT01-historico.md` | `plano/ag1-cierre-01` | `e28297d446f037302b4815440cbce0a51404813d` |
| `docs/plano/informes/B01.md` | `plano/ag1-cierre-01` | `b2b1e1c8cd60b67a74b631f1d4863514a486de05` |
| `docs/plano/informes/COORDINACION-AG2-20261211.md` | `plano/coordinacion-ag1-ag2-ag2` | `1d6a6d81d8f6fea07dd4d311b43355c82fd5ced5` |
| `docs/plano/informes/HANDOFF-AG2-CONVERGENCIA.md` | `plano/ag2-a03-recibos-memoria` | `c111ac54693cfbf0198742a70c2cc5d3f807ba02` |
| `docs/plano/informes/LEDGER-AG1.md` | `plano/ag1-cierre-01` | `b5de7b2fbfff9350de9b93db43f6258072a67dbf` |
| `docs/plano/informes/LEDGER-AG2.md` | `plano/ag2-a03-recibos-memoria` | `da547f91b204d944e65583d8267528dc6071d329` |
| `docs/plano/informes/LEDGER-AG3.md` | `plano/ag3-mt07-consolidacion` | `0b5bb16b0f8e7f4fa089cdd0ab42c85ef06ac379` |
| `docs/plano/informes/LEDGER-AG4.md` | `plano/ag4-empresa` | `e769dfe51b238d3671df1decce921b8356e4cdee` |
| `docs/plano/informes/LEDGER-AG5.md` | `plano/ag5-a15-voz-recuperacion` | `e3673d498c3579012ebc91acfdaf0feb86342435` |
| `docs/plano/informes/MT-03.md` | `plano/ag1-cierre-01` | `e92a0bc041d30bff766ae7ec3415ba3857adebcb` |
| `docs/plano/informes/PLAN-EJECUCION-AG2-7-MACROTURNOS.md` | `plano/coordinacion-ag1-ag2-ag2` | `e361ce2725a8b35114c9db362b4d9c432fff2d3c` |
| `docs/plano/informes/PROPUESTA-INDEPENDIENTE-MACROTURNOS-AG2-AG1.md` | `plano/coordinacion-ag1-ag2-ag2` | `cae769a88c99cf7dcb49df921932a4c38d78f73e` |
| `docs/plano/informes/arqueologia/AG1-AG2-MACROTURNOS-HASTA-CIERRE.md` | `plano/ag1-autoridad` | `baf4c1f852ff31326d6b9e7016f26db838b6e4e5` |
| `docs/plano/informes/arqueologia/AG1-ANEXO-A-RAMAS.md` | `plano/ag1-autoridad` | `605319541fef7c85c815248a0c3f56eaff709fc7` |
| `docs/plano/informes/arqueologia/AG1-INFORME-RECONCILIACION.md` | `plano/ag1-autoridad` | `9a34024b2302c0b8d16e66e5ed43513d4651189f` |
| `packages/domain/src/company-definition.ts` | `plano/ag4-empresa` | `260183aaea3844e2948882a3f6eb024b68078383` |
| `packages/domain/src/company-schedule.ts` | `plano/ag4-empresa` | `46e843198d56b9a53a0c44046bf0a7f2f4641bf4` |
| `scripts/lib/agency-bootstrap.ts` | `plano/ag4-empresa` | `24b1cf7eaea1773af90315135da6b1e79bf64867` |
| `scripts/lib/viva-domain-plan.ts` | `plano/ag4-empresa` | `f389ca4907c271eb52881e2d7cb1383a18169460` |
| `scripts/lib/viva-owner-preflight.ts` | `plano/ag4-empresa` | `b58b806bad3bf025949d96f05f91d2670669c8db` |
| `tests/actions/proposal-idempotency.test.ts` | `plano/ag1-cierre-01` | `1f3a50d772e726606f64bce957ddfa6b18bc2c17` |
| `tests/agency-bootstrap.test.ts` | `plano/ag4-empresa` | `0fafa2c734f59028652125f543c4ebc07149f202` |
| `tests/capacidades/cyber-package.test.ts` | `plano/ag3-mt07-consolidacion` | `142dd9e7e7a82bfdec4ee637f20428d09758328b` |
| `tests/capacidades/google-read-package.test.ts` | `plano/ag3-mt07-consolidacion` | `e0a82ae1735500e0fa2cfb637fecfb359fc6de0b` |
| `tests/capacidades/package-loader.test.ts` | `plano/ag3-mt07-consolidacion` | `b1df7a73f5c20a56ee293299b4251bc09ce53291` |
| `tests/capacidades/registry-integrity.test.ts` | `plano/ag3-mt07-consolidacion` | `55171601b2264d35fc4e90f604cb49bd5ac3cb62` |
| `tests/capacidades/sops-agntia-iadev.test.ts` | `plano/ag3-mt07-consolidacion` | `ce1601ad9e4559430a5aab55de7d4e8c73fd3261` |
| `tests/capacidades/sops-agntia-sevende.test.ts` | `plano/ag3-mt07-consolidacion` | `aa53eeb304046e46a761896c59236bf53969d2e7` |
| `tests/capacidades/sops-agntia.test.ts` | `plano/ag3-mt07-consolidacion` | `4cbc233f4c66530cc833f5aa664b110794150487` |
| `tests/cognition-v2-voice.test.ts` | `plano/ag5-a15-voz-recuperacion` | `b9d1fedcafb59c0ace9473590c6728c364bf9624` |
| `tests/cognition-v2-workers.test.ts` | `plano/ag2-a03-recibos-memoria` | `4a0f4791c37e77c2f907ec9c17649416b97171e6` |
| `tests/contracts-wiring.test.ts` | `plano/ag1-cierre-02` | `23f5c2b09d524e7c872c4896946c4c825b9dc0d5` |
| `tests/contratos/build-applier-gate.test.ts` | `plano/ag4-empresa` | `5c3d729153c4e0334571aa8fb271a7d2da5a13ca` |
| `tests/contratos/company-agenda.test.ts` | `plano/ag4-empresa` | `f2d8306c16ce9dd8c514f64f28d0fc99ea1097ec` |
| `tests/contratos/company-definition.test.ts` | `plano/ag4-empresa` | `b168e8697fb2b3d5dd8ee103dd4e9451c1cb3a65` |
| `tests/contratos/company-preview.test.ts` | `plano/ag4-empresa` | `3350ca286baa444d05f0c4cbb31b6e7085ecef46` |
| `tests/contratos/company-schema-scope.test.ts` | `plano/ag4-empresa` | `7ea1034f89fef5ed11f3673e60c7e11e79b4ec23` |
| `tests/core-03/runtime-residual-unit.test.ts` | `plano/ag1-cierre-01` | `35f0312abca6f0952a02e2a58147e859fe692e74` |
| `tests/core-06/slow-completed-turn.test.ts` | `plano/ag2-a03-recibos-memoria` | `3b0a2d31031297c0916e183ccc42e94e633a81fe` |
| `tests/core-07/chat-sse.test.ts` | `plano/ag5-a15-voz-recuperacion` | `b7e0a0ca3d6f26261c0876976d90ca11a9a2a986` |
| `tests/core-09/attention-longitudinal.test.ts` | `plano/ag2-a03-recibos-memoria` | `d7ff8058240aeb15fb31cecb786a730d6c9cc29c` |
| `tests/core-09/failure-lesson.test.ts` | `plano/ag2-a03-recibos-memoria` | `4a59dafbee1d468f5725cb6b54c680d0f2eace2e` |
| `tests/core-09/feedback-attention.test.ts` | `plano/ag2-a03-recibos-memoria` | `c74830fc8cefbafce31a45168b7a5e476a37ed22` |
| `tests/core-09/longitudinal-candidate.test.ts` | `plano/ag2-a03-recibos-memoria` | `5ae1e9af79d2d59658f7f852e56ada6990efb1bb` |
| `tests/core-09/meta-receipt.test.ts` | `plano/ag2-a03-recibos-memoria` | `0dc7727263ea558d7fa8ac00a2071c43731d5e0d` |
| `tests/core-09/professional-query.test.ts` | `plano/ag2-a03-recibos-memoria` | `ce589d8417da2e68bec42ff09a6a5d4a23a5f990` |
| `tests/core-09/receipt-memory.test.ts` | `plano/ag2-a03-recibos-memoria` | `6e04775f83ed4260459c11141ab5b0a0d8e30b53` |
| `tests/core-09/reported-pattern.test.ts` | `plano/ag2-a03-recibos-memoria` | `de25dca2bef908a5e4f392903f162ed3e838ac15` |
| `tests/core-09/representation-port.test.ts` | `plano/ag2-a03-recibos-memoria` | `ed8f6825ff467b166a0cbd4754ce8c395fecef8c` |
| `tests/core-10/learning-replay.test.ts` | `plano/ag1-cierre-02` | `4520d9617c5931f95568c004c57d355a8ab1dcf6` |
| `tests/core-11/prompt-authority.test.ts` | `plano/ag2-a03-recibos-memoria` | `9289e38933d9cc8ff91a6ef699e5d583e1a5e168` |
| `tests/core-11/rag-boundaries.test.ts` | `plano/ag2-a03-recibos-memoria` | `dda02ec76116648ccf56e394df6502329e14d3ee` |
| `tests/core-11/rag-routes.test.ts` | `plano/ag2-a03-recibos-memoria` | `197ff7be1ff7905ae0ecd531c5e1d40611ae5964` |
| `tests/core-12/bootstrap-preservation.test.ts` | `plano/ag4-empresa` | `75549f5e58e0a1446add389a2b956ad3f2cebd5e` |
| `tests/core-12/owner-preflight.test.ts` | `plano/ag4-empresa` | `2045487d47e149dd8efa6c27e7528962f7098e15` |
| `tests/core-13/persona-scope.test.ts` | `plano/ag4-empresa` | `1fd486a8276c0da534f6acae33bf539f25451bce` |
| `tests/viva-graph-provenance.test.ts` | `plano/ag2-a03-recibos-memoria` | `a0f84ab9d9d795424080793dcddec9cf22e87d12` |
| `tests/viva04-diagnostic-session.test.ts` | `plano/ag5-a15-voz-recuperacion` | `954f23a09b738b96c814150ea0a2632c61aba1cb` |
| `tests/voice-v2-media-lifecycle.test.ts` | `plano/ag5-a15-voz-recuperacion` | `303b5eb085f71a5a227a2a12c9051480aab1d06e` |
