// Cookie de medios: sin cookie, caducada, alterada, de otra persona, de otra empresa y ruta manipulada.
import assert from "node:assert/strict";
import { it } from "node:test";
import { MediaSession, authorizeMedia, cookieSecure, mediaPathParts, readCookie, sameClaim } from "./video-media-session.ts";

const P = "a".repeat(32), A = "b".repeat(32);
const path = `/api/code/video/media/${P}/proxy/${A}`;

it("firma y verifica persona, empresa y caducidad", () => {
  const session = new MediaSession(Buffer.alloc(32, 7));
  const token = session.sign("persona-1", "empresa-1", 60_000, 1_000_000);
  const claim = session.verify(token, 1_030_000);
  assert.deepEqual(claim, { person: "persona-1", company: "empresa-1", expires: 1_060_000 });
  const allowed = authorizeMedia(session, `otra=1; agntia_video_media=${token}`, path, 1_030_000);
  assert(allowed.ok);
  assert(sameClaim(allowed.claim, "persona-1", "empresa-1"));
});

it("rechaza sin cookie, caducada, alterada, de otra clave y con ruta manipulada", () => {
  const session = new MediaSession(Buffer.alloc(32, 7));
  const token = session.sign("persona-1", "empresa-1", 60_000, 1_000_000);
  assert.deepEqual(authorizeMedia(session, undefined, path, 1_030_000), { ok: false, reason: "cookie" });
  assert.equal(authorizeMedia(session, `agntia_video_media=${token}`, path, 1_060_000).ok, false, "caducada");
  const tampered = token.slice(0, -2) + (token.endsWith("AA") ? "BB" : "AA");
  assert.equal(authorizeMedia(session, `agntia_video_media=${tampered}`, path, 1_030_000).ok, false, "alterada");
  const other = new MediaSession(Buffer.alloc(32, 8)).sign("persona-1", "empresa-1", 60_000, 1_000_000);
  assert.equal(authorizeMedia(session, `agntia_video_media=${other}`, path, 1_030_000).ok, false, "otra clave");
  for (const bad of [
    `/api/code/video/media/${P}/proxy/../../${A}`,
    `/api/code/video/media/${P}/renders/${A}`,
    `/api/code/video/media/${P}/proxy/${A}?x=1`,
    `/api/code/video/media/article/proxy/${A}`,
    `/api/code/video/media/${P}/proxy/not-an-id`,
    `/api/code/video/media/${P}/proxy/${A}/extra`,
  ]) {
    assert.equal(mediaPathParts(bad), null, bad);
    assert.equal(authorizeMedia(session, `agntia_video_media=${token}`, bad, 1_030_000).ok, false, bad);
  }
});

it("otra persona u otra empresa no pasan la comprobación de la ruta", () => {
  const session = new MediaSession(Buffer.alloc(32, 7));
  const token = session.sign("persona-1", "empresa-1", 60_000, 1_000_000);
  const allowed = authorizeMedia(session, `agntia_video_media=${token}`, path, 1_030_000);
  assert(allowed.ok);
  assert.equal(sameClaim(allowed.claim, "persona-2", "empresa-1"), false);
  assert.equal(sameClaim(allowed.claim, "persona-1", "empresa-2"), false);
});

it("la cookie es HttpOnly, SameSite=Strict, limitada a la ruta y Secure salvo localhost HTTP", () => {
  const session = new MediaSession(Buffer.alloc(32, 7));
  const secure = session.cookie("v", true);
  assert.match(secure, /^agntia_video_media=v; Path=\/api\/code\/video\/media\/; HttpOnly; SameSite=Strict; Max-Age=900; Secure$/);
  const local = session.cookie("v", false);
  assert.doesNotMatch(local, /Secure/);
  assert.match(session.clear(true), /Max-Age=0; Secure$/);
  assert.equal(cookieSecure("https://agntiapro.com/api/code/video/media-session", "agntiapro.com", undefined), true);
  assert.equal(cookieSecure("http://localhost:3000/api", "localhost:3000", undefined), false);
  assert.equal(cookieSecure("http://127.0.0.1:8787/api", "127.0.0.1:8787", undefined), false);
  assert.equal(cookieSecure("http://antesala.agntiapro.com/api", "antesala.agntiapro.com", undefined), true);
  assert.equal(cookieSecure("http://127.0.0.1:3000", "antesala.agntiapro.com", "https"), true);
  assert.equal(readCookie("a=1; agntia_video_media=xyz; b=2"), "xyz");
});
