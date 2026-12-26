import assert from "node:assert/strict";
import { test } from "node:test";
import { bindCodingOperation, codingBranch, codingSessionSchema, codeRepository } from "../packages/domain/src/code-sandbox.ts";

const id = "71726c0e-14aa-4be9-9cd9-8b252d8e75cb";
const operationId = "f7c09b02-6df3-4f20-8f35-255c5113d9ef";
const principal = { tenantId: "engineering", owner: "owner-a", actorId: "human-a" };
const session = { ...principal, id, repository: codeRepository, baseRef: "main", baseSha: "a".repeat(40),
  branch: codingBranch(id), status: "ready", expiresAt: "2030-01-01T00:00:00.000Z" };
const now = new Date("2029-01-01T00:00:00.000Z");
const op = { sessionId: id, operationId };
const bind = (proposal: unknown) => bindCodingOperation(session, principal, proposal, now);

test("engineering operation binds authenticated scope to its own fixed repository and branch", () => {
  const bound = bind({ ...op, kind: "read", path: "apps/server/src/index.ts" });
  assert.equal(bound.session.branch, codingBranch(id));
  assert.equal(bound.operation.kind, "read");
  for (const p of [{ ...principal, tenantId: "other" }, { ...principal, owner: "other" }, { ...principal, actorId: "other" }]) {
    assert.throws(() => bindCodingOperation(session, p, { ...op, kind: "status" }, now), /SCOPE_MISMATCH/);
  }
  assert.throws(() => bind({ ...op, sessionId: operationId, kind: "status" }), /SCOPE_MISMATCH/);
  assert.equal(codingSessionSchema.safeParse({ ...session, branch: "main" }).success, false);
  assert.equal(codingSessionSchema.safeParse({ ...session, repository: "another/repo" }).success, false);
});

test("engineering sandbox denies expired and non-ready sessions", () => {
  for (const status of ["preparing", "busy", "closed", "failed", "expired"]) {
    assert.throws(() => bindCodingOperation({ ...session, status }, principal, { ...op, kind: "status" }, now), /UNAVAILABLE/);
  }
  assert.throws(() => bindCodingOperation(session, principal, { ...op, kind: "status" }, new Date(session.expiresAt)), /UNAVAILABLE/);
});

test("engineering pilot rejects traversal, git metadata, secrets and shell requests", () => {
  for (const path of ["../x", "/etc/passwd", "x/../y", "x/.git/config", ".env.local", "a/.ENV", "a//b", "C:/foo", "a\\b"]) {
    assert.throws(() => bind({ ...op, kind: "read", path }));
  }
  assert.throws(() => bind({ ...op, kind: "shell", command: "env" }));
  assert.throws(() => bind({ ...op, kind: "test", profile: "curl" }));
  assert.throws(() => bind({ ...op, kind: "test", profile: "unit", command: "curl" }));
  assert.equal(bind({ ...op, kind: "test", profile: "unit" }).operation.kind, "test");
});

test("engineering mutations require revision bindings and cannot name a push target", () => {
  assert.throws(() => bind({ ...op, kind: "replace", path: "README.md", text: "new" }));
  assert.throws(() => bind({ ...op, kind: "commit", message: "test", expectedHead: "a".repeat(40) }));
  assert.throws(() => bind({ ...op, kind: "push", expectedHead: "a".repeat(40), expectedRemoteHead: null, branch: "main" }));
  assert.equal(bind({ ...op, kind: "push", expectedHead: "a".repeat(40), expectedRemoteHead: null }).operation.kind, "push");
});
