// PROYECTOS_PREPARADOS_V1 - lee los proyectos ya escritos para una empresa, en clientes/<empresa>/proyectos. Solo los lee: ponerlos lo decide quien dirige, con un toque.
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

export async function proyectosPreparados(tenantId: string, raices: readonly string[]): Promise<{ clave: string; texto: string }[]> {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(tenantId)) return [];
  for (const r of raices) {
    const sitio = join(r, tenantId, "proyectos"), hay = (await readdir(sitio).catch(() => [] as string[])).filter((f) => /^[a-z0-9-]{1,60}\.md$/.test(f)).sort();
    if (hay.length) return Promise.all(hay.map(async (f) => ({ clave: f.slice(0, -3), texto: await readFile(join(sitio, f), "utf8") })));
  }
  return [];
}
