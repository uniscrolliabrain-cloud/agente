# AG1 — MT01 · Cyber installation checkpoint

Status: PARTIAL / NO-GO. No deployment or production enablement.

## Existing implementation
- `apps/server/src/engine/capabilities/cyber-package.ts` composes three closed-input delegated reads: security.assets.read, security.findings.read, security.jobs.read (contract 2.0.0). Approval required, at-most-once, no retry. The delegation is an external write even though the resource operation is read-only.
- `apps/server/src/engine/security-v2/sdk-adapter.ts` checks parent authority, grant identity, expiration, tenant and result bounds. Reuse it.
- `apps/server/src/engine/capabilities/package-loader.ts` stages explicit pins, validates manifest digest and optional artifact verifier, then registers new batch. Installation does not grant authority.
- `child-bindings.ts` reconciles tenant selection and publication digest; it does not install or authorize.
- BIO22: preserve durable claim, outcome discrimination, cancellation and receipt semantics.

## Installation gates
Parent retains vendored alpha.2; child declares alpha.3. Do not change the pin until deterministic build, provenance, SHA256, API compatibility, lockfile and parent tests pass. Child installer fix b111e01db9c710d8dd5a96e823ec6b5f73a79212 and regression 62d0604d0f7f6c5b0d1151027de0de25d0a882e1 are committed; tests not executed in this session.

Before registering any new evaluation capability, prove actual composition through the existing package loader and runtime. No generic HTTP, shell, offensive operation or notes.propose exposure. No tenant grants generated from model input. Keep production_enabled=false. Rollback by reverting campaign commits; no merge to core.

## Remaining
Review recent commit history and API implementation, verify actual bootstrap wiring, build child SDK, run tests, record commit and artifact hashes, then stage compatible package. MT02 selects an offline configuration evaluation with typed inputs and bounded evidence. MT03 must exercise kernel/runtime receipts and events. This document is not a certification.
