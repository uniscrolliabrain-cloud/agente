# AG9 Redes — MT01 handoff

Baseline parent `9043ebf878687fda575d88f1c29f8d90f41c8124` (biopsia-33-convergencia). Historical installation remains intact; current installation is NOT_VERIFIED. No real provider or publication enabled.

## Compatibility inventory (not runtime registration)

- `social.account.health`: existing child HTTP read route, candidate for governed registration; requires tenant-specific live authorization and account registry.
- `social.publication.prepare`: proposed MT02 capability, not implemented or registered. Must consume approved compiled-company references, validate media, rights, channel, schedule and destination, return deterministic manifest without external writes.
- `social.publication.status`, `social.calendar.read`, `social.report.read`, proposal/explain capabilities: child catalog only; no verified parent executor.
- `social.publication.execute`, `social.remote.delete`, credential connection, approval grant, budget change and provider admin: excluded from campaign runtime grants.

Parent `stageCapabilityPackages` requires static trusted pins and matching manifest digest; registration is not permission. Compose with governed runner and tenant-scoped published bundle; do not inject a global grant or bypass PDP. Use existing runtime receipt and idempotency contracts. Existing fake publication/reconciliation verticals remain isolated.

Evidence: child commits 69aede36bf00c56a3bec09f1dcdb57b03be63119 and 1a13e41fd698b48d54b9bddd57f4cc971bd489c5. Source review only: no fresh build, typecheck, preflight or runtime test executed. BIO-22 document not located; convergence README guessed path returned 404. Parent compare and critical source files reviewed, not exhaustive history. Next: locate BIO-22, finish static composition/registration, verify on clean checkout with --allow-other-ref only after reviewing any new parent commit, then MT02.
