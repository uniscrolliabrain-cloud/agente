// CODE_VOICE_V1 - reglas del modo manos libres.
export const SEND_AFTER_MS = 2000;
/** Chrome en Android repite cada avance como resultado final: el ultimo sustituye al que amplia. */
export function joinSpeech(parts: readonly string[]) {
  const out: string[] = [];
  for (const raw of parts) {
    const part = raw.trim();
    if (!part) continue;
    const last = out.at(-1);
    if (last && part.toLowerCase().startsWith(last.toLowerCase())) out[out.length - 1] = part;
    else out.push(part);
  }
  return out.join(" ");
}
/** Solo si es lo unico que se ha dicho: «para mañana» no es una orden. */
export function spokenCommand(text: string): "stop" | "cancel" | null {
  const said = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f.,!¡¿?]/g, "").trim();
  if (/^(?:para|parar|para ya|detente|stop)$/.test(said)) return "stop";
  return /^(?:cancela|cancelar|cancelalo|borralo)$/.test(said) ? "cancel" : null;
}
