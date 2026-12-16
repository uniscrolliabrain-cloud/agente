# AG12 FINAL — DOGFOODING-02
Entrega de cuatro MT, no certificación. Repo uniscrolliabrain-cloud/agente; rama campaign/dogfooding-02/ag12; base lanzamiento 354fac449583ec5ad99bbc8eb48ac9c5bbbcd048; HEAD db1812dbc1a85b797a4e836691419d0fa990a324; PR https://github.com/uniscrolliabrain-cloud/agente/pull/116 (draft hacia campaign/dogfooding-02/cierre). 18 commits, 11 archivos, +290/-20 según PR. No merge ni deploy.
## Manifiesto de commits
|MT|SHA|Archivo|
|---|---|---|
|MT01|e80334708faa6338499323e82ce1f2c7e9ac9198|professional-inventory.ts|
|MT01|c0701f05cb12dc2b8263830a2f5c7939965f0cb6|agntes-professional-assignments.test.ts|
|MT01|5c83d59dfc71b5f5beb266019ac28fd4831416ce|agntes-capability-inventory.test.ts|
|MT01|c4ab4e284e73752057ea9aba3598907045ea6325|professional-projection.ts|
|MT01|ed4dc3b096fa663d9b865156a411a844975c30bc|ag12-professional-projection.test.ts|
|MT01|4d450908443c116ea1958635f73ce7fe5a41a938|ag12-business-summary.test.ts|
|MT01|d0ef4d897ce49d21d3637075ca2c1d98740b4ad0|business-receipts.ts|
|MT01|708b070db4af295313e68cedb75caf6fb176dd99|turn-evidence.ts|
|MT01|875deabae8d5d9b3f782c0a317a07153120dca2e|runtime.ts|
|MT02|9942313bb59647c5b251069c2aa56635f1bac14b|professional-projection.ts|
|MT02|829b0d94b7a8bf18e7c519ed110fd01f4b9a7c7f|ag12-professional-projection.test.ts|
|MT02|fe69b3eb36b38b857df0b4eaf4456eaab231731b|human-turns.ts|
|MT02|bb30ebfbce3fe63556fb1ed94fb507b17a1619e7|runtime.ts|
|MT03|8e162ad00635e41bd699f0ecb424f5ed15dbac0f|trans02-human-journal.test.ts|
|MT03|b34d5cd57ce593de47198d503881104118d9f02a|professional-projection.ts|
|MT03|7c63d754727888933868abe62c91a8afeec7687e|ag12-professional-projection.test.ts|
|MT04|008feb00f738d2f801b7314d8fdbab8450918b82|runtime.ts|
|MT04|db1812dbc1a85b797a4e836691419d0fa990a324|professional-projection.ts|
## Recepción
MT01 7cdb8d080c57d92f6185e544835e77744688f85d; MT02 5900907f5fb4b3197b418d6eaa5f809449efbe24; MT03 a5b1f915054e5c05d485d866425614b1f7eae958; MT04 dd0844efd91ee75a09bd7e5eedb698d7e1b5300e.
## Contrato de convergencia
AG11 monta professionalProjectionPorts mediante fuente durable autorizada, read(identity) con tenant/actor/policyRevision/positionId/role/inventory/assignments/installations, assertAuthorized, canDisclose explícito y authority.slowCatalog. Instalaciones: evidencia interna AG11, exact nativeId/version/digest; pin no se divulga. No grants por inventario. No montar allow-all. AG12 no genera paquete C8 ni tarball; artifactDigest/manifestDigest/version propia null. No IDs productivos nuevos. Fast comunica recibos del último turno histórico autorizado, no ejecuta.
## Verificación reproducible
En checkout privado del HEAD, pnpm install --frozen-lockfile; pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=60000 tests/ag12-professional-projection.test.ts tests/ag12-business-summary.test.ts tests/trans02-human-journal.test.ts tests/agntes-capability-inventory.test.ts tests/agntes-professional-assignments.test.ts; pnpm typecheck; pnpm test; pnpm build:server. Certificar PG17/RLS, revalidación y consumo central con AG11 antes de activar. Pruebas locales NOT_RUN. GitHub CI run 49609107053 y B01 isolated PostgreSQL RLS run 49609106934 in_progress al consultar; Vercel success no acredita backend. Cloudflare BLOCKED sin logs. PR mergeable=false en respuesta inicial, no asumir conflicto definitivo.
## Rollback
Antes de merge: mantener PR draft/cerrarlo si se rechaza; conservar rama para auditoría. Después de eventual merge por orquestador: revertir el merge o commits reconciliados mediante PR revisado, no reset de main. No cambios de DB schema ni grants en AG12; retirar montaje del puerto junto con rollback si AG11 lo añadió.
## Bloqueos / decisión
Fuente durable de puesto/rol/PDP, inventario de instalación nativo, separación de objetivos SOP/capability, coste de relecturas, pruebas negativas e integración productiva pendientes. AG11 MT02 disponible; MT03/04/FINAL no localizados al consultar. Estado source entregado; verified/installed/published/authorized/executed/certified no demostrados. NO GO para producción. El orquestador realiza convergencia, certificación y main.
## Adenda post-MT04 — CI real y reparación
CI 49609107053 del HEAD db1812dbc1a85b797a4e836691419d0fa990a324: typecheck general/web/worker PASS; pnpm test 1813 tests, 1780 pass, 1 fail, 27 skipped, 5 todo. Fallo único AG12 Fast consumes prior scoped business receipts (assert accepted_unconfirmed). B01 RLS 49609106934 PASS. Logs job 152773185802 inspeccionados. Causa identificada: fixture usaba data anidado pese Store.put persistir valor entero; corregido en c605d37eb11d1b6d6d0c7b9163fbc1cb52dd1000, tests/trans02-human-journal.test.ts, con assertion adicional de lectura directa. HEAD nuevo c605d37eb11d1b6d6d0c7b9163fbc1cb52dd1000, 19 commits. No se relajan assertions. Reejecución todavía sin resultado certificado; mantener draft y NO GO. Los pasos posteriores de CI (capacidades, arquitectura, audits, smoke) quedaron skipped en run anterior. El manifiesto de 18 commits anterior es histórico; este SHA adicional lo complementa. PR #116 permanece referencia de entrega.

## Certificación CI de c605d37e (evidencia posterior)
SHA c605d37eb11d1b6d6d0c7b9163fbc1cb52dd1000. CI 49612354224 SUCCESS, B01 PostgreSQL RLS 49612354222 SUCCESS. Job unit 152784843381: pnpm typecheck PASS; pnpm test 1813 tests, 1781 pass, 0 fail, 27 skipped, 5 todo; capacidades 99/100 pass, 1 skipped, 0 fail; arquitectura 33/33 pass; audits y vertical slice smoke PASS. Web y worker typecheck PASS. Integración network+Docker y release gate main-only SKIPPED. Regresión corregida AG12 Fast consumes prior scoped business receipts, never client-supplied origin: ok 1310. Regresiones AG12 business summary ok 99, projection ok 100, coverage ok 135. CI acredita código/pruebas del PR, no instalación productiva. 
## Coordinación de montaje AG11
Inspeccionado app.ts de campaign/dogfooding-02/ag11 blob 44263c5d4352658a632b70f3ecbdd07a329abcfd: construye cognitionV2, AuthorityGate, installedCapabilityEvidence y configura personaRegistry/reconcilePersonaActivation; no asigna professionalProjectionPorts. AG11 debe montar tras installCapabilityBatch y antes de registrar cognitionV2Routes, usando read(identity) con posición y rol derivados de fuente durable autorizada, inventario/assignments compilados sobre bundle vigente, installations de evidencia interna medida; assertAuthorized y canDisclose desde política vigente y authority.slowCatalog bajo runInTenantScope. No usar texto de cliente, allow-all o inventario como grant. Si no hay fuente durable, mantener puerto ausente. Aceptación: fixture de createApp con puerto real, evidencia coincidente, candidato visible; actor/tenant/rol ajenos, revocación y digest obsoleto negativos; Fast sin tools; ejecutar CI sobre SHA reconciliado. AG11 MT03/04/FINAL no localizados al consultar. Estado montaje pendiente, NO GO producción.
