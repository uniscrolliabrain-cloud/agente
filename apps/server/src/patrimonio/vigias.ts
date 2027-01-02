// VIGIAS_V1 - reloj del patrimonio: cada pocos minutos mira si entró algo nuevo en las wikis y mapas reorganizados y los rehace; dos veces al día los repasa aunque no haya nada nuevo.
import { backgroundFailure } from "../log.ts";
import { runInTenantScope } from "../tenant-scope.ts";
import { CASA } from "./nucleo.ts";
import { VIGIAS, type Vigia } from "./expedientes.ts";
import type { Patrimonio } from "./index.ts";

export interface VigilanciaDeps {
  patrimonio: Patrimonio;
  /** Las empresas que hay que mirar. */
  tenants: () => Promise<string[]>;
  /** Cada cuántos minutos mira si entró algo nuevo. Por defecto, 5. */
  minutos?: number;
  /** Cada cuántas horas repasa todo aunque no haya nada nuevo. Por defecto, 12 (dos veces al día). */
  horas?: number;
  ahora?: () => number;
}

/** Revisa los vigías de una empresa. Hay que llamarla dentro del ámbito de esa empresa. */
export async function revisaVigias(p: Patrimonio, tenantId: string, ahora = Date.now(), cadaHoras = 12) {
  const vs = await p.deps.db.list<Vigia>(CASA, VIGIAS, { limit: 1000 });
  let revisadas = 0, rehechas = 0, paradas = 0, quietas = 0, fallos = 0, programados = 0;
  for (const v of vs) {
    try {
      if (!v.owner || v.owner === "system") continue;
      const who = await p.deps.quienEs()(v.owner, tenantId);
      if (!who) { quietas++; continue; }
      const q = { owner: v.owner, tenantId, nombre: who.nombre, dirige: who.dirige };
      const r = await runInTenantScope({ tenantId, actorId: v.owner }, () => p.piezas.expedientes.vigila(q, v, ahora, cadaHoras));
      if (r === "rehecha") rehechas++; else if (r === "vista") revisadas++; else if (r === "parada") paradas++; else quietas++;
    } catch (e) { fallos++; backgroundFailure("vigía del patrimonio", e); }
  }
  // Encargos programados: cuando llega su hora, se lanzan solos y se apunta la siguiente.
  for (const prog of await p.piezas.equipo.programados(ahora)) {
    try {
      if (!prog.dueno || prog.dueno === "system") continue;
      const who = await p.deps.quienEs()(prog.dueno, tenantId);
      if (!who) continue;
      const q = { owner: prog.dueno, tenantId, nombre: who.nombre, dirige: who.dirige };
      await runInTenantScope({ tenantId, actorId: prog.dueno }, () => p.piezas.equipo.lanzaProgramado(q, prog, ahora));
      programados++;
    } catch (e) { fallos++; backgroundFailure("encargo programado", e); }
  }
  return { revisadas, rehechas, paradas, quietas, fallos, programados };
}

/** Arranca el reloj. `tenants` da las empresas; cada una se mira en su propio ámbito. */
export function startVigilancia(d: VigilanciaDeps): () => void {
  const cada = Math.max(1, d.minutos ?? 5) * 60_000, horas = Math.max(1, d.horas ?? 12), ahora = d.ahora ?? Date.now;
  let corriendo = false;
  const tick = async () => {
    if (corriendo) return;
    corriendo = true;
    try {
      for (const tenantId of await d.tenants()) {
        try {
          const r = await runInTenantScope({ tenantId, actorId: "patrimonio" }, () => revisaVigias(d.patrimonio, tenantId, ahora(), horas));
          if (r.rehechas || r.fallos) console.log(`[patrimonio] vigías de ${tenantId}: ${r.rehechas} rehechas, ${r.revisadas} vistas, ${r.fallos} fallos`);
        } catch (e) { backgroundFailure("vigías del patrimonio", e); }
      }
    } catch (e) { backgroundFailure("vigías del patrimonio", e); }
    finally { corriendo = false; }
  };
  const primera = setTimeout(() => void tick(), 15_000); primera.unref?.();
  const timer = setInterval(() => void tick(), cada); timer.unref?.();
  return () => { clearTimeout(primera); clearInterval(timer); };
}
