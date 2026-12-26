// ASISTENTE_VOZ_V1 - los dos modelos que usa el móvil para oír «hey Laia» y reconocer una voz.
//
// Son archivos públicos y sin datos de nadie: no están en el repositorio porque pesan. Se bajan una vez de su
// sitio oficial, se comprueba que son exactamente los esperados y desde entonces salen de este servidor.
import { createHash, randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, rename, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";
import { promisify } from "node:util";
import { gzip, inflateRawSync } from "node:zlib";
import { Hono } from "hono";
import { AppError } from "./errors.ts";
import { backgroundFailure } from "./log.ts";

interface Source { url: string; sha256: string; type: string; prepare(bytes: Buffer): Promise<Buffer> }
export const VOICE_MODELS: Readonly<Record<string, Source>> = {
  // Vosk, español, pequeño (Apache 2.0).
  "oido-es-0.42.tar.gz": { url: "https://alphacephei.com/vosk/models/vosk-model-small-es-0.42.zip", type: "application/gzip",
    sha256: "09b239888f633ef2f0b4e09736e3d9936acfd810bc65d53fad45261762c6511f", prepare: async (zip) => promisify(gzip)(tarFromZip(zip), { level: 6 }) },
  // CAM++ de 3D-Speaker (Apache 2.0).
  "voz-campplus-1.onnx": { url: "https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_campplus_sv_zh_en_16k-common_advanced.onnx",
    type: "application/octet-stream", sha256: "53cab20ba8f2eb2f6e2d89ecc18e88ef3222169b61b4419cbc13666744a4574b", prepare: async (bytes) => bytes },
};

function header(name: string, size: number, folder: boolean): Buffer {
  const head = Buffer.alloc(512), put = (text: string, offset: number) => head.write(text, offset, "ascii");
  head.write(name, 0, "utf8");
  put(folder ? "0000755\0" : "0000644\0", 100); put("0000000\0", 108); put("0000000\0", 116); put(size.toString(8).padStart(11, "0") + "\0", 124); put("00000000000\0", 136);
  put("        ", 148); put(folder ? "5" : "0", 156); put("ustar\0" + "00", 257);
  put([...head].reduce((sum, byte) => sum + byte, 0).toString(8).padStart(6, "0") + "\0 ", 148);
  return head;
}
/** El navegador lo espera en tar; el original viene en zip. */
export function tarFromZip(zip: Buffer): Buffer {
  let end = zip.length - 22;
  while (end >= 0 && zip.readUInt32LE(end) !== 0x06054b50) end -= 1;
  if (end < 0) throw Error("zip sin índice");
  const out: Buffer[] = [], folders = new Set<string>();
  let at = zip.readUInt32LE(end + 16);
  for (let left = zip.readUInt16LE(end + 10); left > 0; left -= 1) {
    if (zip.readUInt32LE(at) !== 0x02014b50) throw Error("índice de zip dañado");
    const method = zip.readUInt16LE(at + 10), packed = zip.readUInt32LE(at + 20), size = zip.readUInt32LE(at + 24), named = zip.readUInt16LE(at + 28), local = zip.readUInt32LE(at + 42);
    const name = zip.toString("utf8", at + 46, at + 46 + named);
    at += 46 + named + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32);
    if (name.endsWith("/")) continue;
    if (Buffer.byteLength(name) > 99 || name.startsWith("/") || name.split("/").includes("..")) throw Error("nombre no admitido en el zip");
    const from = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28), raw = zip.subarray(from, from + packed);
    const bytes = method === 0 ? raw : method === 8 ? inflateRawSync(raw, { maxOutputLength: size + 1 }) : null;
    if (!bytes || bytes.length !== size) throw Error("archivo de zip dañado");
    // Sin las carpetas escritas, el navegador las crea sin permiso para entrar en ellas.
    const parts = name.split("/").slice(0, -1);
    for (let i = 1; i <= parts.length; i += 1) { const folder = parts.slice(0, i).join("/") + "/"; if (!folders.has(folder)) { folders.add(folder); out.push(header(folder, 0, true)); } }
    out.push(header(name, size, false), bytes, Buffer.alloc((512 - (size % 512)) % 512));
  }
  return Buffer.concat([...out, Buffer.alloc(1024)]);
}

export function voiceModelRoutes(deps: { dir: string; fetch?: typeof fetch; models?: Readonly<Record<string, Source>> }) {
  const app = new Hono(), models = deps.models ?? VOICE_MODELS, working = new Map<string, Promise<string>>(), failed = new Map<string, number>();
  const ready = (name: string, source: Source): Promise<string> => {
    const path = join(deps.dir, name);
    let work = working.get(name);
    if (!work) {
      work = (async () => {
        if (await stat(path).then((s) => s.size > 0, () => false)) return path;
        // Quien pide sin parar un archivo que no se deja bajar no hace que se intente sin parar.
        if (Date.now() - (failed.get(name) ?? 0) < 60_000) throw Error("intento reciente");
        try {
          const response = await (deps.fetch ?? fetch)(source.url, { signal: AbortSignal.timeout(120_000) });
          if (!response.ok) throw Error(`descarga ${response.status}`);
          const bytes = Buffer.from(await response.arrayBuffer());
          if (createHash("sha256").update(bytes).digest("hex") !== source.sha256) throw Error("no es el archivo esperado");
          await mkdir(deps.dir, { recursive: true });
          const draft = `${path}.${randomUUID()}`;
          await writeFile(draft, await source.prepare(bytes));
          await rename(draft, path);
          return path;
        } catch (error) { failed.set(name, Date.now()); throw error; }
      })().finally(() => working.delete(name));
      working.set(name, work);
    }
    return work;
  };
  app.get("/:name", async (c) => {
    const name = c.req.param("name"), source = Object.hasOwn(models, name) ? models[name] : undefined;
    if (!source) throw new AppError("No existe", 404);
    let path: string;
    try { path = await ready(name, source); } catch (error) { backgroundFailure(`modelo de voz ${name}`, error); throw new AppError("El asistente no se ha podido descargar. Prueba en un minuto.", 503); }
    const { size } = await stat(path);
    return new Response(Readable.toWeb(createReadStream(path)) as ReadableStream, { headers: { "Content-Type": source.type, "Content-Length": String(size), "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
  });
  return app;
}
