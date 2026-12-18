export type LabOperation =
  | { kind: "launch"; packageName: "com.agntiapro.android" }
  | { kind: "inspect" }
  | { kind: "tap"; x: number; y: number }
  | { kind: "back" };

export interface LabDriver {
  execute(operation: LabOperation, signal: AbortSignal): Promise<{ observed: boolean; evidenceRef?: string }>;
}

export async function executeLabOperation(driver: LabDriver, operation: LabOperation, signal: AbortSignal) {
  if (signal.aborted) throw new Error("LAB_CANCELLED");
  switch (operation.kind) {
    case "launch":
      if (operation.packageName !== "com.agntiapro.android") throw new Error("LAB_TARGET_DENIED");
      break;
    case "tap":
      if (![operation.x, operation.y].every(n => Number.isSafeInteger(n) && n >= 0 && n <= 8192)) throw new Error("LAB_INVALID_COORDINATES");
      break;
    case "inspect":
    case "back":
      break;
    default:
      throw new Error("LAB_OPERATION_DENIED");
  }
  return driver.execute(operation, signal);
}
