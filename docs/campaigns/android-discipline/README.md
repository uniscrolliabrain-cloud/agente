# Android discipline — correction block
Branch android only. Read AGENTS.md and current parent manual before implementation. CENSO.json preserves A01/A02 observations, not certified defects. Freeze apps/server, shared frontend, Fly and production until founder authorizes convergence. No deployment, installation or publishing. No UX redesign.

## Turns
| Turn | Scope | Acceptance / focal gate |
|---|---|---|
| AD-001 | AD02 AD09: reconcile HEAD, README, tracking | Exact SHA, inventory, receipts, no unsupported status |
| AD-002 | AD06: native project baseline | Recover CI artifact, review generated files, version source; reproducible build |
| AD-003 | AD03 AD07: dependency reproducibility | Exact reviewed upstream and frozen install; no unpinned execution |
| AD-004 | AD04 AD05: isolated wake capture | Fake engine detects once, cancellation and release tests; benchmark polling separately |
| AD-005 | AD11 AD12 AD14: isolated session adapter contract | Tests for stalled bridge, logout, late writes and process death; no shared client edits |
| AD-006 | AD10 AD13 AD15 AD16: session/boot budget | Isolated test harness, parse/write counts and startup/bundle measurements; defer shared changes |
| AD-007 | AD17 AD18 AD21: isolated enrollment contract | Count bridge calls and requests; tenant change and diagnostic tests; no backend/frontend edits |
| AD-008 | AD23 AD24 AD25 AD26 AD27: lab adapter | Bounded deadline, structured receipt, foreground race test, emulator-only boundary |
| AD-009 | AD01 AD19 AD20 AD22: convergence prerequisites | Read-only parent contract review; backend SQL and proof-of-possession implementation deferred |
| AD-010 | AD08: certification | Exact candidate SHA, focused tests, frozen build, emulator, resource measurements; list blocked gates |

One turn per commit including tracking receipt where atomic multi-file commit tooling is available. If unavailable, record separate receipt commit and candidate SHA explicitly. No scope expansion. Status IMPLEMENTADO, VERIFICADO, BLOQUEADO; test PASS, FAIL, NOT_RUN, SKIP with reason. Do not equate build with device verification. No fabricated metrics. Stop at AD-010 for Codex checkpoint; mandatory pending gates prevent PASS. Backend-dependent gates remain deferred, not waived. Continue feature MT56 only after founder reviews checkpoint and residuals.
