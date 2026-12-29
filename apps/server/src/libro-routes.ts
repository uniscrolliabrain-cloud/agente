// EL_LIBRO_V1 - las ventanillas del libro: índice, buscador, página, código y ebook. Solo se lee, y no se llama a ningún modelo.
import { Hono, type Context } from "hono";
import { deParte, entrada, indice, lee, PARTES, type ParteId } from "../../../packages/domain/src/libro.ts";
import { AppError } from "./errors.ts";
import { visible, type LibroDeAgntia } from "./libro.ts";
import { epub } from "./libro-epub.ts";

type Env = { Variables: { owner: string } };
export function libroRoutes(libro: LibroDeAgntia, fundo: (c: Context<Env>) => Promise<boolean>) {
  const app = new Hono<Env>();
  const abre = async (c: Context<Env>) => { c.header("Cache-Control", "no-store"); const [a, funda] = await Promise.all([libro.abre(), fundo(c)]); if (!a) throw new AppError("El libro de esta versión no está listo.", 503); return { ...a, funda, ve: visible(funda) }; };
  const parteDe = (v: string | undefined): ParteId => { const p = PARTES.find((x) => x.id === v); if (!p) throw new AppError("Esa parte no está", 404); return p.id; };
  app.get("/", async (c) => { const { libro: l, funda, ve } = await abre(c); return c.json(indice(l, ve, funda)); });
  app.get("/parte", async (c) => { const { libro: l, ve } = await abre(c); return c.json(deParte(l, ve, parteDe(c.req.query("id")), c.req.query("grupo"))); });
  app.get("/buscar", async (c) => { const { buscador, ve } = await abre(c), q = (c.req.query("q") ?? "").slice(0, 200); return c.json({ paginas: buscador.busca(q, ve, 30).map(entrada) }); });
  app.get("/pagina", async (c) => { const { libro: l, ve, funda } = await abre(c), p = lee(l, ve, funda, c.req.query("id") ?? ""); if (!p) throw new AppError("Esa página no está", 404); return c.json(p); });
  app.get("/codigo", async (c) => {
    const { funda } = await abre(c); if (!funda) throw new AppError("Esa página no está", 404);
    const r = await libro.lineas(c.req.query("ruta") ?? "", Number(c.req.query("desde") ?? 1) || 1, 400); if (!r) throw new AppError("Ese archivo no está en el libro", 404); return c.json(r);
  });
  app.get("/epub", async (c) => {
    const { libro: l, ve, funda } = await abre(c), v = c.req.query("parte"), id = v === "todo" ? "todo" as const : parteDe(v), ps = l.paginas.filter((p) => ve(p) && (id === "todo" || p.parte === id)); if (!ps.length) throw new AppError("Esa parte no está", 404);
    const datos = epub(funda ? ps : ps.map(({ tecnico: _t, ...p }) => p), id, l.hecho);
    return c.body(new Uint8Array(datos), 200, { "Content-Type": "application/epub+zip", "Content-Disposition": `attachment; filename="libro-agntia-${id}.epub"`, "Cache-Control": "no-store" });
  });
  return app;
}
