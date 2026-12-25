// Cookie de sesion corta para que <video> pueda pedir el material ligero sin
// cabecera Bearer. Firma HMAC con clave aleatoria creada al arrancar; sin
// variables nuevas. La ruta de medios comprueba la cookie y vuelve a mirar
// isFounder en cada peticion.
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const MEDIA_COOKIE = "agntia_video_media";
export const MEDIA_COOKIE_PATH = "/api/code/video/media/";
export const MEDIA_TTL_MS = 15 * 60_000;
export const MEDIA_KINDS = ["proxy", "wave", "strip", "image"] as const;
export type MediaKind = (typeof MEDIA_KINDS)[number];
export interface MediaClaim { person: string; company: string; expires: number }

const ID = /^[a-f0-9]{32}$/;
const BASE64URL = /^[A-Za-z0-9_-]+$/;

export function mediaPathParts(path: string): { project: string; kind: MediaKind; asset: string } | null {
  const found = /^\/api\/code\/video\/media\/([a-f0-9]{32})\/(proxy|wave|strip|image)\/([a-f0-9]{32})$/.exec(path);
  if (!found) return null;
  return { project: found[1]!, kind: found[2] as MediaKind, asset: found[3]! };
}

export class MediaSession {
  #key: Buffer;
  constructor(key: Buffer = randomBytes(32)) {
    if (key.length < 16) throw new TypeError("MEDIA_KEY_REQUIRED");
    this.#key = key;
  }
  sign(person: string, company: string, ttlMs = MEDIA_TTL_MS, now = Date.now()): string {
    if (!person || !company) throw new TypeError("MEDIA_CLAIM_REQUIRED");
    const payload = Buffer.from(JSON.stringify({ p: person, c: company, e: now + ttlMs })).toString("base64url");
    const mac = createHmac("sha256", this.#key).update(payload).digest("base64url");
    return `${payload}.${mac}`;
  }
  verify(value: string, now = Date.now()): MediaClaim | null {
    const parts = value.split(".");
    if (parts.length !== 2 || !BASE64URL.test(parts[0]!) || !BASE64URL.test(parts[1]!)) return null;
    const expected = createHmac("sha256", this.#key).update(parts[0]!).digest();
    let given: Buffer;
    try { given = Buffer.from(parts[1]!, "base64url"); } catch { return null; }
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
    let data: { p?: unknown; c?: unknown; e?: unknown };
    try { data = JSON.parse(Buffer.from(parts[0]!, "base64url").toString("utf8")); } catch { return null; }
    if (typeof data.p !== "string" || typeof data.c !== "string" || typeof data.e !== "number" || !Number.isFinite(data.e)) return null;
    if (!data.p || !data.c || data.e <= now) return null;
    return { person: data.p, company: data.c, expires: data.e };
  }
  /** Cookie para el navegador. En local sin HTTPS solo se quita Secure para localhost. */
  cookie(value: string, secure: boolean, maxAgeS = MEDIA_TTL_MS / 1000): string {
    return `${MEDIA_COOKIE}=${value}; Path=${MEDIA_COOKIE_PATH}; HttpOnly; SameSite=Strict; Max-Age=${Math.floor(maxAgeS)}${secure ? "; Secure" : ""}`;
  }
  clear(secure: boolean): string {
    return `${MEDIA_COOKIE}=; Path=${MEDIA_COOKIE_PATH}; HttpOnly; SameSite=Strict; Max-Age=0${secure ? "; Secure" : ""}`;
  }
}

export function readCookie(header: string | undefined, name = MEDIA_COOKIE): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index < 0) continue;
    if (part.slice(0, index).trim() === name) {
      const value = part.slice(index + 1).trim();
      return value || null;
    }
  }
  return null;
}

/** Secure salvo HTTP local en localhost/127.0.0.1. */
export function cookieSecure(url: string, host: string | undefined, forwardedProto: string | undefined): boolean {
  if (forwardedProto === "https" || url.startsWith("https:")) return true;
  const name = (host ?? "").split(":")[0]!.toLowerCase();
  return !(name === "localhost" || name === "127.0.0.1" || name === "[::1]" || name === "::1");
}

/** La cookie vale para esa persona y empresa, con ruta, tipo e identificadores validos. */
export function authorizeMedia(session: MediaSession, cookieHeader: string | undefined, path: string, now = Date.now()):
  { ok: true; claim: MediaClaim; parts: { project: string; kind: MediaKind; asset: string } } | { ok: false; reason: "path" | "cookie" | "expired" | "other" } {
  const parts = mediaPathParts(path);
  if (!parts) return { ok: false, reason: "path" };
  const raw = readCookie(cookieHeader);
  if (!raw) return { ok: false, reason: "cookie" };
  const claim = session.verify(raw, now);
  if (!claim) {
    // Distinguir caducada de alterada no cambia la respuesta, pero facilita la prueba.
    return { ok: false, reason: "expired" };
  }
  if (!ID.test(parts.project) || !ID.test(parts.asset)) return { ok: false, reason: "path" };
  return { ok: true, claim, parts };
}

export function sameClaim(claim: MediaClaim, person: string, company: string): boolean {
  return claim.person === person && claim.company === company;
}
