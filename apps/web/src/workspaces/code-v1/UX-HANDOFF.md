# Agntia CODE — Handoff UX
Branch: campaign/code-ux-redesign. Base: campaign/code-pmv.
Scope: apps/web only. No deployment, merge or backend modification.

## Brand blocker
Replace the provisional CodeBrand SVG with the approved emblem.png and wordmark.png under assets/. Original raster transfer is pending; do not approve visual fidelity until verified. Manrope is an approximate font, not an identified original.

## Integration
CodeChatShell is a disconnected preview; useCodePreview stores temporary messages in memory only. Do not persist prompts in shared browser storage. CodeTransport requires an authenticated application transport injected by the integrator. Never expose the private bridge bearer token or localhost URL to the browser.
Validate response shapes against the final bridge revision. Decode journal and output to recover assistant messages; history alone contains user turns. Bind requests to the correct session, checkout and engine. Never use global latest native session.
Loop and cancellation must be confirmed remotely. No client continuation timer. Explicit OpenHands headless and Muse contributor consent required. Gateway policies are cooperative, not a sandbox. Missing write operations remain unavailable.
General autonomy controls still need UI integration.

## Acceptance (not executed)
- pnpm install --frozen-lockfile; pnpm typecheck; web build using actual package scripts.
- Render 390x844, 768x1024, 1440x900; compare approved images, verify no overflow and original logo.
- Test keyboard navigation, drawer dismissal, focus restoration, new/recovered chat, model compatibility, copy code, long press, stop, approval states and failed requests.
- Verify no fake remote success, no credentials in browser, no cross-session draft or execution leakage.
- Confirm legacy workspace navigation and main app return.
- Record actual results and defects before merge. Current verdict: NOT CERTIFIED.
