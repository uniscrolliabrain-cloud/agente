// VIDA_V1 - guarda la vida de cada jugador en Gaming: necesidades, dinero del juego, sueños y a quién ayuda, y el bolsillo de los habitantes.
// El móvil pide y aquí se decide: el precio, el saldo y el reloj son los del servidor. Es dinero de juego; no toca cobros ni bancos.
import { Hono } from "hono";
import { type Apunte, alDiaIa, aplica, apuntaClave, bolsilloDicho, type CuentaIa, cuentaIaNueva, ECONOMIA_IA, type MundoVivo, mundoNuevo, pedidoVidaSchema, ReglaError, type Resultado, type Vida, vidaNueva, yaHecho } from "../../../packages/domain/src/vida.ts";
import type { Store } from "./db.ts";
import { withTenantRls } from "./db-rls.ts";
import { AppError } from "./errors.ts";

const VIDAS = "game-lives", LIBRO = "game-ledger", MUNDO = "game-living-world", BOLSILLOS = "game-npc-purses", FICHA = "vida";
export type ApunteGuardado = Apunte & { id: string; saldo: number; at: string };

export function vidaRoutes({ db, ahora = Date.now }: { db: Store; ahora?: () => number }) {
  const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string } } }>();
  const suya = (tenantId: string, owner: string) => `${tenantId}:${owner}`, comun = (tenantId: string) => `${tenantId}:${tenantId}`;
  /** Todo o nada: la ficha, el libro de cuentas y el mundo se guardan juntos. Si dos móviles tocan a la vez, el segundo se repite con lo nuevo. */
  const junto = async <T,>(tenantId: string, hacer: () => Promise<T | null>): Promise<T> => {
    for (let i = 0; i < 4; i++) { try { return await withTenantRls(db, tenantId, () => db.transaction(async () => { const r = await hacer(); if (r === null) throw new Otra(); return r; })); } catch (e) { if (!(e instanceof Otra)) throw e; } }
    throw new AppError("El juego va muy cargado. Prueba otra vez.", 409);
  };
  const lee = async (tenantId: string, owner: string): Promise<Vida> => {
    const k = suya(tenantId, owner), hay = await db.get<Vida>(k, VIDAS, FICHA); if (hay) return hay;
    await db.insertIfAbsent(k, VIDAS, vidaNueva(FICHA, owner, ahora())); return (await db.get<Vida>(k, VIDAS, FICHA))!;
  };
  const elMundo = async (tenantId: string): Promise<MundoVivo> => { const k = comun(tenantId), hay = await db.get<MundoVivo>(k, MUNDO, "mundo"); if (hay) return hay; await db.insertIfAbsent(k, MUNDO, mundoNuevo()); return (await db.get<MundoVivo>(k, MUNDO, "mundo"))!; };
  /** Nadie ve las claves de las peticiones ni la ficha de otra persona. */
  const muestra = ({ claves: _c, owner: _o, ...v }: Vida) => v;

  app.get("/", async (c) => {
    c.header("Cache-Control", "no-store"); const { tenantId } = c.get("ctx"), owner = c.get("owner");
    const [vida, mundo] = await junto(tenantId, async () => [await lee(tenantId, owner), await elMundo(tenantId)] as const); return c.json({ vida: muestra(vida), limpieza: mundo.limpieza, ahora: ahora() });
  });
  app.post("/", async (c) => {
    c.header("Cache-Control", "no-store"); const { tenantId } = c.get("ctx"), owner = c.get("owner"), { clave, accion } = pedidoVidaSchema.parse(await c.req.json()), k = suya(tenantId, owner);
    const r = await junto(tenantId, async () => {
      const antes = await lee(tenantId, owner), mundo = await elMundo(tenantId); if (yaHecho(antes, clave)) return { vida: antes, apuntes: [], mensaje: "", limpieza: mundo.limpieza } satisfies Resultado;
      let hecho: Resultado; try { hecho = aplica(antes, accion, ahora()); } catch (e) { if (e instanceof ReglaError) throw new AppError(e.message, 409); throw e; }
      const vida = apuntaClave(hecho.vida, clave); if (!(await db.compareAndSwap<Vida>(k, VIDAS, FICHA, { version: antes.version }, { ...vida }))) return null;
      let saldo = antes.dinero; for (const [i, a] of hecho.apuntes.entries()) { saldo += a.cuanto; await db.put<ApunteGuardado>(k, LIBRO, { id: `${String(vida.version).padStart(10, "0")}-${i}`, ...a, saldo, at: new Date(ahora()).toISOString() }); }
      let limpieza = mundo.limpieza; if (hecho.limpieza) { limpieza = Math.min(100, Math.max(0, mundo.limpieza + hecho.limpieza)); if (!(await db.compareAndSwap(comun(tenantId), MUNDO, "mundo", { version: mundo.version }, { version: mundo.version + 1, limpieza }))) return null; }
      return { ...hecho, vida, limpieza };
    });
    return c.json({ vida: muestra(r.vida), mensaje: r.mensaje, limpieza: r.limpieza, ahora: ahora(), ...("aprende" in r && r.aprende ? { aprende: r.aprende } : {}), ...("logro" in r && r.logro ? { logro: r.logro } : {}) });
  });
  /** El libro de cuentas de quien pregunta, lo último primero. */
  app.get("/cuentas", async (c) => {
    c.header("Cache-Control", "no-store"); const { tenantId } = c.get("ctx"), k = suya(tenantId, c.get("owner"));
    const l = await withTenantRls(db, tenantId, () => db.list<ApunteGuardado>(k, LIBRO, { limit: 40 })); return c.json({ apuntes: l.sort((a, b) => b.id.localeCompare(a.id)).slice(0, 25) });
  });
  /** El bolsillo de los habitantes. Se pone al día al mirarlo: no hay nada trabajando mientras nadie juega. */
  app.get("/habitantes", async (c) => {
    c.header("Cache-Control", "no-store"); const { tenantId } = c.get("ctx"), k = comun(tenantId);
    const habitantes = await junto(tenantId, async () => {
      const l = [];
      for (const [quien, e] of Object.entries(ECONOMIA_IA)) {
        const hay = await db.get<CuentaIa>(k, BOLSILLOS, `ia-${quien}`), antes = hay ?? cuentaIaNueva(quien, ahora()), cuenta = alDiaIa(antes, quien, ahora());
        if (!hay) { if (!(await db.insertIfAbsent(k, BOLSILLOS, cuenta))) return null; } else if (cuenta !== hay && !(await db.compareAndSwap(k, BOLSILLOS, hay.id, { version: hay.version }, { ...cuenta }))) return null;
        l.push({ quien, nombre: e.nombre, oficio: e.oficio, dinero: cuenta.dinero, conseguido: cuenta.conseguido, ultimos: cuenta.ultimos.slice(-4).reverse(), dicho: bolsilloDicho(cuenta, quien) });
      }
      return l;
    });
    return c.json({ habitantes });
  });
  return app;
}
class Otra extends Error {}
