import { apiFetch, captureSession } from "./client";
import { getAndroidInstallationId } from "./android-identity";
import { discoverAndroidCapabilities } from "./android-device";

export async function enrollAndroidDevice(): Promise<{ installationId: string; state: "pending" | "approved" | "revoked" } | null> {
  const snapshot = captureSession();
  if (!snapshot.session) return null;
  const [installationId, capabilities] = await Promise.all([getAndroidInstallationId(), discoverAndroidCapabilities()]);
  snapshot.assertCurrent();
  if (!installationId || !capabilities) return null;
  const result = await apiFetch<{ installationId: string; state: "pending" | "approved" | "revoked" }>("/api/android/devices/enroll", {
    method: "POST", realAuth: true,
    body: { installationId, platform: "android", sdk: capabilities.sdk },
  });
  snapshot.assertCurrent();
  if (result.installationId !== installationId || !["pending", "approved", "revoked"].includes(result.state)) throw new Error("Registro de dispositivo inválido");
  return result;
}
