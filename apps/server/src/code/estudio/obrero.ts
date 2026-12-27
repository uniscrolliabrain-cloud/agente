// ESTUDIO_V1 - programa aparte que pinta y mezcla. Si se atasca se mata sin tocar el chat ni el terminal.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { aWav, creaMusica, creaSonido, HZ, type Onda } from "../../../../../packages/domain/src/estudio/audio.ts";
import { marcoPizarra, pintaImagen, pintaMotion, pintaPizarra, pintaPlano, type Foto, type Lienzo } from "../../../../../packages/domain/src/estudio/pinta.ts";
import type { Guion, Imagen, Motion, Musica, Pizarra, Sonido } from "../../../../../packages/domain/src/estudio/tipos.ts";

export type Faena = ({ tarea: "motion"; datos: Motion } | { tarea: "imagen"; datos: Imagen; jpg: boolean } | { tarea: "musica"; datos: Musica } | { tarea: "sonido"; datos: Sonido; mp3: boolean } | { tarea: "pizarra"; datos: Pizarra } | { tarea: "guion"; datos: Guion }) & { fotos: Record<string, string>; ondas: Record<string, string>; sale: string };
interface Tela { getContext(t: "2d"): Lienzo; toBuffer(m: string, q?: number): Buffer; data(): Buffer }
interface Pinceles { createCanvas(w: number, h: number): Tela; loadImage(r: string): Promise<Foto>; GlobalFonts: { registerFromPath(r: string, n: string): unknown } }

function ffmpeg(args: string[], entra = false) {
  const p = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: [entra ? "pipe" : "ignore", "pipe", "pipe"] });
  let falla = ""; p.stderr!.on("data", (b: Buffer) => { falla = (falla + b).slice(-500); });
  const fin = new Promise<void>((bien, mal) => { p.once("error", mal); p.once("close", (c) => c === 0 ? bien() : mal(Error(falla || "ffmpeg"))); });
  return { p, fin };
}
async function onda(ruta: string): Promise<Onda> {
  const { p, fin } = ffmpeg(["-i", ruta, "-vn", "-t", "900", "-f", "f32le", "-ac", "2", "-ar", String(HZ), "-"]), trozos: Buffer[] = [];
  p.stdout!.on("data", (b: Buffer) => trozos.push(b)); await fin;
  const b = Buffer.concat(trozos), n = Math.floor(b.length / 8), a = new Float32Array(n), d = new Float32Array(n);
  for (let i = 0; i < n; i++) { a[i] = b.readFloatLE(i * 8); d[i] = b.readFloatLE(i * 8 + 4); }
  return [a, d];
}
async function pinceles(): Promise<Pinceles> {
  const modulo = "@napi-rs/canvas", c = await import(modulo) as Pinceles;
  for (const n of ["Manrope", "Fraunces"]) c.GlobalFonts.registerFromPath(fileURLToPath(new URL(`./taller/letras/${n.toLowerCase()}.woff2`, import.meta.url)), n);
  return c;
}
async function pelicula(sale: string, W: number, H: number, fps: number, total: number, musica: string | null, cuadro: (i: number) => Buffer) {
  const { p, fin } = ffmpeg(["-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W}x${H}`, "-r", String(fps), "-i", "-", ...(musica ? ["-stream_loop", "-1", "-i", musica] : ["-f", "lavfi", "-i", `anullsrc=r=${HZ}:cl=stereo`]),
    "-map", "0:v", "-map", "1:a", "-t", String(total / fps), "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-threads", "3", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", sale], true);
  p.stdin!.on("error", () => undefined);
  for (let i = 0; i < total; i++) if (!p.stdin!.write(cuadro(i))) await Promise.race([once(p.stdin!, "drain"), fin]);
  p.stdin!.end(); await fin;
}

async function trabaja() {
  const f = JSON.parse(await readFile(process.argv[2]!, "utf8")) as Faena;
  if (f.tarea === "musica" || f.tarea === "sonido") {
    const ondas = new Map<string, Onda>(); for (const [id, ruta] of Object.entries(f.ondas)) ondas.set(id, await onda(ruta));
    const wav = aWav(f.tarea === "musica" ? creaMusica(f.datos, (m) => ondas.get(m)) : creaSonido(f.datos, (m) => ondas.get(m)));
    if (f.tarea === "sonido" && f.mp3) { await writeFile(f.sale + ".wav", wav); await ffmpeg(["-i", f.sale + ".wav", "-c:a", "libmp3lame", "-q:a", "2", f.sale]).fin; } else await writeFile(f.sale, wav);
  } else {
    const c = await pinceles(), hechas = new Map<string, Foto>(); for (const [id, ruta] of Object.entries(f.fotos)) hechas.set(id, await c.loadImage(ruta));
    const fotos = (m: string) => hechas.get(m);
    if (f.tarea === "motion") {
      const d = f.datos, tela = c.createCanvas(d.ancho, d.alto), l = tela.getContext("2d");
      await pelicula(f.sale, d.ancho, d.alto, d.fps, Math.round(d.duracion * d.fps), d.musica ? f.ondas[d.musica] ?? null : null, (i) => { pintaMotion(l, d, i / d.fps, fotos); return Buffer.from(tela.data()); });
    } else if (f.tarea === "guion") {
      const [W, H] = f.datos.formato === "vertical" ? [720, 1280] : [1280, 720], tela = c.createCanvas(W, H), l = tela.getContext("2d"), fps = 10, cuadros: Buffer[] = [], cual: number[] = [];
      f.datos.planos.forEach((p, k) => { pintaPlano(l, p, k + 1, W, H, fotos); cuadros.push(Buffer.from(tela.data())); for (let i = 0; i < Math.round(p.segundos * fps); i++) cual.push(k); });
      await pelicula(f.sale, W, H, fps, cual.length, null, (i) => cuadros[cual[i]!]!);
    } else {
      const m = f.tarea === "pizarra" ? marcoPizarra(f.datos) : { w: f.datos.ancho, h: f.datos.alto }, k = Math.min(1, 6000 / Math.max(m.w, m.h)), tela = c.createCanvas(Math.round(m.w * k), Math.round(m.h * k)), l = tela.getContext("2d"); l.scale(k, k);
      if (f.tarea === "pizarra") pintaPizarra(l, f.datos, fotos); else pintaImagen(l, f.datos, fotos);
      await writeFile(f.sale, f.tarea === "imagen" && f.jpg ? tela.toBuffer("image/jpeg", 90) : tela.toBuffer("image/png"));
    }
  }
}
trabaja().catch((e: unknown) => { console.error("Error: " + (e instanceof Error ? e.message : "ha fallado")); process.exit(1); });
