import { test } from "node:test";
import assert from "node:assert/strict";
import { codeScopeKey, prepareHandoff, validateReplay, inspectLegacyDrafts, scopedDrafts } from "../../apps/web/src/workspaces/code-v1/adapters/CodeContinuity.ts";
const row = { id: "s1", engine: "pi", model: "m", provider: "openrouter", checkout: "repo" };
const turn = { ...row, sessionId: "s1", id: "t1" };
test("replay rejects copied, mixed or duplicate turns before requesting output", () => {
    assert.doesNotThrow(() => validateReplay(row, [turn]));
    for (const change of [{ sessionId: "s2" }, { engine: "openhands" }, { model: "m2" }, { provider: "other" }, { checkout: "other" }]) {
        assert.throws(() => validateReplay(row, [{ ...turn, ...change }]));
    }
    assert.throws(() => validateReplay(row, [turn, turn]));
});
test("scope collisions, inherited properties and untrusted draft values", () => {
    const a = codeScopeKey({ tenantId: "a:b", actorId: "c" });
    assert.notEqual(a, codeScopeKey({ tenantId: "a", actorId: "b:c" }));
    assert.notEqual(a, codeScopeKey({ tenantId: "a:b", actorId: "d" }));
    assert.notEqual(a, codeScopeKey({ tenantId: "b", actorId: "c" }));
    assert.equal(codeScopeKey({ tenantId: "", actorId: "c" }), null);
    const drafts = scopedDrafts({ s1: "ok", ":new": "next", s2: {}, s3: "x".repeat(32001) });
    assert.equal(drafts.s1, "ok");
    assert.equal(drafts[":new"], "next");
    assert.equal(drafts.s2, undefined);
    assert.equal(drafts.s3, undefined);
    assert.equal(drafts["constructor"], undefined);
});
test("historical data inspection reports counts only and never adopts", () => {
    const input = JSON.stringify({ drafts: { s1: "private", s2: 32 }, pending: { token: "private" } });
    assert.deepEqual(inspectLegacyDrafts(input), { status: "unattributed", drafts: 1, adopted: 0 });
    assert.equal(inspectLegacyDrafts("{").status, "invalid");
    assert.equal(inspectLegacyDrafts(null).status, "absent");
});
const messages = [{ role: "user", text: "Objetivo", attachments: [{ id: "private-id" }] }, { role: "assistant", text: "Propuesta", approvals: ["secret"] }];
test("review draft copies only visible text, bounded and labelled as untrusted", () => {
    const draft = prepareHandoff(messages);
    assert.match(draft, /Objetivo/);
    assert.match(draft, /Propuesta/);
    assert.doesNotMatch(draft, /private-id|secret/);
    const large = prepareHandoff([{ role: "user", text: "x".repeat(65000) + "FIN" }]);
    assert.ok(large.length <= 24000);
    assert.match(large, /FIN/);
    assert.match(large, /parcial/);
    assert.throws(() => prepareHandoff([]));
    assert.throws(() => prepareHandoff([{ role: "assistant", text: "pending", live: true }]));
});
