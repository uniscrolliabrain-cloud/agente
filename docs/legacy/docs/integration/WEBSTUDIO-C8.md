# WebStudio C8 — verification handoff
Source package: b01fc4326369b3f898dbcd9afdbecd4206171017. Parent campaign only; no main merge.
Deployment default off; enable only in tenant/published scope. Trusted WEBSTUDIO_C8_MANIFEST_SHA256 must pin the **bound** manifest from bindWebstudioCompanySource, not the standalone package manifest. WEBSTUDIO_C8_ARTIFACT_SHA256 frames both executable files as documented in vendor provenance. No grant follows installation.
The audit takes artifactRef, expectedSha256, version; the existing tenant-scoped Business Graph must contain the actor's approved web_artifact. The synthetic fixture does not establish a production compiled-company schema or resource-specific authorization policy. Read report persists in operation checkpoint and evidence, not an external effect receipt. A durable knowledge projection outside the task is not yet demonstrated.
Focal workflow checks typecheck, package/vertical tests, compiled smoke. Status NOT_VERIFIED until actual results. Rollback: remove capability from bundles and disable flag. No deployment.

## First CI evidence
Child package workflow 49113649736: PASS at 1c9b195903aff6403ec7dceb94973c55c4a776c6. Parent workflow 49113613975: FAIL at typecheck; two WebStudio import paths corrected here. Four additional diagnostics in shared policies.ts, rag.ts and files.ts remain for convergence owners. Focal tests now run even when typecheck fails, without converting the workflow failure to success. Compiled smoke still requires a successful preceding gate. No production activation.

Second CI 49113895709: no WebStudio TypeScript diagnostics; four shared diagnostics persist. Focal tests 2/5 pass, two failures are reversed expected lexical ordering, third is missing tenant B bundle fixture (HTTP 422). Corrected expected ordering and provisioned an empty B bundle without granting capabilities; rerun required.

## Rectified mandate — integration
Parent focal CI 49114496867 at 939c91a: 5/5 PASS including real HTTP/kernel/worker/PGlite vertical; global typecheck still blocked by four shared diagnostics (policies.ts:6, rag.ts:523, files.ts:297/300). Child CI 49113649736 PASS. Current convergence 253b17a, campaign ahead 7 / behind 4. Submit PR to convergence, preserve concurrent core fixes; do not merge until gates pass. Remaining: clean compiled boot with actual deployment pins, production company source policy and durable projection beyond task, native event/receipt correlation validation. No DONE claim.

## Synchronized convergence verification
Merge 5932e30f8de201978352b6201d111615ec9676d0 incorporates convergence 253b17a. Focal CI https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49115607749 PASS: frozen dependency install, global TypeScript, 5/5 focal tests, compiled server smoke (default-disabled package). Full CI 49115611302 in progress at observation. PR #74 mergeable, not merged. Activated compiled boot with independently pinned package and durable knowledge projection outside task remain unverified. No DONE claim.

Full CI 49115865112 and focal 49115857932 PASS at b74fd34. Added activated compiled smoke with source-derived pins and byte-exact release copy after TypeScript emission; new gate pending. No new child functionality.

## Common installation alignment
Rebuilt campaign tree on main dab289812ddca031cc2212edb600a98bf69cc300 without force push. Tarball vendor/agntia-webstudio-capabilities-0.2.0.tgz, integrity sha512-92U7OsZPpcOmhGYv5OiZHagQ8oo8wcnnoJWf1O+WQsZTZiDuKDNzAmsutZY6RYt6W/cTb2wmoITlnFdXG6S4cg==, SHA256 6d4069a82c2b33f3cefd0cfc9c985e40ebb08f109251623cfa81c712abb26d7f. Removed custom bootstrap and direct vendor file copying. Common installer interface only exposes registry and executor map; the source-bound audit requires the authorized tenant-scoped business entity read port. No common installer registration until the port is provided or an explicitly authorized compatible design is selected. Previous green evidence applies to old bootstrap only; new CI required.

## Common installation profile
Register only webstudio.artifact.inspect through the AG1 map, with real release SHA256 and byte verification. The company-source-bound webstudio.audit.html remains tested but not registered because the common install target has no scoped source port. This is intentionally a limited production profile, not an authorization bypass. Pin generation: pnpm exec tsx scripts/webstudio-pin.ts. New CI must verify real common bootstrap and durable native task evidence. Updated base 0d8b4cce145fcb3bc850d22499c58f82183032c3; no changes to app.ts, service.ts, index.ts or kernel.
