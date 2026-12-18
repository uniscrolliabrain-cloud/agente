import { Capacitor, registerPlugin } from "@capacitor/core";
const identity = registerPlugin<{ identity(): Promise<{ installationId: string }> }>("AgntiaDeviceIdentity");

export async function getAndroidInstallationId(): Promise<string | null> {
  if (Capacitor.getPlatform() !== "android" || !Capacitor.isPluginAvailable("AgntiaDeviceIdentity")) return null;
  try {
    const { installationId } = await identity.identity();
    return typeof installationId === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(installationId) ? installationId : null;
  } catch {
    return null;
  }
}
