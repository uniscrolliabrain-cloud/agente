# Android foundation phase — MT54

Founder decision: scaffold in code only until the parent backend is stabilized. No further changes to apps/server, shared runtime, production configuration, main or UX branches during this phase. Existing branch backend changes are not approved for convergence; review separately later.

Build isolated native components and device protocol contracts under apps/android, with local test doubles and emulator tests. No second runtime. Production adapters remain disconnected until parent contracts are verified and stabilization is explicitly confirmed.

Distribution: prepare private and public product flavors sharing the same application foundations. Public builds must exclude incompatible capabilities at build time; private builds remain subject to Android permissions, applicable law, licenses and platform terms. Neither flavor is to be installed or published now.

External automation engines remain isolated until dependency and license review. No automatic external actions, no production credentials. Prefer official APIs for commercial messaging; Phone Use is a complementary authorized adapter.

Next: version native Android project, isolated device protocol, native Device Agent, emulator certification. Do not claim scaffolding is operational integration.
