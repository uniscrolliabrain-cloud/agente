// Respuesta simulada para la demo y las mediciones. Sin red.
const PARTS = [
  "## Resumen de la semana\n\nHas cerrado **tres ventas**, la mejor fue la *auditoría* de La Laguna, y conviene llamar mañana al taller de Adeje porque espera respuesta desde el lunes.",
  "- Llamar al taller de Adeje, antes de las doce.\n- Revisar [la propuesta](https://example.com/p/1) con Marcos.\n- Enviar las cifras a la gestoría.",
  "| Cliente | Importe |\n| --- | --- |\n| Clínica | 1.200 € |\n| Taller | 640 € |\n| Peluquería | 480 € |",
  "La campaña de verano va por buen camino. Los anuncios de `Santa Cruz` funcionan mejor por la tarde, así que he movido el presupuesto a esa franja y mañana comparamos resultados.",
  "```\nrecordatorio: taller\nfecha: jueves\nhora: 10:00\n```",
  "> Sin prisa, pero sin pausa.\n\n1. Preparar las cifras\n2. Enviar el resumen",
];
export function sampleText(words: number): string {
  const out: string[] = [];
  for (let count = 0, i = 0; count < words; i++) { const part = PARTS[i % PARTS.length]; out.push(part); count += part.split(/\s+/).length; }
  return out.join("\n\n");
}
export type Pattern = "lento" | "rápido" | "a tirones" | "de golpe" | "cortado";
/** Trozos como los de un modelo: no respetan palabras ni marcas. `at` en ms desde el inicio. */
export function schedule(text: string, pattern: Pattern, seed = 7): { at: number; text: string }[] {
  let r = seed;
  const random = () => (r = (r * 16807) % 2147483647) / 2147483647;
  if (pattern === "de golpe") return [{ at: 300, text }];
  const whole = pattern === "cortado" ? text.slice(0, Math.floor(text.length / 2)) : text;
  const out: { at: number; text: string }[] = [];
  let at = 300, sent = 0, burst = 0;
  while (sent < whole.length) {
    const size = 1 + Math.floor(random() * 7);
    out.push({ at, text: whole.slice(sent, sent + size) });
    sent += size;
    if (pattern === "lento") at += size * 32;
    else if (pattern === "a tirones") { if (++burst % 45 === 0) at += 900 + random() * 1100; else at += 4; }
    else at += size * 3.3;
  }
  return out;
}
