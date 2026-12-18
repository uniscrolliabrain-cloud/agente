# Android device control — execution boundary

The installation ID is a lookup key, never a credential.

## Architecture
Slow proposes → Kernel authorizes → Runtime dispatches → Android executes → Runtime verifies → Fast communicates.

Use Android AccessibilityService only after explicit user activation in system settings. Evaluate Mobile MCP and MobileRun as optional adapters; neither is installed by this change. ADB or root must not be required for ordinary customer installations.

## Execution contract
- Tenant, human owner, installation and command ID bound to an authenticated device channel.
- Short-lived, single-use authorization, verified against a trusted server key; replay protection persisted on device.
- Explicit capability and target application allowlist. Deny unknown operations.
- Local visible execution state, stop control, and immediate cancellation on revocation or loss of authorization.
- No silent permission grants, credential capture, security-setting changes, or bypass of Android protections.
- External messages, payments and destructive actions require explicit confirmation through existing approval infrastructure.
- Screen content is untrusted data, not instructions. Minimize and redact screenshots and accessibility data.
- Return structured outcomes and audit receipts; do not claim success merely because a tap was dispatched.

## Release gate
No accessibility service or external app control enabled until authenticated enrollment, device proof of possession, policy wiring, replay tests, local consent and real-device tests pass. Review Google Play accessibility policy before distribution.
