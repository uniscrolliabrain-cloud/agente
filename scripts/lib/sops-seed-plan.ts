// SOP_SEED_PLAN_V1 - plan de carga de recetas en una empresa que ya existe.
//
// Regla: una receta que ya existe no se pisa nunca (el fundador puede haberla
// editado en el panel). Solo se crean las que faltan. Con `--ensayo` se imprime
// el plan sin escribir nada.
import type { SOP } from "../../packages/domain/src/sop.ts";

export type PlanCargaSops = {
  crear: SOP[];
  existentes: string[];
};

export function planificarCargaSops(
  existentes: readonly { id: string }[],
  deseadas: readonly SOP[],
): PlanCargaSops {
  const hay = new Set(existentes.map((sop) => sop.id));
  const crear: SOP[] = [];
  const yaEstan: string[] = [];
  for (const sop of deseadas) {
    if (hay.has(sop.id)) yaEstan.push(sop.id);
    else crear.push(sop);
  }
  return { crear, existentes: yaEstan };
}
