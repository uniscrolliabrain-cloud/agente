// CHAT_UX_V2_MARKDOWN - render seguro de markdown basico a nodos React.
// No usa dangerouslySetInnerHTML ni dependencias nuevas. Cubre lo que el chat
// muestra hoy en texto plano: parrafos, titulos, listas, citas, codigo, tablas,
// negrita, cursiva, codigo inline y enlaces http(s).
import type { ReactNode } from "react";


function inline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;
  let last = 0;
  let match: RegExpExecArray | null = pattern.exec(text);
  let index = 0;
  while (match) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    const key = `${keyPrefix}-i${index++}`;
    if (token.startsWith("**")) nodes.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    else if (token.startsWith("`")) nodes.push(<code key={key}>{token.slice(1, -1)}</code>);
    else if (token.startsWith("[")) {
      const link = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(token);
      if (link)
        nodes.push(
          <a key={key} href={link[2]} target="_blank" rel="noreferrer">
            {link[1]}
          </a>,
        );
      else nodes.push(token);
    } else nodes.push(<em key={key}>{token.slice(1, -1)}</em>);
    last = match.index + token.length;
    match = pattern.exec(text);
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

type Block =
  | { kind: "p"; lines: string[] }
  | { kind: "h"; level: number; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] }
  | { kind: "quote"; lines: string[] }
  | { kind: "code"; lang: string; code: string }
  | { kind: "table"; head: string[]; rows: string[][] }
  | { kind: "hr" };

function splitRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function parse(source: string): Block[] {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }
    if (line.trim().startsWith("```")) {
      const lang = line.trim().slice(3).trim();
      const code: string[] = [];
      index += 1;
      while (index < lines.length && !lines[index].trim().startsWith("```")) {
        code.push(lines[index]);
        index += 1;
      }
      index += 1;
      blocks.push({ kind: "code", lang, code: code.join("\n") });
      continue;
    }
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      blocks.push({ kind: "hr" });
      index += 1;
      continue;
    }
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      blocks.push({ kind: "h", level: heading[1].length, text: heading[2] });
      index += 1;
      continue;
    }
    if (/^\s*>\s?/.test(line)) {
      const quote: string[] = [];
      while (index < lines.length && /^\s*>\s?/.test(lines[index])) {
        quote.push(lines[index].replace(/^\s*>\s?/, ""));
        index += 1;
      }
      blocks.push({ kind: "quote", lines: quote });
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\s*[-*]\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\s*[-*]\s+/, ""));
        index += 1;
      }
      blocks.push({ kind: "ul", items });
      continue;
    }
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\s*\d+[.)]\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\s*\d+[.)]\s+/, ""));
        index += 1;
      }
      blocks.push({ kind: "ol", items });
      continue;
    }
    if (line.includes("|") && index + 1 < lines.length && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[index + 1])) {
      const head = splitRow(line);
      index += 2;
      const rows: string[][] = [];
      while (index < lines.length && lines[index].includes("|")) {
        rows.push(splitRow(lines[index]));
        index += 1;
      }
      blocks.push({ kind: "table", head, rows });
      continue;
    }
    const paragraph: string[] = [];
    while (
      index < lines.length &&
      lines[index].trim() &&
      !/^\s*(#{1,4}\s|[-*]\s|\d+[.)]\s|>|```)/.test(lines[index]) &&
      !(lines[index].includes("|") && index + 1 < lines.length && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[index + 1]))
    ) {
      paragraph.push(lines[index]);
      index += 1;
    }
    if (paragraph.length) blocks.push({ kind: "p", lines: paragraph });
  }
  return blocks;
}

function renderBlock(block: Block, key: string): ReactNode {
  switch (block.kind) {
    case "p":
      return <p key={key}>{inline(block.lines.join(" "), key)}</p>;
    case "h": {
      const Tag = (block.level === 1 ? "h3" : block.level === 2 ? "h3" : "h4") as "h3" | "h4";
      return <Tag key={key}>{inline(block.text, key)}</Tag>;
    }
    case "ul":
      return (
        <ul key={key}>
          {block.items.map((item, i) => (
            <li key={`${key}-${i}`}>{inline(item, `${key}-${i}`)}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol key={key}>
          {block.items.map((item, i) => (
            <li key={`${key}-${i}`}>{inline(item, `${key}-${i}`)}</li>
          ))}
        </ol>
      );
    case "quote":
      return (
        <blockquote key={key}>
          {block.lines.map((line) => (
            <p key={`${key}-${line}`}>{inline(line, `${key}-${line}`)}</p>
          ))}
        </blockquote>
      );
    case "code":
      return (
        <div className="cux-code" key={key}>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: un bloque de codigo con scroll debe poder recorrerse con teclado */}
          <pre tabIndex={0}>
            <code>{block.code}</code>
          </pre>
        </div>
      );
    case "table":
      return (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: la tabla con scroll debe poder recorrerse con teclado
          <section className="cux-table-wrap" key={key} aria-label="Tabla de datos" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  {block.head.map((cell) => (
                    <th key={`${key}-h-${cell}`}>{inline(cell, `${key}-h-${cell}`)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row) => (
                  <tr key={`${key}-r-${row.join("|")}`}>
                    {row.map((cell) => (
                      <td key={`${key}-c-${cell}`}>{inline(cell, `${key}-c-${cell}`)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
      );
    case "hr":
      return <hr key={key} />;
    default:
      return null;
  }
}

// CHAT_INK_V2 - lectura en directo: el mismo texto y formato, dividido en palabras
// estables. Una palabra puede llevar varios trozos («**ventas**.») y nunca se parte.
type Piece = { text: string; mark?: "strong" | "em" | "code" | "a"; href?: string };
type Word = Piece[];
export type InkBlock =
  | { kind: "p"; words: Word[] }
  | { kind: "h3"; words: Word[] }
  | { kind: "h4"; words: Word[] }
  | { kind: "ul"; items: Word[][] }
  | { kind: "ol"; items: Word[][] }
  | { kind: "quote"; items: Word[][] }
  | { kind: "table"; head: Word[][]; rows: Word[][][] }
  | { kind: "code"; code: string }
  | { kind: "hr" };

function wordsOf(text: string): Word[] {
  const pieces: Piece[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;
  let last = 0;
  for (let m = pattern.exec(text); m; m = pattern.exec(text)) {
    if (m.index > last) pieces.push({ text: text.slice(last, m.index) });
    const token = m[0];
    const link = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(token);
    if (token.startsWith("**")) pieces.push({ text: token.slice(2, -2), mark: "strong" });
    else if (token.startsWith("`")) pieces.push({ text: token.slice(1, -1), mark: "code" });
    else if (link) pieces.push({ text: link[1], mark: "a", href: link[2] });
    else pieces.push({ text: token.slice(1, -1), mark: "em" });
    last = m.index + token.length;
  }
  if (last < text.length) pieces.push({ text: text.slice(last) });
  const words: Word[] = [];
  let open: Word | null = null;
  for (const piece of pieces) {
    // El código en línea es una sola pieza aunque tenga espacios.
    for (const part of piece.mark === "code" ? [piece.text] : piece.text.split(/(\s+)/)) {
      if (!part) continue;
      if (piece.mark !== "code" && /^\s+$/.test(part)) { open = null; continue; }
      if (!open) { open = []; words.push(open); }
      open.push({ ...piece, text: part });
    }
  }
  return words;
}

/** Quita del final lo que aún está a medio llegar, para no enseñar marcas sueltas. */
export function readable(source: string, done: boolean): string {
  if (done) return source;
  let text = source.replace(/\S+$/, "");
  const lines = text.split("\n");
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  // Una tabla se enseña cuando ya se sabe que lo es.
  let from = lines.length;
  while (from > 0 && lines[from - 1].trim().startsWith("|")) from--;
  if (from < lines.length && !/^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[from + 1] ?? "")) lines.length = from;
  text = lines.join("\n").replace(/(^|\n)\s*([-*>]|#{1,4}|\d+[.)])\s*$/, "$1");
  if ((text.match(/```/g)?.length ?? 0) % 2) return text;
  const tail = text.slice(text.lastIndexOf("\n") + 1);
  if (/\[[^\]]*(\]\([^)]*)?$/.test(tail)) return text.replace(/\[[^\]\n]*(\]\([^)\n]*)?$/, "");
  // El código en línea se enseña entero, cuando ya se ha cerrado.
  if ((tail.match(/`/g)?.length ?? 0) % 2) return text.slice(0, text.lastIndexOf("`"));
  if ((tail.match(/\*\*/g)?.length ?? 0) % 2) return /\*\*\s*$/.test(tail) ? text.replace(/\*\*\s*$/, "") : `${text.trimEnd()}**`;
  return text;
}

export function inkBlocks(source: string): InkBlock[] {
  return parse(source).map((b): InkBlock => {
    switch (b.kind) {
      case "p": return { kind: "p", words: wordsOf(b.lines.join(" ")) };
      case "h": return { kind: b.level <= 2 ? "h3" : "h4", words: wordsOf(b.text) };
      case "ul": case "ol": return { kind: b.kind, items: b.items.map(wordsOf) };
      case "quote": return { kind: "quote", items: b.lines.map(wordsOf) };
      case "table": return { kind: "table", head: b.head.map(wordsOf), rows: b.rows.map((row) => row.map(wordsOf)) };
      case "code": return { kind: "code", code: b.code };
      default: return { kind: "hr" };
    }
  });
}

/** Una entrada por golpe de lectura, en orden: palabra, bloque de código o línea. */
export function inkBeats(blocks: InkBlock[]): string[] {
  const text = (w: Word) => w.map((p) => p.text).join("");
  return blocks.flatMap((b, i) => {
    const beats = b.kind === "p" || b.kind === "h3" || b.kind === "h4" ? b.words.map(text)
      : b.kind === "table" ? [...b.head, ...b.rows.flat()].flat().map(text)
      : b.kind === "code" || b.kind === "hr" ? ["\n"] : b.items.flat().map(text);
    // El cambio de párrafo es una respiración.
    if (beats.length && i < blocks.length - 1) beats[beats.length - 1] += "\n";
    return beats;
  });
}

export function InkMarkdown({ blocks, shown }: { blocks: InkBlock[]; shown: number }) {
  let beat = 0;
  const run = (words: Word[]): ReactNode[] => {
    const out: ReactNode[] = [];
    for (const word of words) {
      const at = beat++;
      if (at >= shown) continue;
      if (out.length) out.push(" ");
      out.push(
        <span className="ink-w" key={at}>
          {word.map((p, i) => {
            const key = `${at}-${i}`;
            if (p.mark === "strong") return <strong key={key}>{p.text}</strong>;
            if (p.mark === "em") return <em key={key}>{p.text}</em>;
            if (p.mark === "code") return <code key={key}>{p.text}</code>;
            if (p.mark === "a") return <a key={key} href={p.href} target="_blank" rel="noreferrer">{p.text}</a>;
            return p.text;
          })}
        </span>,
      );
    }
    return out;
  };
  return (
    <div className="cux-markdown" data-ink="live">
      {blocks.map((b, i) => {
        const key = `b${i}`;
        if (beat >= shown) return null;
        if (b.kind === "p" || b.kind === "h3" || b.kind === "h4") { const Tag = b.kind; return <Tag key={key}>{run(b.words)}</Tag>; }
        if (b.kind === "code") { beat++; return <div className="cux-code ink-b" key={key}><pre><code>{b.code}</code></pre></div>; }
        if (b.kind === "hr") { beat++; return <hr className="ink-b" key={key} />; }
        if (b.kind === "table") {
          const cells = (row: Word[][], Cell: "th" | "td") => row.map((c, n) => <Cell key={n}>{run(c)}</Cell>);
          return (
            <section className="cux-table-wrap ink-b" key={key}>
              <table>
                <thead><tr>{cells(b.head, "th")}</tr></thead>
                <tbody>{b.rows.map((row, n) => (beat < shown ? <tr className="ink-b" key={n}>{cells(row, "td")}</tr> : null))}</tbody>
              </table>
            </section>
          );
        }
        const lines = b.items.map((words, n) => {
          if (beat >= shown) return null;
          return b.kind === "quote" ? <p key={n}>{run(words)}</p> : <li className="ink-li" key={n}>{run(words)}</li>;
        });
        return b.kind === "ul" ? <ul key={key}>{lines}</ul> : b.kind === "ol" ? <ol key={key}>{lines}</ol> : <blockquote className="ink-b" key={key}>{lines}</blockquote>;
      })}
    </div>
  );
}

export default function Markdown({ text }: { text: string }) {
  return <div className="cux-markdown">{parse(text).map((block, index) => renderBlock(block, `b${index}`))}</div>;
}
