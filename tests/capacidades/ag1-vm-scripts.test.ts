import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { chmod, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { createVmSkillPackage } from "../../apps/server/src/engine/capabilities/vm-skill-package.ts";

const cases = {
  factura: ["factura/main.py", { client: "Cliente de prueba", amount: 10 }],
  facturacion: ["facturacion/pipeline.py", [{ amount: 10, paid: false }]],
  propuesta: ["propuesta/main.py", { client: "Cliente de prueba", scope: "Servicio local" }],
  "audit-web": ["audit-web/main.py", { url: "https://example.invalid", html: "<h1>Local</h1>" }],
  "alta-cliente": ["alta-cliente/main.py", { name: "Ana", company: "Local", cif: "A12345678", email: "ana@example.invalid" }],
  "gmb-post-prepare": ["gmb-post-prepare/main.py", { text: "Borrador local" }],
  "social-post-prepare": ["social-post-prepare/main.py", { brief: "Borrador local" }],
  "whatsapp-reply-prepare": ["whatsapp-reply-prepare/main.py", { message: "Hola ' equipo" }],
} as const;

// Runs only the checked-in Python scripts with fixed local fixtures.
// This temp-directory port exercises the CLI and pins without claiming VM isolation.
test("C8 VM: eight pinned CLI scripts return valid draft envelopes with real Python", async t => {
  const temp = await mkdtemp("/tmp/ag1-vm-skills-");
  t.after(() => rm(temp, { recursive: true, force: true }));
  const blobs: Record<string, string> = {};
  for (const [file] of Object.values(cases)) {
    const bytes = await readFile(join("apps/computer/workspace-template/skills", file));
    const dest = join(temp, "skills", file);
    await mkdir(join(dest, ".."), { recursive: true });
    await writeFile(dest, bytes);
    await chmod(dest, 0o400);
    blobs[file] = createHash("sha1").update("blob " + bytes.length + "\0").update(bytes).digest("hex");
  }
  const ctx = { tenantId: "test", actorId: "actor", idempotencyKey: "local", signal: t.signal };
  const pkg = createVmSkillPackage(async () => ({
    tenantId: ctx.tenantId, actorId: ctx.actorId, owner: "test:actor", verifiedBlobs: blobs,
    computer: { async execute(_owner, raw) {
      const { command } = raw as { command: string };
      const local = command.replaceAll("/workspace/", temp + "/");
      const stdout = execFileSync("/bin/sh", ["-c", local], {
        cwd: temp, encoding: "utf8", timeout: 5000, maxBuffer: 64 * 1024,
      });
      return { id: "local-receipt", command, cwd: "/workspace", status: "succeeded", exitCode: 0,
        stdout: stdout.replaceAll(temp + "/", "/workspace/"), stderr: "", truncated: false, startedAt: new Date().toISOString() };
    } },
  }));
  assert.deepEqual(Object.keys(pkg.executors).sort(), Object.keys(cases).map(id => "vm." + id).sort());
  for (const [id, [, input]] of Object.entries(cases)) {
    await t.test(id, async () => {
      const result = await pkg.executors["vm." + id]!(input, ctx);
      const envelope = result.output as { result: { path?: string }; reviewRequired: boolean; receiptId: string };
      assert.equal(envelope.reviewRequired, true);
      assert.equal(result.externalRef, envelope.receiptId);
      if (id === "factura" || id === "propuesta") {
        assert.match(envelope.result.path ?? "", /^\/workspace\/[0-9a-f]{64}\.html$/);
        const html = await readFile(join(temp, envelope.result.path!.slice("/workspace/".length)), "utf8");
        assert.match(html, /Cliente de prueba/);
      }
    });
  }
});
