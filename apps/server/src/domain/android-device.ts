import { z } from "zod";

export const AndroidEnrollment = z.object({
  installationId: z.string().uuid(),
  platform: z.literal("android"),
  sdk: z.number().int().min(1).max(1000),
}).strict();

export type AndroidEnrollment = z.infer<typeof AndroidEnrollment>;

export interface AndroidDevicePrincipal {
  tenantId: string;
  userId: string;
}

export interface AndroidDeviceRecord extends AndroidEnrollment, AndroidDevicePrincipal {
  state: "pending" | "approved" | "revoked";
  enrolledAt: string;
}

export interface AndroidDeviceRegistry {
  // Implementations must atomically upsert by tenantId, userId, installationId.
  // Re-enrollment must never reset an approved or revoked state.
  enroll(principal: AndroidDevicePrincipal, device: AndroidEnrollment): Promise<AndroidDeviceRecord>;
  find(principal: AndroidDevicePrincipal, installationId: string): Promise<AndroidDeviceRecord | null>;
}

// An installation identifier is not proof of possession or execution authority.
export function mayRequestDeviceApproval(record: AndroidDeviceRecord | null, principal: AndroidDevicePrincipal): boolean {
  return record !== null && record.state === "pending" &&
    record.tenantId === principal.tenantId && record.userId === principal.userId;
}
