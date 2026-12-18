# Phone Use upstream audit

Verified upstream README and LICENSE via GitHub:
- https://github.com/mobile-next/mobile-mcp — Apache-2.0. Host MCP adapter; accessibility snapshots and coordinate operations. Candidate for emulator certification. Not an embedded Android agent.
- https://github.com/droidrun/mobilerun-portal — AGPL-3.0-or-later. Android accessibility service, overlay, HTTP/WebSocket/ContentProvider, reverse connection, WebRTC and notifications. Do not copy or bundle pending license review. Do not enable auto-accept, exposed local servers or unrestricted control.
- https://github.com/droidrun/droidrun — connector failed to retrieve README/LICENSE; identity and license unresolved.
- Mobilewright — canonical repository unresolved.

This is initial upstream triage, not a deep source audit. Pin immutable revisions, inspect source and dependency licenses before importing. Single APK requirement remains; host tools may run in runtime infrastructure. No external actions outside kernel authorization, local consent and device revocation. No production deployment or Play publication.
