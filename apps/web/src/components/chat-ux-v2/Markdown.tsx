// CHAT_UX_V2_MARKDOWN - render seguro de markdown basico a nodos React.
// No usa dangerouslySetInnerHTML ni dependencias nuevas. Cubre lo que el chat
// muestra hoy en texto plano: parrafos, titulos, listas, citas, codigo, tablas,
// negrita, cursiva, codigo inline y enlaces http(s).
import { memo, type ReactNode, useState } from "react";


import { txt } from "../../i18n";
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
  | { kind: "ol"; items: string[]; start: number }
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

/** Una lista sigue siendo la misma aunque el modelo deje líneas en blanco o parta un punto en dos líneas. */
function listAt(lines: string[], from: number, mark: RegExp): { items: string[]; next: number } {
  const items: string[] = [];
  let index = from;
  while (index < lines.length) {
    const line = lines[index];
    if (mark.test(line)) items.push(line.replace(mark, ""));
    else if (!line.trim()) {
      let ahead = index;
      while (ahead < lines.length && !lines[ahead].trim()) ahead += 1;
      if (ahead >= lines.length || !mark.test(lines[ahead])) break;
      index = ahead;
      continue;
    } else if (/^\s{2,}\S/.test(line) && !/^\s*([-*•]\s|\d+[.)]\s|>|```|\|)/.test(line)) items[items.length - 1] += ` ${line.trim()}`;
    else break;
    index += 1;
  }
  return { items, next: index };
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
    if (/^\s*[-*•]\s+/.test(line)) {
      const { items, next } = listAt(lines, index, /^\s*[-*•]\s+/);
      blocks.push({ kind: "ul", items });
      index = next;
      continue;
    }
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const { items, next } = listAt(lines, index, /^\s*\d+[.)]\s+/);
      // El número es el que se escribió: tras un párrafo o una sublista no vuelve a empezar en 1.
      blocks.push({ kind: "ol", items, start: Number.parseInt(line.trim(), 10) || 1 });
      index = next;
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
      !/^\s*(#{1,4}\s|[-*•]\s|\d+[.)]\s|>|```)/.test(lines[index]) &&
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
        <ol key={key} start={block.start}>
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
          <section className="cux-table-wrap" key={key} aria-label={txt("Tabla de datos")} tabIndex={0}>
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

// CHAT_FLOW_V1 - lectura en directo: el mismo texto y formato, dividido en palabras
// estables. Una palabra puede llevar varios trozos («**ventas**.») y nunca se parte.
// El código y las tablas avanzan por líneas.
type Piece = { text: string; mark?: "strong" | "em" | "code" | "a"; href?: string; tight?: true };
type Word = Piece[];
type InkShape =
  | { kind: "p" | "h3" | "h4"; words: Word[] }
  | { kind: "ul" | "ol" | "quote"; items: Word[][]; start?: number }
  | { kind: "table"; head: Word[][]; rows: Word[][][] }
  | { kind: "code"; lines: string[] }
  | { kind: "hr" };
/** `beats`: una entrada por golpe de lectura (palabra o línea). */
export type InkBlock = InkShape & { beats: string[] };

/** Escrituras sin espacios entre palabras. */
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}]/u;
const segmenter = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(undefined, { granularity: "word" }) : null;
function split(chunk: string): string[] {
  if (!segmenter || !UNSPACED.test(chunk)) return [chunk];
  const out: string[] = [];
  for (const { segment, isWordLike } of segmenter.segment(chunk)) {
    if (isWordLike || !out.length) out.push(segment);
    else out[out.length - 1] += segment;
  }
  return out;
}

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
      const [first, ...rest] = piece.mark === "code" ? [part] : split(part);
      if (!open) { open = []; words.push(open); }
      open.push({ ...piece, text: first });
      for (const next of rest) { open = [{ ...piece, text: next, tight: true }]; words.push(open); }
    }
  }
  return words;
}

const odd = (text: string, mark: RegExp) => (text.match(mark)?.length ?? 0) % 2 === 1;

/** Quita del final lo que aún está a medio llegar, para no enseñar marcas sueltas. */
export function readable(source: string, done: boolean): string {
  if (done) return source;
  // Dentro de un bloque de código solo cuentan las líneas completas.
  const complete = source.slice(0, Math.max(0, source.lastIndexOf("\n")));
  if (odd(complete, /```/g)) return complete;
  let text = source.replace(/\S+$/, (tail) => (UNSPACED.test(tail) ? split(tail).slice(0, -1).join("") : ""));
  const lines = text.split("\n");
  // Una fila de tabla se enseña entera.
  if (lines[lines.length - 1].trim().startsWith("|") && !source.endsWith("\n")) lines.pop();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  // Una tabla se enseña cuando ya se sabe que lo es.
  let from = lines.length;
  while (from > 0 && lines[from - 1].trim().startsWith("|")) from--;
  if (from < lines.length && !/^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[from + 1] ?? "")) lines.length = from;
  text = lines.join("\n").replace(/(^|\n)\s*([-*>]|#{1,4}|\d+[.)])\s*$/, "$1");
  if (odd(text, /```/g)) return text;
  const tail = text.slice(text.lastIndexOf("\n") + 1);
  if (tail.trim().startsWith("```")) return text;
  if (/\[[^\]]*(\]\([^)]*)?$/.test(tail)) return text.replace(/\[[^\]\n]*(\]\([^)\n]*)?$/, "");
  // El código en línea se enseña entero, cuando ya se ha cerrado.
  if (odd(tail, /`/g)) return text.slice(0, text.lastIndexOf("`"));
  if (odd(tail, /\*\*/g)) return /\*\*\s*$/.test(tail) ? text.replace(/\*\*\s*$/, "") : `${text.trimEnd()}**`;
  return text;
}

function shape(b: Block): InkShape {
  switch (b.kind) {
    case "p": return { kind: "p", words: wordsOf(b.lines.join(" ")) };
    case "h": return { kind: b.level <= 2 ? "h3" : "h4", words: wordsOf(b.text) };
    case "ul": case "ol": return { kind: b.kind, items: b.items.map(wordsOf), ...(b.kind === "ol" ? { start: b.start } : {}) };
    case "quote": return { kind: "quote", items: b.lines.map(wordsOf) };
    case "table": return { kind: "table", head: b.head.map(wordsOf), rows: b.rows.map((row) => row.map(wordsOf)) };
    case "code": return { kind: "code", lines: b.code.split("\n") };
    default: return { kind: "hr" };
  }
}
function beatsOf(b: InkShape): string[] {
  const text = (w: Word) => w.map((p) => p.text).join("");
  const beats = "words" in b ? b.words.map(text) : "items" in b ? b.items.flat().map(text)
    : b.kind === "table" ? ["", ...b.rows.map(() => "")] : b.kind === "code" ? b.lines.map(() => "") : [""];
  // El cambio de párrafo es una respiración.
  if (beats.length) beats[beats.length - 1] += "\n";
  return beats;
}

/** Con `cache`, un bloque que no ha cambiado conserva su identidad y no se vuelve a pintar. */
export function inkBlocks(source: string, cache?: Map<string, InkBlock>): InkBlock[] {
  return parse(source).map((raw) => {
    const key = cache && JSON.stringify(raw);
    const known = key && cache.get(key);
    if (known) return known;
    const made = shape(raw);
    const block: InkBlock = { ...made, beats: beatsOf(made) };
    if (key) cache.set(key, block);
    return block;
  });
}
export function inkBeats(blocks: InkBlock[]): string[] {
  return blocks.flatMap((b) => b.beats);
}

const sameWord = (a: Word, b: Word) => a.length === b.length && a.every((p, i) => p.text === b[i].text && p.mark === b[i].mark && p.href === b[i].href);
/** Una palabra pintada no se vuelve a tocar: ni cambia ni repite su entrada. */
const InkWord = memo(function InkWord({ word, fade }: { word: Word; fade: boolean }) {
  return (
    <span className={fade ? "ink-w" : undefined}>
      {word.map((p, i) => {
        const key = `${i}`;
        if (p.mark === "strong") return <strong key={key}>{p.text}</strong>;
        if (p.mark === "em") return <em key={key}>{p.text}</em>;
        if (p.mark === "code") return <code key={key}>{p.text}</code>;
        if (p.mark === "a") return <a key={key} href={p.href} target="_blank" rel="noreferrer">{p.text}</a>;
        return p.text;
      })}
    </span>
  );
}, (a, b) => sameWord(a.word, b.word));
const InkLine = memo(function InkLine({ text, fade }: { text: string; fade: boolean }) {
  return <span className={fade ? "ink-l" : undefined}>{text}</span>;
}, (a, b) => a.text === b.text);

interface InkProps { block: InkBlock; shown: number; instant: number }
const InkBlockView = memo(function InkBlockView({ block: b, shown, instant }: InkProps) {
  // Lo que ya estaba entero al montarse no se anima, ni se anima después.
  const [fade] = useState(() => instant < 1);
  const run = (words: Word[], start = 0): ReactNode[] => {
    const out: ReactNode[] = [];
    for (let i = 0; i < words.length && start + i < shown; i++) {
      if (i && !words[i][0].tight) out.push(" ");
      out.push(<InkWord key={i} word={words[i]} fade={start + i >= instant} />);
    }
    return out;
  };
  const cell = (words: Word[]) => words.flatMap((w, i) => [i && !w[0].tight ? " " : "", <InkWord key={`${i}`} word={w} fade={false} />]);
  if ("words" in b) { const Tag = b.kind; return <Tag>{run(b.words)}</Tag>; }
  if (b.kind === "hr") return <hr className={fade ? "ink-b" : undefined} />;
  if (b.kind === "code") return (
    <div className={fade ? "cux-code ink-b" : "cux-code"}><pre><code>
      {b.lines.slice(0, shown).map((line, i) => <InkLine key={`${i}`} text={i ? `\n${line}` : line} fade={i >= instant} />)}
    </code></pre></div>
  );
  if (b.kind === "table") return (
    <section className={fade ? "cux-table-wrap ink-b" : "cux-table-wrap"}>
      <table>
        <thead><tr>{b.head.map((c, i) => <th key={`${i}`}>{cell(c)}</th>)}</tr></thead>
        <tbody>{b.rows.slice(0, shown - 1).map((row, n) => <InkRow key={`${n}`} row={row} fade={n + 1 >= instant} cell={cell} />)}</tbody>
      </table>
    </section>
  );
  let start = 0;
  const lines = b.items.map((words, n) => {
    const at = start;
    start += words.length;
    if (at >= shown) return null;
    return b.kind === "quote" ? <p key={`${n}`}>{run(words, at)}</p> : <li key={`${n}`}>{run(words, at)}</li>;
  });
  return b.kind === "ul" ? <ul>{lines}</ul> : b.kind === "ol" ? <ol start={b.start}>{lines}</ol> : <blockquote>{lines}</blockquote>;
}, (a, b) => a.block === b.block && a.shown === b.shown);
function InkRow({ row, fade, cell }: { row: Word[][]; fade: boolean; cell: (words: Word[]) => ReactNode }) {
  const [enter] = useState(fade);
  return <tr className={enter ? "ink-b" : undefined}>{row.map((c, i) => <td key={`${i}`}>{cell(c)}</td>)}</tr>;
}

export function InkMarkdown({ blocks, shown, instant = 0 }: { blocks: InkBlock[]; shown: number; instant?: number }) {
  let start = 0;
  return (
    <div className="cux-markdown" data-ink="live">
      {blocks.map((block, i) => {
        const at = start, size = block.beats.length;
        start += size;
        if (at >= shown) return null;
        return <InkBlockView key={`b${i}`} block={block} shown={Math.min(size, shown - at)} instant={Math.max(0, Math.min(size, instant - at))} />;
      })}
    </div>
  );
}

export default memo(function Markdown({ text }: { text: string }) {
  return <div className="cux-markdown">{parse(text).map((block, index) => renderBlock(block, `b${index}`))}</div>;
});
