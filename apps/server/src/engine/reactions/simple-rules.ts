// REACCIONES_SENCILLAS_V1 - lo que conviene hacer cuando algo cambia en la empresa. Cada regla propone una sola vez por ficha. La
// empresa puede apagar una guardando otra regla con el mismo id y `enabled: false`. {nombre} es el de la ficha.
import type { ReactionDefinition } from "../../../../../packages/domain/src/reaction.ts";

const NADA_SALE = "Déjalo todo preparado para revisar: no envíes, publiques ni pagues nada.";
const rule = (id: string, modulo: string, estado: string, title: string, reason: string, prompt: string) =>
  ({ id: `sencilla-${id}`, name: title, trigger: { eventType: "ficha.changed", filter: { modulo, estado } }, title, reason, prompt: `${prompt} ${NADA_SALE}` });
const RULES = [
  rule("cliente-nuevo", "clientes", "Cliente", "Preparar el arranque de {nombre}", "Ya es cliente.", "{nombre} ya es cliente. Mira su ficha y lo hablado, y prepara los primeros pasos: qué se le prometió, qué falta por pedirle y un mensaje de bienvenida."),
  rule("contrato-firmado", "contratos", "Firmado", "Preparar lo que sigue al contrato {nombre}", "El contrato está firmado.", "El contrato {nombre} está firmado. Saca de él fechas, importes y compromisos, y prepara la lista de lo que hay que hacer y cuándo."),
  rule("cobro-reclamado", "cobros", "Reclamado", "Preparar el seguimiento del cobro {nombre}", "El cobro está reclamado.", "El cobro {nombre} está reclamado. Mira la ficha y prepara un recordatorio amable y la fecha del siguiente aviso."),
  rule("candidatura-elegida", "seleccion", "Elegida", "Preparar la llegada de {nombre}", "Es la candidatura elegida.", "{nombre} es la candidatura elegida. Prepara la lista de su llegada: papeles, accesos y primer día."),
];
export const simpleRules = (tenantId: string): ReactionDefinition[] => RULES.map((r) => ({ id: r.id, tenantId, name: r.name, enabled: true, trigger: r.trigger,
  actions: [{ kind: "create_task", params: { title: r.title, reason: r.reason, prompt: r.prompt } }], targets: [], createdAt: "2026-12-26T00:00:00.000Z" }));
