import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { executeLabOperation, type LabDriver, type LabOperation } from "./mobilerun-contract.ts";

const exec = promisify(execFile);
export function createEmulatorDriver(serial: string): LabDriver {
  if (!/^emulator-\d+$/.test(serial)) throw new Error("LAB_EMULATOR_REQUIRED");
  return {
    async execute(op, signal) {
      const adb = async (...args: string[]) => (await exec("adb", ["-s", serial, ...args], { signal, timeout: 15000, maxBuffer: 1024 * 1024 })).stdout;
      if ((await adb("shell", "getprop", "ro.kernel.qemu")).trim() !== "1") throw new Error("LAB_EMULATOR_REQUIRED");
      if (op.kind === "launch") {
        await adb("shell", "am", "start", "-W", "-n", "com.agntiapro.android/.MainActivity");
      } else {
        const foreground = await adb("shell", "dumpsys", "activity", "activities");
        if (!foreground.split("\n").some(line => /mResumedActivity|topResumedActivity/.test(line) && line.includes("com.agntiapro.android/"))) throw new Error("LAB_TARGET_NOT_FOREGROUND");
        if (op.kind === "tap") await adb("shell", "input", "tap", String(op.x), String(op.y));
        if (op.kind === "back") await adb("shell", "input", "keyevent", "4");
        if (op.kind === "inspect") return { observed: true };
      }
      // Dispatch alone is not evidence that the intended UI outcome occurred.
      return { observed: false };
    },
  };
}

export function runEmulatorOperation(serial: string, operation: LabOperation, signal: AbortSignal) {
  return executeLabOperation(createEmulatorDriver(serial), operation, signal);
}
