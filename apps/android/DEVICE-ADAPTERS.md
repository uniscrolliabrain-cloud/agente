# Device adapter decision

- https://github.com/mobile-next/mobile-mcp — Apache-2.0, host-side Android ADB; select for emulator QA, not customer phone runtime.
- https://github.com/droidrun/mobilerun — MIT framework; evaluate deterministic driver API without agent planning.
- https://github.com/droidrun/mobilerun-portal — AGPL-3.0-or-later native accessibility app. Do not embed or copy into proprietary APK before license review. Separate lab evaluation only.

Production: prefer official app APIs and user-confirmed Android intents. Evaluate an independently implemented native adapter for explicitly authorized deterministic operations, subject to Play policy review. No ADB, exposed control server or autonomous accessibility agent in customer APK. Keep all adapters disabled until DEVICE-CONTROL.md release gates pass. Pin and audit upstream versions before installation.

No dependency installed or device test performed in this decision.
