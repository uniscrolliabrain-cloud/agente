// RECIBOS_DEL_CHAT_V1 - dónde va cada recibo y cuándo se avisa de que falta. Sin efectos.
/** El recibo va al final del turno que lo pidió. Si la respuesta se cortó sin texto, sale bajo el mensaje de la persona: lo hecho, hecho está. */
export function recibosTras<V extends { messageId: string }>(recibos: readonly V[], messages: readonly { id: string; role: string }[], index: number): V[] {
  const next = messages[index + 1], ask = messages.slice(0, index + 1).map((m) => m.role).lastIndexOf("user");
  return ask < 0 || (next && next.role !== "user") ? [] : recibos.filter((r) => r.messageId === messages[ask]!.id);
}
const MIRAR = /^(?:sido|estado|podido|visto|leído|mirado|encontrado|entendido|buscado|revisado|comprobado|tenido|querido|sabido|dicho|oído|consultado|preguntado|contado|explicado)$/u;
/** Si una respuesta cuenta que ha hecho algo. Solo decide si se avisa de que no hay recibo; el aviso es verdad en cualquier caso. */
export function diceHecho(texto: string): boolean {
  const s = texto.toLowerCase();
  if (/^\W*(?:hecho|listo|apuntad[oa]|anotad[oa]|guardad[oa]|cread[oa]|cambiad[oa]|enviad[oa]|borrad[oa])s?(?![\p{L}])/u.test(s)) return true;
  if (/(?<!no )(?<!\p{L})(?:ya está|está ya|queda|ha quedado)s? (?:hech|cread|apuntad|anotad|guardad|cambiad|enviad|puest|preparad)/u.test(s)) return true;
  for (const m of s.matchAll(/(?<![\p{L}])(no (?:\p{L}{1,3} ){0,2})?(?:he|hemos) (?:ya )?(\p{L}+(?:ado|ido|ído)|hecho|puesto|escrito|abierto|dicho|visto)(?![\p{L}])/gu)) if (!m[1] && !MIRAR.test(m[2]!)) return true;
  return false;
}
