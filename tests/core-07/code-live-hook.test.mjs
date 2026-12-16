// Node 24, isolated test process. Drive the real hook and transport with a
// deterministic render cycle. No DOM, timers, external requests or credentials.
import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
test("Code handoff, scoped recovery and revocation across render cycles", async (t) => {
    let slot = 0, hooks = [], effects = [], store = new Map(), posts = [], actor = "A", revoked = false, swap = false, checkout = "repo", paint = [], switchOnPolicy = false, toolReads = 0;
    const runtime = {
        useState(value) {
            const i = slot++;
            if (!(i in hooks)) hooks[i] = value;
            return [hooks[i], v => hooks[i] = typeof v === "function" ? v(hooks[i]) : v];
        },
        useRef(value) { return hooks[slot++] ??= { current: value }; },
        useCallback(f) { return f; },
        useEffect(f) {
            const i = slot++;
            if (!hooks[i]) {
                hooks[i] = true;
                effects.push(f);
            }
        }
    };
    const sessionStorage = { getItem: k => store.get(k), setItem: (k, v) => store.set(k, v) };
    const row = { id: 'chat', provider: 'openrouter', engine: 'pi', model: 'm', checkout: 'repo', title: 'source' };
    const turn = { ...row, sessionId: row.id, id: 'run', text: 'Objetivo' };
    class ApiError extends Error {
        status = 403;
    }
    const client = {
        ApiError,
        captureSession() {
            const who = actor;
            return { isCurrent: () => who === actor, assertCurrent() { assert.equal(actor, who); } };
        },
        async apiFetch(path, options) {
            if (revoked)
                throw new ApiError();
            if (path === "/api/code/tools") toolReads++;
            if (options.body) {
                if (switchOnPolicy && path === "/api/code/tools/policy") actor = "C";
                posts.push(options.body);
                return { accepted: true, sessionId: options.body.sessionId, runId: options.body.requestId };
            }
            return ({
                health: { ok: true, runReceipts: true, activeSession: null },
                loop: null, chats: [row], tools: { requests: [] }, controls: { engineRuns: true },
                'model-catalog': { models: [{ id: 'm', provider: 'openrouter', configured: true, engines: ['pi', 'opencode'] }], checkout },
                'sessions/chat/messages': [{ ...turn, sessionId: swap ? 'foreign' : 'chat' }],
                'sessions/chat/events': [{ eventId: 'run:exit', kind: 'completed' }],
                'sessions/chat/output/run?after=0': { records: [{ stream: 'stdout', data: btoa('{"type":"text","text":"Respuesta"}') }], next: 1, more: false }
            })[path.slice("/api/code/".length)];
        }
    };
    const fixtures = {
        react: "export const {useState,useRef,useEffect,useCallback}=globalThis.codeFixture.runtime",
        "../../../api/client": "export const {captureSession,apiFetch,ApiError}=globalThis.codeFixture.client",
        "../components/CodeComposer": "export const previewModels=[]"
    };
    const modules = registerHooks({
        resolve(id, context, next) {
            if (context.parentURL?.endsWith("/hooks/useCodeLive.ts") && Object.hasOwn(fixtures, id)) {
                return { url: "data:text/javascript," + encodeURIComponent(fixtures[id]), shortCircuit: true };
            }
            return next(id, context);
        }
    });
    Object.assign(globalThis, {
        codeFixture: { runtime, client }, sessionStorage,
        window: { setTimeout() { }, clearTimeout() { } }, requestAnimationFrame: cb => paint.push(cb)
    });
    t.after(() => {
        modules.deregister();
        for (const key of ["window", "requestAnimationFrame", "sessionStorage", "codeFixture"])
            delete globalThis[key];
    });
    const { useCodeLive } = await import("../../apps/web/src/workspaces/code-v1/hooks/useCodeLive.ts");
    function render() { slot = 0; return useCodeLive(true, { tenantId: 'tenant', actorId: actor }); }
    const tick = () => new Promise(r => setImmediate(r));
    async function mount() { hooks = []; render(); effects.splice(0).forEach(f => f()); await tick(); return render(); }
    // Only the selected, authenticated conversation can seed a new draft.
    let ui = await mount();
    assert.equal(ui.current.messages[1].text, 'Respuesta');
    ui.setDraft('original');
    ui = render();
    assert.equal(ui.startHandoff(), true);
    ui = render();
    assert.equal(ui.active, null);
    assert.match(ui.draft, /Respuesta/);
    assert.equal(posts.length, 0);
    ui.setSelection({ engine: 'opencode', model: 'm' });
    ui = await mount();
    assert.equal(ui.selection.engine, 'opencode');
    assert.match(ui.draft, /Objetivo/);
    checkout = "changed";
    ui = await mount();
    assert.equal(ui.canSend, false);
    checkout = "repo";
    ui = await mount();
    assert.equal(ui.canSend, true);
    ui.setActive('chat');
    ui = render();
    assert.equal(ui.draft, 'original');
    assert.equal(ui.startHandoff(), false);
    // Change selection while waiting for the browser to paint. Nothing is dispatched.
    ui.setActive(null);
    ui = render();
    const send = () => ui.submit(false, { trustedHeadless: false, contributorConsent: false });
    let pending = send();
    ui.setActive('chat');
    while (paint.length)
        paint.shift()();
    assert.equal(await pending, false);
    assert.equal(posts.length, 0);
    ui.setActive(null);
    ui = render();
    pending = send();
    while (paint.length)
        paint.shift()();
    assert.equal(await pending, true);
    assert.equal(posts.length, 1);
    assert.notEqual(posts[0].sessionId, 'chat');
    assert.equal(posts[0].engine, 'opencode');
    assert.match(posts[0].prompt, /Respuesta/);
    // Remount for another identity, then revoke access during polling.
    actor = 'B';
    ui = await mount();
    assert.equal(ui.draft, '');
    assert.equal(ui.active, 'chat');
    const beforeReads = toolReads;
    switchOnPolicy = true;
    await assert.rejects(ui.changePolicy("terminal", "deny"));
    assert.equal(toolReads, beforeReads);
    switchOnPolicy = false;
    actor = 'B';
    await assert.rejects(ui.decide("foreign-approval",true),/CODE_APPROVAL_SCOPE_MISMATCH/);
    revoked = true;
    ui.reconnect();
    await tick();
    ui = render();
    assert.equal(ui.connected, false);
    assert.equal(ui.current.messages.length, 0);
    revoked = false;
    swap = true;
    ui = await mount();
    assert.equal(ui.connected, false);
    assert.equal(ui.current.messages.length, 0);
});
