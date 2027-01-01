// EL_LIBRO_V1 - pinta el texto de una página: títulos, listas, tablas, código y enlaces a otras páginas. Nunca mete HTML.
import type { ReactNode } from "react";

import { txt } from "../../i18n";
type Ir = (id: string) => void;
function fino(s: string, ir: Ir): ReactNode[] {
  return s.split(/(\[\[[^|\]]+\|[^\]]*\]\]|`[^`]+`|\*\*[^*]+\*\*)/g).map((t, i) => {
    const l = /^\[\[([^|\]]+)\|([^\]]*)\]\]$/.exec(t); if (l) return <button key={i} type="button" className="lb-link" onClick={() => ir(l[1]!)}>{l[2]}</button>;
    if (/^`[^`]+`$/.test(t)) return <code key={i}>{t.slice(1, -1)}</code>;
    if (/^\*\*[^*]+\*\*$/.test(t)) return <strong key={i}>{t.slice(2, -2)}</strong>;
    return t;
  });
}
const CORTE = /^(\s*```|#{1,6}\s|\s*[-*]\s|\s*\d+\.\s|\||>|\s*([-*_])\2{2,}\s*$)/;
export function Texto({ texto, ir }: { texto: string; ir: Ir }) {
  const ls = texto.split("\n"), out: ReactNode[] = [];
  for (let i = 0; i < ls.length;) {
    const l = ls[i]!, k = i, junta = (re: RegExp) => { const q: string[] = []; while (i < ls.length && re.test(ls[i]!)) q.push(ls[i++]!); return q; };
    if (/^\s*```/.test(l)) { i++; const q: string[] = []; while (i < ls.length && !/^\s*```/.test(ls[i]!)) q.push(ls[i++]!); i++; out.push(<pre key={k}>{q.join("\n")}</pre>); }
    else if (/^#{1,6}\s/.test(l)) { i++; const t = fino(l.replace(/^#+\s*/, ""), ir); out.push(/^##?\s/.test(l) ? <h3 key={k}>{t}</h3> : <h4 key={k}>{t}</h4>); }
    else if (/^\s*([-*_])\1{2,}\s*$/.test(l)) { i++; out.push(<hr key={k} />); }
    else if (/^\s*[-*]\s/.test(l)) out.push(<Larga key={k} de={junta(/^\s*[-*]\s/).map((q) => fino(q.replace(/^\s*[-*]\s+(?:\[[ x]\]\s*)?/, ""), ir))} />);
    else if (/^\s*\d+\.\s/.test(l)) out.push(<ol key={k} start={Number(/\d+/.exec(l)![0])}>{junta(/^\s*\d+\.\s/).map((q, n) => <li key={n}>{fino(q.replace(/^\s*\d+\.\s+/, ""), ir)}</li>)}</ol>);
    else if (/^\|/.test(l)) { const [cab, ...filas] = junta(/^\|/).filter((q) => !/^\|[\s:|-]+\|?$/.test(q)).map((q) => q.replace(/^\||\|\s*$/g, "").split("|")); if (cab) out.push(<div key={k} className="lb-tabla" tabIndex={0} role="group" aria-label={txt("Tabla")}><table><thead><tr>{cab.map((c, n) => <th key={n}>{fino(c.trim(), ir)}</th>)}</tr></thead><tbody>{filas.map((f, m) => <tr key={m}>{f.map((c, n) => <td key={n}>{fino(c.trim(), ir)}</td>)}</tr>)}</tbody></table></div>); }
    else if (/^>/.test(l)) out.push(<blockquote key={k}>{fino(junta(/^>/).map((q) => q.replace(/^>\s?/, "")).join(" "), ir)}</blockquote>);
    else if (!l.trim()) i++;
    else { const q = [l]; i++; while (i < ls.length && ls[i]!.trim() && !CORTE.test(ls[i]!)) q.push(ls[i++]!); out.push(<p key={k}>{fino(q.join(" "), ir)}</p>); }
  }
  return <div className="lb-texto">{out}</div>;
}
/** Una lista larga enseña el principio; el resto se abre. */
function Larga({ de }: { de: ReactNode[][] }) {
  const li = (x: ReactNode[], i: number) => <li key={i}>{x}</li>;
  if (de.length <= 40) return <ul>{de.map(li)}</ul>;
  return <><ul>{de.slice(0, 30).map(li)}</ul><details><summary>{txt("Ver")}{" "}{de.length - 30} {" "}{txt("más")}</summary><ul>{de.slice(30).map(li)}</ul></details></>;
}
