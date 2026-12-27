// INTERRUPTOR_ANTESALA_V1 - encender o apagar la antesala desde Ajustes. Solo quien fundó la empresa.
//
// La app no manda en el servidor: deja escrito «1» o «0» y un servicio aparte hace el cambio. Leerlo es público, porque
// GitHub lo consulta para saber si los cambios van directos a main; solo dice si está encendida.
import { existsSync, readFileSync } from "node:fs";
import { rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Hono } from "hono";
import { z } from "zod";
import { AppError } from "./errors.ts";

/** Sin el archivo, este servidor no tiene interruptor y la antesala cuenta como encendida. */
export function interruptor(dataDir: string) {
  const file = join(dataDir, "antesala-interruptor");
  return {
    lee(): { hay: boolean; encendida: boolean } {
      try { return existsSync(file) ? { hay: true, encendida: readFileSync(file, "utf8").trim() !== "0" } : { hay: false, encendida: true }; }
      catch { return { hay: false, encendida: true }; }
    },
    async pon(encendida: boolean) { const next = `${file}.nuevo`; await writeFile(next, encendida ? "1\n" : "0\n", { mode: 0o600 }); await rename(next, file); },
  };
}

export function antesalaRoutes(llave: ReturnType<typeof interruptor>, puede: (c: { tenantId: string; owner: string; persona: boolean }) => Promise<boolean>) {
  const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string; owner: string; actor: { kind: string; userId?: string } } } }>();
  app.put("/", async (c) => {
    const ctx = c.get("ctx"), owner = c.get("owner");
    if (!await puede({ tenantId: ctx.tenantId, owner, persona: ctx.actor.kind === "human" && ctx.actor.userId === owner })) throw new AppError("Esto solo lo cambia quien fundó la empresa", 403);
    const input = z.strictObject({ encendida: z.boolean() }).safeParse(await c.req.json().catch(() => null));
    if (!input.success) throw new AppError("Di si va encendida o apagada", 422);
    if (!llave.lee().hay) throw new AppError("Este servidor no tiene antesala", 404);
    await llave.pon(input.data.encendida);
    return c.json(llave.lee());
  });
  return app;
}
