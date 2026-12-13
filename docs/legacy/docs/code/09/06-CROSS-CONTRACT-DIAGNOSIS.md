# C09.06 — Cross-contract diagnosis
Main rechecked 8257d6699eaca2b2951cefc3ac360e49405b1a7a. Static self-review, not independent certification. Sources C09.01–05, C08 W01–11, packages/domain/src/runtime-outcome.ts and capability.ts re-read.
## Blocking contract decisions
X01 authority: capabilityContractSchema defaults risk low, idempotency idempotent, requiresApproval false, inputs/outputs unknown records. CODE adapters must explicitly declare risk/effects/permissions/idempotency and validate typed inputs/outputs; defaults not authorization. Kernel owns decision. Test omitted effect metadata and denied dispatch. Owner VIVA/kernel convergence.
X02 outcome: runtimeOutcomeSchema literal scope slow_cognition_job, verifier slow-job-receipt-v1, states completed/failed/cancelled. Cannot encode accepted/unknown external jobs by widening enum alone. Reuse converged governed receipt contract; separate cognitive fact projection from operational receipt. Test unknown never completed. Owner VIVA.
X03 identity: tenant/owner/actor/professional assignment distinct; bind authorized repo immutable ID and connection; no owner-only or default tenant fallback. AGNTES identity resolution prerequisite. Test same owner two tenants and revoked assignment.
X04 sandbox: parent agntia-code/<uuid> vs child sandbox/<uuid>, build-server vs build profiles, typed result vs truncated output. Explicit mapping reviewed by owner, no silent equivalence. W04/C02.
X05 durability: child local Map and parent TaskWorker leases do not prove physical termination. Canonical durable claims/receipts plus provider reconciliation, no duplicate queue. W02/W04/W05.
X06 artifact: canonical ViewEnvelope presentation not artifact custody or permission grant; Files metadata and receipt hash must bind bytes/revision, access recheck. W01/W10.
X07 events: EventBus short TTL and replay timestamp limit not durable scribe cursor; canonical persisted cursor/dedup and late correction. W08/W09.
X08 provider: exact SDK versions, alpha.2 vs alpha.3 cyber, Video legacy tenant boundary, IAMotion exact template versions, WebDesign identity unresolved. Admit independently; no floating package. C05/C09.02.
X09 inference: per-thread model selection separate from Slow/Fast policy; actual catalogue and cost unknown; no silent paid fallback. W03.
X10 deployment: CI success, artifact digest, health, production approval distinct; no automatic promotion without policy review. W06/W07.
X11 knowledge: IADev committed blob/source provenance vs working tree; LLM authored documents not structured evidence; TRAINING boundary. W08/W09.
X12 concurrency: physical repo/ref/path reservations across campaigns, lockfile/migration/generated conflicts, no branch overwrite; preserve TRANS/FRACTAL/VIVA/AGNTES ownership. W05.
## Decision and disposition
All X items require explicit resolution or disabled affected lane before admission; no new parallel kernel, runtime, RAG, registry, queue, event bus or view envelope. Reuse parent canonical primitives after converged source inspection. Static diagnosis does not demonstrate exploit or test failure. Exact hunks blocked by convergence and child certification. Next C09.07 dependency simulation; independent review pending.
