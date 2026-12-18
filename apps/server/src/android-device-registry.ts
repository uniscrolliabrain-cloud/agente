import type { Store } from "./db.ts";
import { AndroidEnrollment, type AndroidDevicePrincipal, type AndroidDeviceRecord, type AndroidDeviceRegistry } from "./domain/android-device.ts";

const KIND = "android-device-v1";
function owner(p: AndroidDevicePrincipal): string {
  if (!p.tenantId || !p.userId || p.tenantId.includes(":") || p.userId.includes(":")) throw new Error("INVALID_DEVICE_PRINCIPAL");
  return p.tenantId + ":" + p.userId;
}
type Stored = AndroidDeviceRecord & { id: string };

export class DurableAndroidDeviceRegistry implements AndroidDeviceRegistry {
  constructor(private readonly db: Store) {}
  async find(p: AndroidDevicePrincipal, installationId: string): Promise<AndroidDeviceRecord | null> {
    const key = owner(p);
    return this.db.withRecordsTenant(p.tenantId, async () => {
      const row = await this.db.get<Stored>(key, KIND, installationId);
      if (row && (row.tenantId !== p.tenantId || row.userId !== p.userId || row.installationId !== installationId)) throw new Error("DEVICE_SCOPE_MISMATCH");
      return row;
    });
  }
  async enroll(p: AndroidDevicePrincipal, input: AndroidEnrollment): Promise<AndroidDeviceRecord> {
    const device = AndroidEnrollment.parse(input);
    const key = owner(p);
    return this.db.withRecordsTenant(p.tenantId, async () => {
      const row: Stored = { ...device, ...p, id: device.installationId, state: "pending", enrolledAt: new Date().toISOString() };
      const inserted = await this.db.insertIfAbsent(key, KIND, row);
      const result = inserted ?? await this.find(p, device.installationId);
      if (!result) throw new Error("DEVICE_ENROLLMENT_UNAVAILABLE");
      return result;
    });
  }
}
