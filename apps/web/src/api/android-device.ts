import { Capacitor, registerPlugin } from "@capacitor/core";

export interface AndroidCapabilities {
  platform: "android";
  sdk: number;
  cameraHardware: boolean;
  microphoneHardware: boolean;
  documentPicker: boolean;
  notificationRuntimePermission: boolean;
  externalAppControlEnabled: false;
}
const device = registerPlugin<{ capabilities(): Promise<AndroidCapabilities> }>("AgntiaDevice");

export async function discoverAndroidCapabilities(): Promise<AndroidCapabilities | null> {
  if (Capacitor.getPlatform() !== "android" || !Capacitor.isPluginAvailable("AgntiaDevice")) return null;
  try {
    const value = await device.capabilities();
    if (value.platform !== "android" || !Number.isInteger(value.sdk) || value.sdk < 1 ||
        value.externalAppControlEnabled !== false ||
        ![value.cameraHardware, value.microphoneHardware, value.documentPicker, value.notificationRuntimePermission].every(v => typeof v === "boolean")) return null;
    return value;
  } catch {
    return null;
  }
}
