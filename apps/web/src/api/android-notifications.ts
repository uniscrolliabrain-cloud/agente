import { Capacitor, registerPlugin } from "@capacitor/core";
const notifications = registerPlugin<{
  status(): Promise<{ enabled: boolean }>;
  enable(): Promise<{ enabled: boolean }>;
}>("AgntiaNotifications");

export async function androidNotifications(requestPermission = false): Promise<boolean> {
  if (Capacitor.getPlatform() !== "android" || !Capacitor.isPluginAvailable("AgntiaNotifications")) return false;
  try {
    const result = await (requestPermission ? notifications.enable() : notifications.status());
    return result.enabled === true;
  } catch {
    return false;
  }
}
