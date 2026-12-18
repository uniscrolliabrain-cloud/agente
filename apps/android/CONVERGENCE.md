# Android convergence

Observed main fly.toml: ALLOWED_ORIGINS contains www.agntiapro.com and agntiapro.com only. Android branch adds https://android.agntiapro.local.

1. On current main, preserve all existing allowed origins and append the exact Android origin. Inspect Fly secret overrides before deployment; never print secrets.
2. Run server typecheck and focused auth/tenant tests on the convergence candidate. Do not deploy the old android branch wholesale.
3. Deploy through existing Fly release pipeline with authorized credentials. Verify health and preflight using apps/android/probe-backend.sh. Verify unrelated origin remains denied.
4. Integrate Android enrollment changes only after typecheck, persistence isolation and revoked-state tests pass. No device execution authorization is granted.
5. Test real login, session restore, tenant switch, logout, chat and attachment on emulator and phone.
6. Configure protected Play upload signing and internal testing separately.

Rollback: restore previous allowlist and deploy through the same pipeline if regression occurs. No production deployment performed by this commit.
