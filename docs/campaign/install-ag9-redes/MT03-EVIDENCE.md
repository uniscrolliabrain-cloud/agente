# AG9 — MT03 evidence, 2026-12-13

Child CI: https://github.com/uniscrolliabrain-cloud/agntia-redes/actions/runs/49114051014 — success, 106/106 tests, 22 files, typecheck, isolated package verification, fake publication and reconciliation. Fake providerCalls=1, finalState=PUBLISHED_CONFIRMED.

Parent CI: https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49114055489 — failed, 2/3 tests. Installation verification PASS but installer aggregate NOT_VERIFIED (explicit alternative parent ref). Revert step success. In the vertical, execution, single call, replay task identity and receipt value checks passed before the final cross-tenant HTTP assertion failed with 422. Correction 4b8016a157a9719167b460cae44feaf1f54043f7 accepts explicit validation rejection and checks no foreign tasks. Rerun pending at writing.

Limits: synthetic company snapshot; no production tenant resolver/bootstrap composition; no real providers; no publication; no merge. BIO-22 unresolved. Parent workflow pins child SDK at 946007a9540d9d579dbf7e1a3485cc008364c583 (code identical to tested child; subsequent child change includes tests). Full parent CI and formal rollback diff not certified. Do not equate synthetic vertical with production deployment.
