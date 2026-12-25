// CORREO_V1 - texto con formato mínimo. Solo pasan negrita, cursiva, listas y saltos: nada con atributos.
const KEEP = new Set(["B", "STRONG", "I", "EM", "UL", "OL", "LI", "BR", "DIV", "P"]), RICH = /<(?:b|strong|i|em|ul|ol)>/i;
const escape = (v: string) => v.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);

export function clean(html: string): string {
  const walk = (node: Node): string => {
    if (node.nodeType === 3) return escape(node.textContent ?? "");
    if (node.nodeType !== 1 || ["SCRIPT", "STYLE", "TEMPLATE", "NOSCRIPT", "IFRAME"].includes((node as Element).tagName)) return "";
    const inside = [...node.childNodes].map(walk).join(""), tag = (node as Element).tagName;
    return !KEEP.has(tag) ? inside : tag === "BR" ? "<br>" : `<${tag.toLowerCase()}>${inside}</${tag.toLowerCase()}>`;
  };
  return [...new DOMParser().parseFromString(html, "text/html").body.childNodes].map(walk).join("");
}
export const fromText = (text: string) => text.split("\n").map((l) => `<div>${escape(l) || "<br>"}</div>`).join("");
/** El formato solo viaja si lo hay; si no, el correo es texto normal. */
export const richOrNothing = (html: string) => { const safe = clean(html); return RICH.test(safe) ? safe : ""; };
/** Lo escrito en el campo «Para», si es una dirección. Admite «Nombre <direccion>». */
export function addressIn(text: string): string | null {
  const v = (/<([^<>]+)>\s*$/.exec(text)?.[1] ?? text).trim().toLowerCase();
  return /^[a-z0-9](?:[a-z0-9._+-]*[a-z0-9])?@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(v) && v.length <= 254 ? v : null;
}
/** Hora de aquí para un campo de fecha. */
export const localInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
