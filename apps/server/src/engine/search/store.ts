// BUSCADOR_V1 - persistencia del índice en disco (JSON comprimido). El índice
// invertido se reconstruye al cargar: es rápido y evita guardar estructuras frágiles.
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import { SearchIndex, type SearchDoc } from "./engine.ts";

export interface IndexSnapshot {
  version: 1;
  builtAt: string;
  docs: SearchDoc[];
  stats?: Record<string, number>;
}

export function searchDir(): string {
  return process.env.AGNTIA_BUSCADOR_DIR?.trim() || join(homedir(), ".agntia", "buscador");
}

export function indexPath(): string {
  return join(searchDir(), "indice.json.gz");
}

export function readSnapshot(path = indexPath()): IndexSnapshot | undefined {
  if (!existsSync(path)) return undefined;
  const data = JSON.parse(gunzipSync(readFileSync(path)).toString("utf8")) as IndexSnapshot;
  if (data.version !== 1 || !Array.isArray(data.docs)) throw new Error("Índice del buscador con formato desconocido");
  return data;
}

/** Escritura atómica: nunca deja un índice a medias si se corta el proceso. */
export function writeSnapshot(snapshot: IndexSnapshot, path = indexPath()): void {
  mkdirSync(dirname(path), { recursive: true });
  const tmp = `${path}.${process.pid}.tmp`;
  writeFileSync(tmp, gzipSync(Buffer.from(JSON.stringify(snapshot)), { level: 6 }));
  renameSync(tmp, path);
}

/** Índice cargado bajo demanda que se recarga solo cuando el rastreador escribe uno nuevo. */
export class LiveSearchIndex {
  private index?: SearchIndex;
  private mtime = 0;
  private snapshot?: IndexSnapshot;
  constructor(private readonly path = indexPath()) {}

  current(): { index: SearchIndex; builtAt?: string } | undefined {
    if (!existsSync(this.path)) return undefined;
    const m = statSync(this.path).mtimeMs;
    if (!this.index || m !== this.mtime) {
      this.snapshot = readSnapshot(this.path);
      this.index = new SearchIndex(this.snapshot?.docs ?? []);
      this.mtime = m;
    }
    return { index: this.index, builtAt: this.snapshot?.builtAt };
  }
}
