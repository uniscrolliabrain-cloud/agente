// ESTUDIO_V1 - de los bloques a una página entera, y de un guion escrito a sus planos.
import type { Plano, Web } from "./tipos.ts";

const limpio = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const parrafos = (t: string) => t.split(/\n{2,}/).filter(Boolean).map((p) => `<p>${limpio(p).replaceAll("\n", "<br>")}</p>`).join("");
/** Solo enlaces que un visitante puede abrir sin peligro. */
export const enlaceBueno = (u: string) => /^(https?:\/\/|mailto:|tel:|#)[^\s"'<>]*$/i.test(u) ? u : "#";
const claro = (hex: string) => { const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)); return r * 0.299 + g * 0.587 + b * 0.114 > 150; };

export function paginaWeb(d: Web, foto: (medio: string) => string | undefined, letra?: string): string {
  const tinta = claro(d.fondo) ? "#1d1a22" : "#f6f3fa", sobre = claro(d.color) ? "#1d1a22" : "#ffffff";
  const cuerpo = d.bloques.map((b) => {
    const src = b.medio ? foto(b.medio) : undefined, img = src ? `<img src="${src}" alt="${limpio(b.titulo)}">` : "", boton = b.boton ? `<a class="b" href="${limpio(enlaceBueno(b.enlace))}">${limpio(b.boton)}</a>` : "", h = b.titulo ? `<h2>${limpio(b.titulo)}</h2>` : "";
    if (b.tipo === "portada") return `<header class="portada"${src ? ` style="background-image:linear-gradient(#0007,#0007),url('${src}');color:#fff"` : ""}><h1>${limpio(b.titulo)}</h1>${parrafos(b.texto)}${boton}</header>`;
    if (b.tipo === "tarjetas") return `<section>${h}${parrafos(b.texto)}<div class="t">${b.tarjetas.map((t) => `<article><h3>${limpio(t.titulo)}</h3>${parrafos(t.texto)}</article>`).join("")}</div></section>`;
    if (b.tipo === "pie") return `<footer>${limpio(b.titulo)}${parrafos(b.texto)}</footer>`;
    return `<section${b.tipo === "boton" || b.tipo === "contacto" ? ' class="c"' : ""}>${h}${img}${parrafos(b.texto)}${boton}</section>`;
  }).join("\n");
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${limpio(d.titulo)}</title>
<style>${letra ? `@font-face{font-family:"${d.letra}";src:url("${letra}") format("woff2");font-weight:400 800}` : ""}*{box-sizing:border-box}body{margin:0;background:${d.fondo};color:${tinta};font:17px/1.6 ${d.letra === "Fraunces" ? "Fraunces,Georgia,serif" : "Manrope,system-ui,sans-serif"}}h1{font-size:clamp(34px,8vw,64px);line-height:1.05;margin:0 0 16px}h2{font-size:clamp(25px,5vw,38px);line-height:1.15;margin:0 0 14px}h3{margin:0 0 6px}p{margin:0 0 14px}img{display:block;width:100%;border-radius:18px;margin:0 0 16px}section,footer{max-width:960px;margin:auto;padding:44px 20px}.portada{padding:96px 20px;text-align:center;background:${d.color};color:${sobre};background-size:cover;background-position:center}.c,footer{text-align:center}.b{display:inline-block;padding:14px 26px;border-radius:99px;background:${d.color};color:${sobre};text-decoration:none;font-weight:700}.portada .b{background:#fff;color:#1d1a22}.t{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}article{padding:20px;border-radius:18px;background:${claro(d.fondo) ? "#0000000a" : "#ffffff14"}}footer{opacity:.75;font-size:15px}</style></head>
<body>
${cuerpo}
</body></html>`;
}

const CAMARAS: [RegExp, string][] = [[/detalle|manos|ojos/i, "Detalle"], [/primer plano|cara|sonr[ií]e|mira a/i, "Primer plano"], [/desde arriba|dron|a[eé]reo/i, "Desde arriba"], [/anda|corre|camina|sigue/i, "Seguimiento"], [/calle|paisaje|ciudad|playa|exterior|ext\./i, "General"]];
const pal = (t: string) => t.split(/\s+/).filter(Boolean).length;
/** Reparte un guion en planos: cada frase de acción es uno, y lo que se dice va con el plano de antes. */
export function planosDe(texto: string): Omit<Plano, "id">[] {
  const sale: Omit<Plano, "id">[] = []; let escena = "";
  for (const linea of texto.split("\n").map((l) => l.trim()).filter(Boolean)) {
    if (/^(INT|EXT|ESCENA)\b/i.test(linea) || /^#/.test(linea)) { escena = linea.replace(/^#+\s*/, "").slice(0, 80); continue; }
    const dice = /^([A-ZÁÉÍÓÚÑ][\wÁÉÍÓÚÑáéíóúñ ]{0,24}):\s*(.+)$/.exec(linea) ?? /^([—–-])\s*(.+)$/.exec(linea);
    if (dice) {
      const ultimo = sale.at(-1), frase = dice[2]!.slice(0, 600);
      if (ultimo && !ultimo.dialogo) { ultimo.dialogo = frase; ultimo.segundos = Math.min(20, Math.max(ultimo.segundos, Math.ceil(pal(frase) / 2.5) + 1)); }
      else sale.push({ titulo: escena || `Plano ${sale.length + 1}`, accion: /^[—–-]$/.test(dice[1]!) ? "" : `Habla ${dice[1]}`, dialogo: frase, segundos: Math.min(20, Math.max(2, Math.ceil(pal(frase) / 2.5) + 1)), camara: "Primer plano", medio: null });
      continue;
    }
    for (const frase of linea.match(/[^.!?…]+[.!?…]*/g) ?? [linea]) {
      const accion = frase.trim(); if (pal(accion) < 1) continue;
      sale.push({ titulo: escena || `Plano ${sale.length + 1}`, accion: accion.slice(0, 600), dialogo: "", segundos: Math.min(12, Math.max(2, Math.round(pal(accion) / 3))), camara: CAMARAS.find(([r]) => r.test(escena + " " + accion))?.[1] ?? "Medio", medio: null });
    }
  }
  return sale.slice(0, 120);
}
