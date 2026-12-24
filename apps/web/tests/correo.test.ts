import assert from "node:assert/strict";
import test from "node:test";
import { hasRemoteImages, safeHtml, type MailDraft, type MailHome, type MailOpen, type MailThread } from "../src/api/correo";
import { demoMail } from "../src/demo/correo";
// El Worker es JavaScript suelto para poder pegarlo en Cloudflare.
const worker = (await import(new URL("../../../infra/correo/worker.js", import.meta.url).href)).default as { email(m: unknown, env: Record<string, string>): Promise<void> };

const demo = <T>(method: string, path: string, body: Record<string, unknown> = {}) => demoMail(method, new URL("http://x/api/correo" + path), body) as T;

test("el correo ajeno se enseña sin programas y sin imágenes que delatan la apertura", () => {
  const html = "<script>1</script><img src=\"https://pista.example/a.png\"><img src=\"cid:logo\">", shut = safeHtml({ html, text: "" }, { inline: { logo: "data:image/png;base64,AAAA" } }), open = safeHtml({ html, text: "" }, { images: true });
  assert.match(shut, /default-src 'none'/); assert.doesNotMatch(shut, /img-src data: https:/); assert.match(open, /img-src data: https:/); assert.match(shut, /src="data:image\/png;base64,AAAA"/);
  assert.ok(shut.indexOf("Content-Security-Policy") < shut.indexOf("<script>")); assert.doesNotMatch(open, /script-src/);
  assert.match(safeHtml({ html, text: "" }, { inline: { logo: "\"><b>" } }), /cid:logo/); assert.match(safeHtml({ html: "", text: "<b>" }), /&lt;b&gt;/);
  assert.equal(hasRemoteImages(html), true); assert.equal(hasRemoteImages("<img src=\"cid:x\">"), false);
});

test("los datos de ejemplo recorren la bandeja, la aprobación y el deshacer", () => {
  const home = demo<MailHome>("GET", ""), mine = home.boxes[0]!;
  assert.equal(home.boxes.length, 10); assert.equal(mine.counts.porAprobar, 1);
  const { items } = demo<{ items: MailThread[] }>("GET", `/hilos?buzon=${encodeURIComponent(mine.id)}&grupo=importante`), at = encodeURIComponent(mine.id);
  assert.ok(items.some((t) => t.aviso === "sin_respuesta"));
  const open = demo<MailOpen>("GET", `/${at}/hilos/${items[0]!.id}`), draft = open.drafts[0]!;
  assert.equal(draft.author.kind, "agente");
  assert.equal(demo<MailDraft>("POST", `/${at}/borradores/${draft.id}/enviar`, { version: 1 }).state, "programado");
  assert.equal(demo<MailDraft>("POST", `/${at}/borradores/${draft.id}/deshacer`).state, "por_aprobar");
  demo("POST", `/${at}/borradores/${draft.id}/enviar`, { cuando: new Date(0).toISOString() });
  assert.equal(demo<MailOpen>("GET", `/${at}/hilos/${items[0]!.id}`).messages.length, 2);
});

test("la entrada de Cloudflare guarda, rechaza lo desconocido y no pierde nada si la app no responde", async (t) => {
  const globals = globalThis as Record<string, unknown>, before = globalThis.fetch;
  globals.FixedLengthStream = class extends TransformStream { constructor(_size: number) { super(); } };
  t.after(() => { globalThis.fetch = before; delete globals.FixedLengthStream; });
  const env = { ENTRADA: "https://app.example/api/correo/entrada", CLAVE: "k", COPIA: "copia@example.test" };
  const run = async (answer: number | null) => {
    const done: string[] = []; let got = "", auth = "";
    globalThis.fetch = async (_url, init) => { if (answer === null) throw new Error("caída"); got = await new Response(init!.body as ReadableStream).text(); auth = JSON.stringify(init!.headers); return new Response("", { status: answer }); };
    const raw = new Response("hola").body!;
    await worker.email({ to: "hola@x.example", raw, rawSize: 4, setReject: (r: string) => done.push("rechazo:" + r), forward: async (to: string) => { done.push("copia:" + to); } }, env);
    return { done, got, auth };
  };
  const ok = await run(201); assert.deepEqual([ok.done, ok.got], [[], "hola"]); assert.match(ok.auth, /Bearer k.*hola@x\.example/);
  assert.deepEqual((await run(404)).done, ["rechazo:La dirección no existe"]);
  assert.deepEqual((await run(503)).done, ["copia:copia@example.test"]);
  assert.deepEqual((await run(null)).done, ["copia:copia@example.test"]);
});
