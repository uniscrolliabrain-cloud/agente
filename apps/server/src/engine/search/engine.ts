// BUSCADOR_V1 - motor de búsqueda del patrimonio de información (archivos de los
// repositorios y chats). Índice invertido en memoria con BM25F: rareza de cada
// palabra (IDF), saturación de frecuencia, normalización por longitud y pesos por
// campo (título, encabezado, ruta, cuerpo). Premia que aparezcan todas las
// palabras, la frase exacta y la cercanía; tolera erratas y prefijos; agrupa por
// documento y devuelve el fragmento que mejor responde, con lo encontrado marcado.
import { PHRASE_SYNONYMS, editDistance, fold, synonymsOf, terms, words } from "./analyzer.ts";

export type SearchDocKind = "archivo" | "chat" | "medio";

export interface SearchDoc {
  id: string;
  kind: SearchDocKind;
  /** Proyecto o repositorio al que pertenece. */
  project: string;
  /** Ruta dentro del proyecto, o identificador del chat. */
  path: string;
  title: string;
  text: string;
  updatedAt?: string;
  hash?: string;
  /** Palabras clave que ayudan a encontrar el documento pero no se muestran (p. ej. claves de un JSON). */
  keywords?: string;
  /** Chats y medios: quién puede verlos. Los archivos de los repos no llevan dueño. */
  owner?: string;
}

export interface SearchOptions {
  limit?: number;
  project?: string | string[];
  kind?: SearchDocKind;
  /** Si se indica, los documentos con dueño distinto (chats ajenos) nunca se devuelven. */
  owner?: string;
}

export interface SearchResult {
  id: string;
  kind: SearchDocKind;
  project: string;
  path: string;
  title: string;
  heading: string;
  snippet: string;
  score: number;
  updatedAt?: string;
}

const FIELDS = ["title", "heading", "path", "body"] as const;
type Field = (typeof FIELDS)[number];
const WEIGHT: Record<Field, number> = { title: 4, heading: 2.5, path: 1.5, body: 1 };
const B: Record<Field, number> = { title: 0.3, heading: 0.4, path: 0.3, body: 0.75 };
const K1 = 1.2;
const PASSAGE_WORDS = 160;

interface Passage {
  doc: number;
  heading: string;
  text: string;
  len: Record<Field, number>;
}

/** Trocea en pasajes que respetan encabezados y párrafos; cada pasaje conoce su encabezado. */
export function passages(text: string): { heading: string; text: string }[] {
  const out: { heading: string; text: string }[] = [];
  let heading = "";
  let buf: string[] = [];
  let count = 0;
  const flush = () => {
    const t = buf.join("\n").trim();
    if (t) out.push({ heading, text: t });
    buf = [];
    count = 0;
  };
  for (const block of text.replace(/\r/g, "").split(/\n{2,}|\n(?=#{1,6}\s)/)) {
    const h = /^(#{1,6})\s+(.+)$/m.exec(block.trim());
    if (h && block.trim().startsWith("#")) {
      flush();
      heading = h[2].replace(/[#*_`]/g, "").trim();
      const rest = block.trim().split("\n").slice(1).join("\n");
      if (rest.trim()) { buf.push(rest); count += rest.split(/\s+/).length; }
      continue;
    }
    const n = block.split(/\s+/).length;
    if (count + n > PASSAGE_WORDS && count > 0) flush();
    if (n > PASSAGE_WORDS * 2) {
      const ws = block.split(/\s+/);
      for (let i = 0; i < ws.length; i += PASSAGE_WORDS) { buf.push(ws.slice(i, i + PASSAGE_WORDS).join(" ")); flush(); }
      continue;
    }
    buf.push(block);
    count += n;
  }
  flush();
  return out.length ? out : [{ heading: "", text: text.slice(0, 2000) }];
}

export class SearchIndex {
  readonly docs: SearchDoc[] = [];
  private readonly passagesList: Passage[] = [];
  /** término -> lista de [pasaje, tf título, tf encabezado, tf ruta, tf cuerpo] */
  private readonly postings = new Map<string, number[][]>();
  private readonly avg: Record<Field, number> = { title: 1, heading: 1, path: 1, body: 1 };
  private vocabByLen = new Map<number, string[]>();
  private dirty = true;

  constructor(docs: Iterable<SearchDoc> = []) {
    for (const d of docs) this.add(d);
  }

  get size() { return this.docs.length; }
  get passageCount() { return this.passagesList.length; }

  add(doc: SearchDoc): void {
    const di = this.docs.push(doc) - 1;
    const pathTerms = terms(`${doc.path.replace(/[\/_.-]+/g, " ")} ${doc.keywords ?? ""}`);
    const titleTerms = terms(doc.title);
    for (const p of passages(doc.text)) {
      const pi = this.passagesList.length;
      const f: Record<Field, string[]> = { title: titleTerms, heading: terms(p.heading), path: pathTerms, body: terms(p.text) };
      this.passagesList.push({ doc: di, heading: p.heading, text: p.text, len: { title: f.title.length, heading: f.heading.length, path: f.path.length, body: f.body.length } });
      const tf = new Map<string, number[]>();
      FIELDS.forEach((field, fi) => {
        for (const t of f[field]) {
          let row = tf.get(t);
          if (!row) tf.set(t, (row = [pi, 0, 0, 0, 0]));
          row[fi + 1]++;
        }
      });
      for (const [t, row] of tf) {
        let list = this.postings.get(t);
        if (!list) this.postings.set(t, (list = []));
        list.push(row);
      }
    }
    this.dirty = true;
  }

  private prepare(): void {
    if (!this.dirty) return;
    const n = Math.max(1, this.passagesList.length);
    for (const field of FIELDS) this.avg[field] = Math.max(1, this.passagesList.reduce((s, p) => s + p.len[field], 0) / n);
    this.vocabByLen = new Map();
    for (const t of this.postings.keys()) {
      const list = this.vocabByLen.get(t.length) ?? [];
      list.push(t);
      this.vocabByLen.set(t.length, list);
    }
    this.dirty = false;
  }

  private titleCache = new Map<number, Set<string>>();
  private titleTerms(di: number): Set<string> {
    let t = this.titleCache.get(di);
    if (!t) this.titleCache.set(di, (t = new Set(terms(this.docs[di].title))));
    return t;
  }

  private idf(term: string): number {
    const df = this.postings.get(term)?.length ?? 0;
    const n = this.passagesList.length;
    return Math.log(1 + (n - df + 0.5) / (df + 0.5));
  }

  /** Variantes de un término de la consulta: exacto, erratas y prefijo (para la última palabra). */
  private expand(term: string, isLast: boolean): { term: string; factor: number }[] {
    const out: { term: string; factor: number }[] = [];
    if (this.postings.has(term)) out.push({ term, factor: 1 });
    if (/^\d+$/.test(term)) return out;
    const max = term.length >= 8 ? 2 : term.length >= 4 ? 1 : 0;
    const wantFuzzy = max > 0 && (out.length === 0 || (this.postings.get(term)?.length ?? 0) < 2);
    if (wantFuzzy) {
      const fuzzy: { term: string; factor: number; df: number }[] = [];
      for (let len = term.length - max; len <= term.length + max; len++) {
        for (const v of this.vocabByLen.get(len) ?? []) {
          if (v === term) continue;
          const d = editDistance(term, v, max);
          if (d <= max) fuzzy.push({ term: v, factor: d === 1 ? 0.6 : 0.4, df: this.postings.get(v)!.length });
        }
      }
      fuzzy.sort((a, b) => b.factor - a.factor || b.df - a.df);
      out.push(...fuzzy.slice(0, 4));
    }
    for (const syn of synonymsOf(term)) if (this.postings.has(syn) && !out.some(o => o.term === syn)) out.push({ term: syn, factor: 0.7 });
    if (isLast && term.length >= 3) {
      const prefix: { term: string; df: number }[] = [];
      for (const [len, list] of this.vocabByLen) {
        if (len <= term.length) continue;
        for (const v of list) if (v.startsWith(term)) prefix.push({ term: v, df: this.postings.get(v)!.length });
      }
      prefix.sort((a, b) => b.df - a.df);
      for (const p of prefix.slice(0, 6)) if (!out.some(o => o.term === p.term)) out.push({ term: p.term, factor: 0.5 });
    }
    return out;
  }

  search(query: string, options: SearchOptions = {}): SearchResult[] {
    this.prepare();
    const limit = Math.max(1, Math.min(100, options.limit ?? 10));
    const qTerms = [...new Set(terms(query))];
    if (!qTerms.length || !this.passagesList.length) return [];
    const folded = words(query).join(" ");
    const bonus = [...new Set(PHRASE_SYNONYMS.filter(([p]) => folded.includes(p)).flatMap(([, t]) => t.flatMap(x => terms(x))))].filter(t => !qTerms.includes(t));
    const projects = options.project ? new Set([options.project].flat().map(p => fold(p))) : undefined;
    const allowed = (pi: number) => {
      const d = this.docs[this.passagesList[pi].doc];
      if (d.owner !== undefined && d.owner !== options.owner) return false;
      return (!options.kind || d.kind === options.kind) && (!projects || projects.has(fold(d.project)));
    };

    const score = new Map<number, number>();
    const matched = new Map<number, Set<number>>();
    const scoreTerm = (qt: string, qi: number, expand: boolean) => {
      for (const { term, factor } of expand ? this.expand(qt, qi === qTerms.length - 1) : [{ term: qt, factor: 0.8 }]) {
        const idf = this.idf(term) * factor;
        for (const row of this.postings.get(term) ?? []) {
          const pi = row[0];
          if (!allowed(pi)) continue;
          const p = this.passagesList[pi];
          let tf = 0;
          FIELDS.forEach((field, fi) => {
            if (row[fi + 1]) tf += (WEIGHT[field] * row[fi + 1]) / (1 - B[field] + B[field] * (p.len[field] / this.avg[field]));
          });
          score.set(pi, (score.get(pi) ?? 0) + (idf * tf * (K1 + 1)) / (tf + K1));
          let m = matched.get(pi);
          if (!m) matched.set(pi, (m = new Set()));
          if (qi >= 0) m.add(qi);
        }
      }
    };
    qTerms.forEach((qt, qi) => scoreTerm(qt, qi, true));
    for (const bt of bonus) scoreTerm(bt, -1, false);

    const qWords = words(query);
    const phrase = qWords.length > 1 ? qWords.join(" ") : "";
    const byDoc = new Map<number, { best: number; second: number; pi: number }>();
    for (const [pi, s0] of score) {
      const coverage = matched.get(pi)!.size / qTerms.length;
      let s = s0 * (0.25 + 0.75 * coverage * coverage);
      const p = this.passagesList[pi];
      // Lo archivado (legacy, archivo histórico) cuenta como evidencia, no como fuente vigente.
      if (/(^|\/)(legacy|archivo|archive|historico)(\/|$)/i.test(this.docs[p.doc].path)) s *= 0.55;
      // Título que coincide con lo buscado: la señal más fuerte, como en un buscador web.
      const titleWords = words(this.docs[p.doc].title).join(" ");
      const qFolded = qWords.join(" ");
      if (titleWords === qFolded) s *= 2.2;
      else if (qWords.length > 1 && titleWords.includes(qFolded)) s *= 1.4;
      else if (qTerms.every(t => this.titleTerms(p.doc).has(t))) s *= 1.3;
      if (phrase) {
        const hay = words(`${this.docs[p.doc].title} ${p.heading} ${p.text}`).join(" ");
        if (hay.includes(phrase)) s *= 1.6;
        else if (coverage === 1 && near(hay, qWords)) s *= 1.2;
      }
      const cur = byDoc.get(p.doc);
      if (!cur) byDoc.set(p.doc, { best: s, second: 0, pi });
      else if (s > cur.best) byDoc.set(p.doc, { best: s, second: cur.best, pi });
      else if (s > cur.second) cur.second = s;
    }

    return [...byDoc.entries()]
      .map(([di, v]) => ({ di, v, s: v.best + 0.3 * v.second }))
      .sort((a, b) => b.s - a.s)
      .filter(({ di, v }, i, all) => {
        // Copias idénticas (mismo documento en varios repos, o el mismo fragmento
        // repetido en varias fichas): se muestra solo la mejor.
        const h = this.docs[di].hash;
        const text = this.passagesList[v.pi].text;
        return !all.slice(0, i).some(x => (h && this.docs[x.di].hash === h) || this.passagesList[x.v.pi].text === text);
      })
      .slice(0, limit)
      .map(({ di, v, s }) => {
        const d = this.docs[di];
        const p = this.passagesList[v.pi];
        return { id: d.id, kind: d.kind, project: d.project, path: d.path, title: d.title, heading: p.heading, snippet: snippet(p.text, qTerms), score: Math.round(s * 1000) / 1000, updatedAt: d.updatedAt };
      });
  }
}

/** Todas las palabras de la consulta dentro de una ventana de 12 palabras. */
function near(hay: string, qWords: string[]): boolean {
  const ws = hay.split(" ");
  const want = new Set(qWords);
  for (let i = 0; i < ws.length; i++) {
    if (!want.has(ws[i])) continue;
    const seen = new Set<string>();
    for (let j = i; j < Math.min(ws.length, i + 12); j++) if (want.has(ws[j])) seen.add(ws[j]);
    if (seen.size === want.size) return true;
  }
  return false;
}

/** Fragmento de ~260 caracteres alrededor de la mayor concentración de coincidencias, con **marcas**. */
export function snippet(text: string, qTerms: string[], size = 260): string {
  const clean = text.replace(/[#>*_`|]+/g, " ").replace(/\s+/g, " ").trim();
  const tokens = [...clean.matchAll(/[\p{L}\p{N}]+/gu)];
  const hit = (w: string) => { const t = terms(w)[0]; return !!t && qTerms.some(q => t === q || (q.length >= 3 && t.startsWith(q))); };
  const hits = tokens.filter(m => hit(m[0])).map(m => m.index!);
  let start = 0;
  if (hits.length) {
    let bestCount = 0;
    for (const h of hits) {
      const c = hits.filter(x => x >= h && x < h + size).length;
      if (c > bestCount) { bestCount = c; start = Math.max(0, h - 40); }
    }
  }
  if (start > 0) { const sp = clean.indexOf(" ", start); start = sp > 0 && sp < start + 20 ? sp + 1 : start; }
  let piece = clean.slice(start, start + size);
  if (start + size < clean.length) piece = piece.replace(/\s+\S*$/, "") + "…";
  if (start > 0) piece = "…" + piece;
  return piece.replace(/[\p{L}\p{N}]+/gu, w => (hit(w) ? `**${w}**` : w));
}
