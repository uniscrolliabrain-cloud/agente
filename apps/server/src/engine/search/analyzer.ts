// BUSCADOR_V1 - analizador de texto para español (y términos ingleses habituales).
// Normaliza tildes y mayúsculas, separa palabras con letras Unicode (la ñ y las
// vocales acentuadas son letras, no separadores), descarta palabras vacías y
// reduce cada palabra a una raíz ligera para que "empresas", "empresa" y
// "empresario" se encuentren entre sí sin confundir palabras distintas.

const STOPWORDS = new Set(
  (
    "cuanto cuanta cuantos cuantas cual cuales donde adonde quien quienes como cuando que hay tengo tenemos puedo podemos quiero hacer hago " +
    "a al algo algun alguna algunas alguno algunos ante antes aqui asi aun cada como con contra cual cuales cuando de del desde donde dos e el ella ellas ello ellos en entre era eran es esa esas ese eso esos esta estaba estan estar estas este esto estos fue fueron ha han hasta hay la las le les lo los mas me mi mis mucho muy nada ni no nos nosotros o os otra otras otro otros para pero poco por porque que quien quienes se sea sean ser si sin sino sobre son su sus tambien te tiene tienen todo todos tu tus un una unas uno unos y ya yo " +
    "the of and to in is it for on with as at by be or an are this that from"
  ).split(" "),
);

/** Minúsculas sin tildes ni diéresis. La ñ se pliega a n: quien escribe sin ñ también encuentra. */
export function fold(text: string): string {
  return text.normalize("NFKD").replace(/\p{M}+/gu, "").toLowerCase();
}

/** Palabras (letras y números Unicode) en orden, ya plegadas. */
export function words(text: string): string[] {
  return fold(text).match(/[\p{L}\p{N}]+/gu) ?? [];
}

/** Raíz ligera para español: plurales, género y adverbios en -mente. */
export function stem(word: string): string {
  let w = word;
  if (w.length <= 3 || /^\d+$/.test(w)) return w;
  if (w.endsWith("mente") && w.length > 8) w = w.slice(0, -5);
  if (w.endsWith("iones")) w = w.slice(0, -2); // acciones -> accion
  else if (w.endsWith("ces") && w.length > 4) w = w.slice(0, -3) + "z"; // luces -> luz
  else if (w.endsWith("es") && w.length > 4 && !/[aeiou]es$/.test(w)) w = w.slice(0, -2); // ciudades -> ciudad
  else if (w.endsWith("s") && w.length > 4 && !w.endsWith("ss")) w = w.slice(0, -1); // empresas -> empresa
  if (w.length > 4 && /[aeo]$/.test(w)) w = w.slice(0, -1); // empresa/empresario -> empres/empresari
  return w;
}

/** Términos indexables: plegados, sin palabras vacías y reducidos a su raíz. */
export function terms(text: string): string[] {
  const out: string[] = [];
  for (const w of words(text)) {
    if (w.length < 2 && !/\d/.test(w)) continue;
    if (STOPWORDS.has(w)) continue;
    out.push(stem(w));
  }
  return out;
}

/** Distancia de edición con transposición (Damerau restringida), con corte temprano. */
export function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const prev2 = new Array<number>(b.length + 1).fill(0);
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = new Array<number>(b.length + 1);
    cur[0] = i;
    let rowMin = cur[0];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    for (let j = 0; j <= b.length; j++) prev2[j] = prev[j];
    prev = cur;
  }
  return prev[b.length];
}

// Sinónimos del vocabulario de negocio. Cada grupo se busca como equivalente,
// con algo menos de peso que la palabra escrita. Ampliable sin tocar el motor.
const SYNONYM_GROUPS: string[][] = [
  ["precio", "precios", "tarifa", "tarifas", "cobro", "cobrar", "coste", "costo", "cuesta", "vale", "presupuesto", "pricing", "price"],
  ["bio", "biografia", "semblanza"],
  ["cliente", "clientes", "icp", "comprador", "customer"],
  ["oferta", "ofertas", "servicio", "servicios", "producto", "productos", "offer"],
  ["auditoria", "auditorias", "diagnostico", "audit", "revision"],
  ["empresa", "empresas", "negocio", "negocios", "pyme", "pymes", "company"],
  ["lead", "leads", "contacto", "contactos", "prospecto", "prospectos"],
  ["redes", "social", "linkedin", "twitter", "instagram", "publicacion", "publicaciones"],
  ["campana", "campanas", "campaign"],
  ["procedimiento", "procedimientos", "sop", "sops", "proceso", "procesos"],
  ["equipo", "profesional", "profesionales", "agente", "agentes", "team"],
  ["documento", "documentos", "doc", "docs", "archivo", "archivos"],
  ["formacion", "curso", "cursos", "training"],
  ["reserva", "reservas", "cita", "citas", "booking"],
];

/** Frases de la consulta que equivalen a un término concreto ("cliente ideal" -> icp). */
export const PHRASE_SYNONYMS: [string, string[]][] = [
  ["cliente ideal", ["icp"]],
  ["cuanto cobro", ["precio", "pricing"]],
  ["cuanto cuesta", ["precio", "pricing"]],
  ["redes sociales", ["linkedin", "twitter", "instagram"]],
];

let synonymIndex: Map<string, string[]> | undefined;
/** Raíces equivalentes a una raíz dada (sin incluirla). */
export function synonymsOf(term: string): string[] {
  if (!synonymIndex) {
    synonymIndex = new Map();
    for (const group of SYNONYM_GROUPS) {
      const stems = [...new Set(group.map(w => stem(fold(w))))];
      for (const s of stems) synonymIndex.set(s, [...new Set([...(synonymIndex.get(s) ?? []), ...stems.filter(x => x !== s)])]);
    }
  }
  return synonymIndex.get(term) ?? [];
}

/** BUSCAR_COMO_SE_HABLA_V1 - text as it is compared: no accents, whole words, ready for " raíz" lookups. */
export const FOLDED_SQL = (text: string) => `translate(lower(${text}),'áàäâéèëêíìïîóòöôúùüûñç','aaaaeeeeiiiioooouuuunc')`;
