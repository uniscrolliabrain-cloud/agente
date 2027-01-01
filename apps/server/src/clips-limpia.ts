// Limpia un clip de sonido con ffmpeg: quita soplo y zumbido grave y lo deja a un volumen normal. El original no se toca.
//
// CLIPS_LIMPIOS_V1 - sin IA y sin coste. Primero se mide lo bajo que está, se sube, se quita el soplo y se iguala.
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { AppError } from "./errors.ts";

/** Lo que devuelve la limpieza: un MP3. */
export type Limpiador = (bytes: Uint8Array) => Promise<Uint8Array>;
/** Un sonido no puede abrir otros archivos ni direcciones de internet. */
const ENTRA = ["-nostdin", "-hide_banner", "-protocol_whitelist", "file", "-format_whitelist", "mp3,wav,ogg,mov,aac"], MAX_MIN = 15, ESPERA = 4 * 60_000;
let turno: Promise<unknown> = Promise.resolve();

function corre(args: string[]): Promise<string> {
  return new Promise((si, no) => {
    const p = spawn("nice", ["-n", "15", process.env.CLIPS_FFMPEG || "ffmpeg", ...args], { stdio: ["ignore", "ignore", "pipe"], env: { PATH: process.env.PATH } }), tope = setTimeout(() => p.kill("SIGKILL"), ESPERA); let dice = "";
    p.stderr.on("data", (d: Buffer) => { dice = (dice + d.toString()).slice(-20_000); }); p.on("error", (e) => { clearTimeout(tope); no(e); });
    p.on("close", (n) => { clearTimeout(tope); if (n === 0) si(dice); else no(Error("FFMPEG")); });
  });
}
export const hayLimpieza = () => corre(["-version"]).then(() => true, () => false);
const mide = (texto: string, que: string) => { const v = Number(new RegExp(`"${que}"\\s*:\\s*"(-?[\\d.]+)"`).exec(texto)?.[1] ?? NaN); return Number.isFinite(v) ? v : null; };

/** De uno en uno: el servidor tiene más cosas que hacer. */
export const limpia: Limpiador = (bytes) => {
  const hace = turno.then(async () => {
    const d = await mkdtemp(join(tmpdir(), "clip-")), entra = join(d, "entra"), sale = join(d, "sale.mp3");
    try {
      await writeFile(entra, bytes, { mode: 0o600 });
      const oye = await corre([...ENTRA, "-t", String(MAX_MIN * 60), "-i", entra, "-vn", "-af", "loudnorm=print_format=json", "-f", "null", "-"]), nivel = mide(oye, "input_i");
      if (nivel === null || nivel < -65) throw new AppError("Ese clip casi no tiene sonido. No hay nada que limpiar.", 422);
      const sube = Math.max(-12, Math.min(40, -18 - nivel)).toFixed(1);
      await corre([...ENTRA, "-y", "-t", String(MAX_MIN * 60), "-i", entra, "-map", "0:a:0", "-map_metadata", "-1", "-af", `highpass=f=35,volume=${sube}dB,afftdn=nr=12:nf=-38,loudnorm=I=-14:TP=-1.5:LRA=11`, "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "224k", sale]);
      return new Uint8Array(await readFile(sale));
    } catch (e) { if (e instanceof AppError) throw e; throw new AppError("No se ha podido limpiar ese clip. El original sigue igual.", 422); } finally { await rm(d, { recursive: true, force: true }); }
  });
  turno = hace.catch(() => undefined); return hace;
};
