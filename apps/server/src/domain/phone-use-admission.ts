import { z } from "zod";
import type { AndroidDevicePrincipal, AndroidDeviceRegistry } from "./android-device.ts";

export const PhoneUseRequest = z.object({
  installationId: z.string().uuid(),
  operation: z.enum(["inspect", "launch", "tap", "back"]),
  requestId: z.string().uuid(),
}).strict();

// This is a prerequisite check, not an execution grant.
// Kernel authorization, device proof of possession, local consent and replay
// protection must be enforced independently before any operation is dispatched.
export async function checkPhoneUsePrerequisites(
  registry: AndroidDeviceRegistry,
  principal: AndroidDevicePrincipal,
  input: unknown,
): Promise<{ eligible: boolean; reason: string }> {
  const parsed = PhoneUseRequest.safeParse(input);
  if (!parsed.success || !principal.tenantId || !principal.userId)
    return { eligible: false, reason: "INVALID_REQUEST" };
  try {
    const device = await registry.find(principal, parsed.data.installationId);
    if (!device || device.state !== "approved" ||
        device.tenantId !== principal.tenantId ||
        device.userId !== principal.userId ||
        device.installationId !== parsed.data.installationId)
      return { eligible: false, reason: "DEVICE_NOT_APPROVED" };
    return { eligible: true, reason: "PREREQUISITES_ONLY" };
  } catch {
    return { eligible: false, reason: "REGISTRY_UNAVAILABLE" };
  }
}
