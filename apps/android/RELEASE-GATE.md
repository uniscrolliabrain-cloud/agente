# Android private release gates

## Evidence (2026-12-18)
- Build 19: success, APK and unsigned AAB.
- Backend smoke run 50339068805: public and Fly health HTTP 200; Android origin HTTP 403.
- `apps/server/src/app.ts` rejects unknown origins before CORS. Main fly.toml omits `https://android.agntiapro.local`; android branch includes it.

## Production convergence (requires deployment authorization)
Apply only the exact additional origin to the effective production allowlist, preserving existing entries and any secret overrides. Deploy from the approved current main, not the stale Android branch. Never use wildcard CORS. Rerun smoke and verify an unrelated origin is rejected. Test real login, tenant switching, logout, chat and files on a device.

## Private Play distribution
1. Establish Play Console application com.agntiapro.android and Play App Signing; enroll authorized tester accounts in internal testing.
2. Provision a persistent upload key securely outside git, back it up, and set ANDROID_UPLOAD_KEYSTORE_B64, ANDROID_UPLOAD_STORE_PASSWORD, ANDROID_UPLOAD_KEY_PASSWORD as protected secrets and ANDROID_UPLOAD_KEY_ALIAS as variable. Enable ANDROID_SIGNING_ENABLED only on trusted builds. Verify signing fingerprint against enrolled upload certificate.
3. Upload signed AAB to internal track; validate first install and a higher-version update preserving session. Enable automatic updates on tester device. Never distribute debug APK as the permanent installation.
4. Automate subsequent internal releases only after explicit authorization and successful certification; use least-privilege Play publishing credentials. No public rollout.

Current state: signing workflow prepared but not enabled; Play account, key and publishing credentials not verified. No production deployment performed.
