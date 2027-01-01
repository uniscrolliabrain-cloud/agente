// APPS_QUE_CUENTAN_V1 - lo que un agente hace en cualquier app queda en el diario, con su nombre, y de ahí pasa a su memoria.
//
// Se apunta justo después de hacerlo. Si el apunte falla, lo hecho sigue hecho: se registra el fallo y no se le dice a la persona que no salió.
import type { EventBus } from "./engine/events/bus.ts";
import { backgroundFailure } from "./log.ts";
import { alRecibo } from "./recibos.ts";
import { currentTenantScope } from "./tenant-scope.ts";

export type LoHizo = (hecho: { app: string; agente: string; que: string; id?: string }) => Promise<void>;
export const loHizo = (bus: Pick<EventBus, "emit">, owner: string): LoHizo => async (hecho) => {
  alRecibo(hecho); // RECIBOS_DEL_CHAT_V1
  const tenantId = currentTenantScope()?.tenantId; if (!tenantId) return;
  try { await bus.emit(owner, "agent.did", { kind: "system", id: "apps" }, { ...hecho, que: hecho.que.slice(0, 400) }, { tenantId }); }
  catch (error) { backgroundFailure("apuntar lo hecho", error); }
};
