// Paquete C8 agntia-formacion: 11 capacidades deterministas de lectura y
// propuesta para el curso de reels (fichas, guion, aprendizaje, derechos y
// editor).
//
// COPIA IDENTICA en:
//   - agntia-formacion/integration/capability-export-c8/formacion-core.ts
//   - agente/apps/server/src/engine/capabilities/formacion-core.ts
// Si cambias una, cambia la otra: las dos pruebas comparan su SHA-256.
//
// Logica pura: sin red, sin disco, sin reloj, sin aleatoriedad y sin estado.
// No conceden autoridad: leen, comprueban y proponen. Nada se publica, se sube,
// se envia, se firma, se matricula ni se emite certificado. El catalogo de
// fichas lo aporta el host (catalogo generado) y la entrada llega validada por
// el runner gobernado.

export const FORM_PACKAGE = {
  packageName: "agntia-formacion",
  version: "1.0.0",
  contractVersion: 1,
  origin: "agntia-formacion",
} as const;

export const FORM_MAX_INPUT_BYTES = 96 * 1024;
export const FORM_CAPABILITY_IDS = [
  "formacion.ficha.listar",
  "formacion.ficha.obtener",
  "formacion.ficha.validar",
  "formacion.guion.validar",
  "formacion.guion.borrador",
  "formacion.objetivo.proponer",
  "formacion.pistas.dar",
  "formacion.rubrica.proponer",
  "formacion.licencias.revisar",
  "formacion.editor.plan",
  "formacion.curso.temario",
] as const;

type Registro = Record<string, unknown>;
type Riesgo = "low" | "medium" | "high" | "critical";

const SIDE_EFFECT = {
  kind: "read",
  target: "agntia-formacion",
  reversible: true,
  description: "Lectura o propuesta local sin efectos externos: no publica, no sube archivos, no envia, no firma ni emite certificados.",
};
const AVISO_GENERAL = "Lectura o propuesta local: no publica, no sube archivos, no envia, no firma ni emite certificados.";
const FLAGS = {
  published: false,
  uploaded: false,
  sent: false,
  certificates_issued: false,
  persisted: false,
  external_side_effects: false,
};
const PROHIBIDAS = new Set(["__proto__", "constructor", "prototype"]);
const TIPOS_ESCENA = ["gancho", "problema", "ensena", "demo", "limite", "cta"];
const TIPOS_MEDIO = ["stock", "musica", "voz"];
const ESTILOS = ["Dinámico", "Elegante", "Entrevista", "Anuncio"];
const SUBTITULOS = ["off", "original", "es", "en", "fr"];
const AREAS = ["facturacion", "contabilidad", "fiscal", "laboral", "legal", "empresa", "verifactu", "odoo"];
const BLOQUES = ["Facturación y cobros", "Contabilidad", "Fiscal", "Laboral", "Legal", "Empresa", "VeriFactu", "Odoo 19"];
const AVISO_ODOO = "Requiere conexión Odoo 19 validada. Sin conexión, avisa y no inventa datos.";
const CAMPOS_FICHA = [
  "schema", "id", "serie", "bloque", "capacidad", "capacidad_titulo", "resumen_capacidad",
  "area", "tema", "modulo_odoo", "requiere_odoo", "titulo", "gancho", "ensena", "demo",
  "texto_pantalla", "publico", "cta", "aviso", "duracion_objetivo_s", "formato",
  "estilo_agntia_code", "voz", "musica", "stock", "estado", "guion",
];
const CAMPOS_MEDIO = ["archivo", "tipo", "titulo", "autor", "fuente_url", "licencia", "fecha_descarga", "ficha", "escena", "notas"];
const LICENCIAS_LIBRES = ["cc0", "cc0 1.0", "dominio publico", "licencia propia"];
const LICENCIAS_ATRIBUCION = ["cc by 4.0", "cc by-sa 4.0", "cc by 3.0", "cc by-sa 3.0"];
const LICENCIAS_PROHIBIDAS = ["cc by-nc", "cc by-nc-sa", "cc by-nd", "cc by-nc-nd", "todos los derechos reservados", "copyright"];
const PALABRAS_VACIAS = new Set([
  "para", "como", "este", "esta", "esto", "estos", "estas", "desde", "entre", "cuando",
  "donde", "sobre", "todo", "toda", "todos", "todas", "cada", "pero", "tambien", "aqui",
  "nada", "solo", "algo", "tiene", "puede",
]);
const PROMESAS = ["el mejor", "cero errores", "no pagaras mas"];
const VERBOS_PROHIBIDOS = /\b(emite|emiten|presenta|presentan|envia|envian|firma|firman|cobra|cobran|modifica|modifican)\b/g;
const ORDEN_CURSO = [
  "Facturación y cobros", "Fiscal", "VeriFactu", "Contabilidad", "Laboral", "Legal", "Empresa", "Odoo 19",
];

const texto = { type: "string" };
const booleano = { type: "boolean" };
const entero = { type: "integer" };
function objeto(properties: Record<string, unknown>, required: string[] = []): Registro {
  return required.length
    ? { type: "object", properties, required, additionalProperties: false }
    : { type: "object", properties, additionalProperties: false };
}

const DEFS: Array<{ id: string; name: string; description: string; risk: Riesgo; tags: string[]; input: Registro }> = [
  {
    id: "formacion.ficha.listar",
    name: "Listar fichas de reel",
    description: "Lista y filtra las fichas simples del curso de reels por bloque, area, requiere_odoo o texto. Solo lectura.",
    risk: "low", tags: ["reels", "fichas"],
    input: objeto({ bloque: texto, area: texto, requiere_odoo: booleano, q: texto, limite: entero }),
  },
  {
    id: "formacion.ficha.obtener",
    name: "Obtener ficha de reel",
    description: "Devuelve una ficha simple del curso por su id (G-001 u O-001). Solo lectura.",
    risk: "low", tags: ["reels", "fichas"],
    input: objeto({ id: texto }, ["id"]),
  },
  {
    id: "formacion.ficha.validar",
    name: "Validar ficha de reel",
    description: "Comprueba una ficha simple (la guardada o una propuesta) contra el esquema y el catalogo de fichas. Devuelve errores y avisos; no corrige ni guarda.",
    risk: "low", tags: ["reels", "fichas"],
    input: objeto({ id: texto, ficha: { type: "object" } }),
  },
  {
    id: "formacion.guion.validar",
    name: "Validar guion de reel",
    description: "Comprueba un guion reel-guion/1 contra su ficha: escenas, tiempos, textos, limite obligatorio y verbos permitidos. No publica ni monta.",
    risk: "low", tags: ["reels", "guion"],
    input: objeto({ ficha: texto, guion: { type: "object" } }, ["ficha", "guion"]),
  },
  {
    id: "formacion.guion.borrador",
    name: "Borrador de guion de reel",
    description: "Prepara un borrador de guion de 41 s a partir de una ficha, marcado como borrador para revision humana. No publica ni sube medios.",
    risk: "low", tags: ["reels", "guion"],
    input: objeto({ ficha: texto }, ["ficha"]),
  },
  {
    id: "formacion.objetivo.proponer",
    name: "Proponer objetivo de aprendizaje",
    description: "Propone objetivo general, objetivos especificos y criterio de logro a partir de una ficha de reel. No acredita ni certifica.",
    risk: "low", tags: ["aprendizaje"],
    input: objeto({ ficha: texto }, ["ficha"]),
  },
  {
    id: "formacion.pistas.dar",
    name: "Dar pistas de aprendizaje",
    description: "Da de una a tres pistas graduadas para escribir o mejorar el reel de una ficha. No escribe el guion por el alumno.",
    risk: "low", tags: ["aprendizaje"],
    input: objeto({ ficha: texto, nivel: entero }, ["ficha"]),
  },
  {
    id: "formacion.rubrica.proponer",
    name: "Proponer rubrica de evaluacion",
    description: "Propone una rubrica de 6 criterios y 3 niveles para revisar un reel educativo. No pone nota oficial ni emite certificado.",
    risk: "low", tags: ["aprendizaje"],
    input: objeto({ ficha: texto }, ["ficha"]),
  },
  {
    id: "formacion.licencias.revisar",
    name: "Revisar licencias de medios",
    description: "Revisa una lista de medios (stock, musica o voz) contra las reglas de licencias del curso. No descarga, no sube y no acredita derechos.",
    risk: "low", tags: ["derechos", "medios"],
    input: objeto({ medios: { type: "array", items: { type: "object" } } }, ["medios"]),
  },
  {
    id: "formacion.editor.plan",
    name: "Plan parcial para el editor",
    description: "Convierte un guion reel-guion/1 en briefing, ajustes verticales y overlays con tiempos para el editor de Agntia Code. No sube archivos ni renderiza.",
    risk: "low", tags: ["reels", "editor"],
    input: objeto({ guion: { type: "object" } }, ["guion"]),
  },
  {
    id: "formacion.curso.temario",
    name: "Temario del curso de reels",
    description: "Agrupa las fichas por bloque y devuelve el orden recomendado del curso. No matricula, no emite certificados y no sustituye a un asesor.",
    risk: "low", tags: ["reels", "curso"],
    input: objeto({ bloques: { type: "array", items: { type: "string" } }, incluir_odoo: booleano }),
  },
];

export const FORM_CONTRACTS: Registro[] = DEFS.map((def) => ({
  id: def.id,
  version: "1.0.0",
  name: def.name,
  description: def.description,
  kind: "tool",
  inputs: def.input,
  outputs: { type: "object" },
  preconditions: [],
  sideEffects: [{ ...SIDE_EFFECT }],
  permissions: [],
  risk: def.risk,
  cost: {},
  idempotency: "idempotent",
  retryable: true,
  compensatable: false,
  requiresApproval: false,
  tags: [...def.tags, "formacion"],
}));

/** Error con codigo estable. Nunca incluye datos de la entrada ni del catalogo. */
function fail(code: string): never {
  throw Error(code);
}

function esObjeto(value: unknown): value is Registro {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  return Object.getPrototypeOf(value) === Object.prototype;
}

function clavesSeguras(value: Registro): boolean {
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== "string" || PROHIBIDAS.has(key)) return false;
  }
  return true;
}

function bytesDe(value: string): number {
  return new TextEncoder().encode(value).length;
}

function normalizar(value: string): string {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
}

function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

function textoDe(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function clonar<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function primerFrase(value: string): string {
  const limpio = value.trim();
  const match = /^(.+?[.!?])(\s|$)/.exec(limpio);
  return (match ? match[1]! : limpio).trim();
}

function textoPantalla(value: string): string {
  const limpio = value.trim().replace(/\s+%/g, "%").replace(/\s+€/g, "€");
  const palabras = limpio.split(/\s+/);
  return palabras.length > 5 ? palabras.slice(0, 5).join(" ") : limpio;
}

function tokensSignificativos(value: string): string[] {
  const out: string[] = [];
  for (const token of normalizar(value).split(/[^a-z0-9]+/)) {
    if (token.length >= 4 && !PALABRAS_VACIAS.has(token) && !out.includes(token)) out.push(token);
  }
  return out;
}

function verboProhibidoEn(value: string): string[] {
  const norm = normalizar(value);
  const out: string[] = [];
  VERBOS_PROHIBIDOS.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = VERBOS_PROHIBIDOS.exec(norm))) {
    const previo = norm.slice(Math.max(0, match.index - 30), match.index);
    if (/(\bno|\bni|\bsin|\bnunca|\bjam[áa]s)(\s+\S+){0,2}\s*$/.test(previo)) continue;
    const clausula = norm.slice(0, match.index).split(/[.;:,!?¡¿\n]/).pop() ?? "";
    const pasiva = /\bse\s+$/.test(previo);
    const sujeto = /\b(agntia|el sistema|la capacidad|la herramienta|el agente|esto|ello)\b/.test(clausula);
    if ((pasiva || sujeto) && !out.includes(match[1]!)) out.push(match[1]!);
  }
  return out;
}

// --- Entrada y contexto -----------------------------------------------------

interface Contexto {
  signal: AbortSignal;
}

function leerContexto(raw: unknown): Contexto {
  if (raw === null || typeof raw !== "object") fail("FORMACION_INVALID_CONTEXT");
  const ctx = raw as Registro;
  for (const key of ["tenantId", "actorId", "idempotencyKey"]) {
    const value = ctx[key];
    if (typeof value !== "string" || !value.trim()) fail("FORMACION_INVALID_CONTEXT");
  }
  const signal = ctx.signal;
  if (!(signal instanceof AbortSignal)) fail("FORMACION_INVALID_CONTEXT");
  signal.throwIfAborted();
  return { signal };
}

function soloClaves(input: Registro, permitidas: readonly string[]): void {
  for (const key of Object.keys(input)) {
    if (!permitidas.includes(key)) fail("FORMACION_INVALID_INPUT");
  }
}

function enteroEnRango(value: unknown, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) fail("FORMACION_INVALID_INPUT");
  return value;
}

function cadenaRequerida(value: unknown, max: number, patron?: RegExp): string {
  if (typeof value !== "string" || !value.trim() || value.length > max) fail("FORMACION_INVALID_INPUT");
  if (patron && !patron.test(value)) fail("FORMACION_INVALID_INPUT");
  return value;
}

// --- Catalogo de fichas -----------------------------------------------------

interface Catalogo {
  lista: Registro[];
  porId: Map<string, Registro>;
  porCapacidad: Map<string, Registro>;
}

function crearCatalogo(fichas: readonly unknown[]): Catalogo {
  if (!Array.isArray(fichas) || fichas.length === 0) fail("FORMACION_CATALOG_INVALIDO");
  const lista: Registro[] = [];
  const porId = new Map<string, Registro>();
  const porCapacidad = new Map<string, Registro>();
  for (const raw of fichas) {
    if (!esObjeto(raw)) fail("FORMACION_CATALOG_INVALIDO");
    const ficha = raw;
    if (typeof ficha.id !== "string" || !/^[GO]-\d{3}$/.test(ficha.id) || porId.has(ficha.id)) fail("FORMACION_CATALOG_INVALIDO");
    if (typeof ficha.capacidad !== "string" || !ficha.capacidad || porCapacidad.has(ficha.capacidad)) fail("FORMACION_CATALOG_INVALIDO");
    if (typeof ficha.bloque !== "string" || typeof ficha.area !== "string" || typeof ficha.serie !== "string") fail("FORMACION_CATALOG_INVALIDO");
    if (!Array.isArray(ficha.texto_pantalla) || ficha.texto_pantalla.length !== 3 || !Array.isArray(ficha.stock)) fail("FORMACION_CATALOG_INVALIDO");
    lista.push(ficha);
    porId.set(ficha.id, ficha);
    porCapacidad.set(ficha.capacidad, ficha);
  }
  return { lista, porId, porCapacidad };
}

function fichaPorId(catalogo: Catalogo, id: string): Registro {
  const ficha = catalogo.porId.get(id);
  if (!ficha) fail("FORMACION_FICHA_NOT_FOUND");
  return ficha;
}

// --- Validaciones de ficha y guion -----------------------------------------

function revisarFicha(catalogo: Catalogo, ficha: Registro): { errores: string[]; avisos: string[] } {
  const errores: string[] = [];
  const avisos: string[] = [];
  const err = (msg: string) => { errores.push(msg); };
  for (const campo of CAMPOS_FICHA) if (!(campo in ficha)) err(`falta el campo «${campo}»`);
  for (const campo of Object.keys(ficha)) if (!CAMPOS_FICHA.includes(campo)) err(`campo no permitido: «${campo}»`);
  if (ficha.schema !== "reel-ficha/1") err("schema debe ser «reel-ficha/1»");
  if (ficha.estado !== "ficha_simple") err("estado debe ser «ficha_simple»");
  if (ficha.formato !== "1080x1920") err("formato debe ser «1080x1920»");
  if (ficha.duracion_objetivo_s !== 45) err("duracion_objetivo_s debe ser 45");
  const id = ficha.id;
  if (typeof id !== "string" || !/^[GO]-\d{3}$/.test(id)) err("id debe tener formato G-000 u O-000");
  const capacidad = typeof ficha.capacidad === "string" ? ficha.capacidad : "";
  const referencia = catalogo.porCapacidad.get(capacidad);
  if (!referencia) {
    err(`capacidad desconocida: «${capacidad}»`);
    return { errores, avisos };
  }
  const serie = capacidad.startsWith("odoo.") ? "odoo" : "gestoria";
  if (id !== referencia.id) err(`el id debe ser «${textoDe(referencia.id)}» para esa capacidad`);
  if (ficha.serie !== serie) err(`serie debe ser «${serie}»`);
  if (ficha.bloque !== referencia.bloque) err("bloque no coincide con el catálogo");
  if (ficha.area !== referencia.area) err("area no coincide con el catálogo");
  if (ficha.tema !== referencia.tema) err("tema no coincide con el catálogo");
  if (ficha.modulo_odoo !== referencia.modulo_odoo) err("modulo_odoo no coincide con el catálogo");
  if (ficha.requiere_odoo !== referencia.requiere_odoo) err("requiere_odoo no coincide con el catálogo");
  if (ficha.capacidad_titulo !== referencia.capacidad_titulo) err("capacidad_titulo no coincide con el catálogo");
  if (ficha.resumen_capacidad !== referencia.resumen_capacidad) err("resumen_capacidad no coincide con el catálogo");
  const maximos: Record<string, number> = {
    titulo: 52, gancho: 72, ensena: 230, demo: 140, publico: 60, cta: 60, aviso: 110,
    voz: 60, musica: 40, bloque: 30, tema: 40,
  };
  for (const [campo, maximo] of Object.entries(maximos)) {
    const valor = ficha[campo];
    if (typeof valor !== "string" || !valor.trim()) err(`falta «${campo}»`);
    else if (valor.length > maximo) err(`«${campo}» demasiado largo (${valor.length} > ${maximo})`);
  }
  if (!Array.isArray(ficha.texto_pantalla) || ficha.texto_pantalla.length !== 3) {
    err("texto_pantalla debe tener 3 frases");
  } else {
    for (const frase of ficha.texto_pantalla) {
      if (typeof frase !== "string" || !frase.trim()) err("texto_pantalla contiene una frase vacía");
      else if (frase.length > 30) errores.push("texto_pantalla contiene una frase de más de 30 caracteres");
    }
  }
  if (!Array.isArray(ficha.stock) || ficha.stock.length < 2 || ficha.stock.length > 4) {
    err("stock debe tener entre 2 y 4 búsquedas");
  } else {
    for (const termino of ficha.stock) {
      if (typeof termino !== "string" || !termino.trim()) err("stock contiene un término vacío");
    }
  }
  if (!ESTILOS.includes(textoDe(ficha.estilo_agntia_code))) err("estilo_agntia_code no es un estilo válido");
  if (ficha.requiere_odoo === true && ficha.aviso !== AVISO_ODOO) err("el aviso de Odoo debe ser el texto estándar");
  if (ficha.requiere_odoo === false && !(typeof ficha.aviso === "string" && ficha.aviso.trim())) err("falta aviso");
  if (ficha.guion !== null && !esObjeto(ficha.guion)) err("guion debe ser null o un objeto");
  return { errores, avisos };
}

function revisarGuion(ficha: Registro, guion: Registro): {
  errores: string[]; avisos: string[]; total_s: number; escenas: number;
} {
  const errores: string[] = [];
  const avisos: string[] = [];
  const err = (msg: string) => { errores.push(msg); };
  if (guion.schema !== "reel-guion/1") err("schema debe ser «reel-guion/1»");
  if (guion.ficha !== ficha.id) err(`ficha debe ser «${textoDe(ficha.id)}»`);
  const titulo = guion.titulo;
  if (typeof titulo !== "string" || !titulo.trim()) err("falta titulo");
  else if (titulo.length > 80) err("titulo demasiado largo (máximo 80)");
  const subtitulos = guion.subtitulos ?? "original";
  if (typeof subtitulos !== "string" || !SUBTITULOS.includes(subtitulos)) err("subtitulos debe ser off, original, es, en o fr");
  let briefing = "";
  if (guion.briefing !== undefined) {
    if (typeof guion.briefing !== "string") err("briefing debe ser texto");
    else {
      briefing = guion.briefing;
      if (briefing.length > 600) err("briefing demasiado largo (máximo 600)");
    }
  }
  const escenasRaw = guion.escenas;
  const textos: string[] = [textoDe(titulo), briefing];
  const textosLimite: string[] = [];
  const vistos = new Set<string>();
  let total = 0;
  if (!Array.isArray(escenasRaw) || escenasRaw.length === 0 || escenasRaw.length > 20) {
    err("escenas debe ser una lista de 1 a 20 escenas");
  } else {
    escenasRaw.forEach((raw, i) => {
      const n = i + 1;
      if (!esObjeto(raw)) { err(`escena ${n}: debe ser un objeto`); return; }
      const escena = raw;
      const tipo = escena.tipo;
      if (typeof tipo !== "string" || !TIPOS_ESCENA.includes(tipo)) {
        err(`escena ${n}: tipo debe ser gancho, problema, ensena, demo, limite o cta`);
      } else {
        if (vistos.has(tipo)) err(`escena ${n}: tipo repetido «${tipo}»`);
        vistos.add(tipo);
      }
      const duracion = escena.duracion_s;
      if (typeof duracion !== "number" || !Number.isFinite(duracion) || duracion <= 0) {
        err(`escena ${n}: duracion_s debe ser un número mayor que 0`);
        return;
      }
      if (duracion > 60) err(`escena ${n}: duracion_s no puede pasar de 60 segundos`);
      if (tipo === "gancho" && duracion > 4) err(`escena ${n}: el gancho no debe pasar de 4 segundos`);
      total += duracion;
      if (typeof escena.voz !== "string" || !escena.voz.trim()) err(`escena ${n}: falta la voz`);
      else {
        if (escena.voz.length > 600) err(`escena ${n}: la voz es demasiado larga (máximo 600 caracteres)`);
        textos.push(escena.voz);
      }
      let textoEscena = "";
      if (escena.texto !== undefined) {
        if (typeof escena.texto !== "string") err(`escena ${n}: texto debe ser una cadena`);
        else {
          textoEscena = escena.texto.trim();
          if (!textoEscena) err(`escena ${n}: texto vacío`);
          else {
            if (textoEscena.length > 60) err(`escena ${n}: texto demasiado largo (máximo 60 caracteres)`);
            const palabras = textoEscena.split(/\s+/);
            if (palabras.length > 5) avisos.push(`escena ${n}: el texto en pantalla tiene ${palabras.length} palabras (máximo recomendado: 5)`);
            textos.push(textoEscena);
          }
        }
      }
      if (tipo === "limite") textosLimite.push(`${textoDe(escena.voz)} ${textoEscena}`);
    });
    total = r2(total);
    if (total < 20) err(`la duración total es ${total} s; el mínimo es 20 s`);
    if (total > 75) err(`la duración total es ${total} s; el máximo es 75 s`);
    for (const tipo of TIPOS_ESCENA) if (!vistos.has(tipo)) err(`falta la escena de tipo «${tipo}»`);
  }
  const aviso = textoDe(ficha.aviso);
  const tokensAviso = tokensSignificativos(aviso);
  const palabrasLimite = new Set(normalizar(textosLimite.join(" ")).split(/[^a-z0-9]+/).filter(Boolean));
  if (vistos.has("limite") && tokensAviso.length > 0 && !tokensAviso.some((token) => palabrasLimite.has(token))) {
    err(`la escena límite debe decir el aviso de la ficha: «${aviso}»`);
  }
  if (ficha.requiere_odoo === true) {
    const todo = normalizar(textos.join(" "));
    if (!/\bodoo\b/.test(todo)) err("la ficha requiere conexión Odoo 19 validada; el guion debe decirlo");
  }
  const verbos = new Set<string>();
  for (const fragmento of textos) for (const verbo of verboProhibidoEn(fragmento)) verbos.add(verbo);
  for (const verbo of verbos) {
    err(`verbo de efecto atribuido a Agntia: «${verbo}» (usa calcula, prepara, revisa, comprueba, propone, lista o lee)`);
  }
  const todoNorm = normalizar(textos.join(" "));
  for (const promesa of PROMESAS) if (todoNorm.includes(promesa)) err(`promesa o superlativo prohibido: «${promesa}»`);
  return { errores, avisos, total_s: total, escenas: Array.isArray(escenasRaw) ? escenasRaw.length : 0 };
}

function borradorGuion(ficha: Registro): Registro {
  const pantalla = Array.isArray(ficha.texto_pantalla) ? ficha.texto_pantalla.map((t) => textoPantalla(textoDe(t))) : ["", "", ""];
  const escenas = [
    { tipo: "gancho", duracion_s: 3, voz: textoDe(ficha.gancho), texto: pantalla[0] ?? "" },
    { tipo: "problema", duracion_s: 5, voz: `Para ${textoDe(ficha.publico)}, esto se hace a mano o se queda sin revisar.`, texto: "Hoy se hace a mano" },
    { tipo: "ensena", duracion_s: 14, voz: textoDe(ficha.ensena), texto: pantalla[1] ?? "" },
    { tipo: "demo", duracion_s: 10, voz: textoDe(ficha.demo), texto: "Pídelo así" },
    { tipo: "limite", duracion_s: 5, voz: textoDe(ficha.aviso), texto: pantalla[2] ?? "" },
    { tipo: "cta", duracion_s: 4, voz: textoDe(ficha.cta), texto: "Pruébalo en Agntia" },
  ];
  const stock = (Array.isArray(ficha.stock) ? ficha.stock : []).map((termino, i) => ({
    archivo: "", escena: 2 + i, titulo: "", autor: "", fuente: "", licencia: "", busqueda: textoDe(termino),
  }));
  return {
    schema: "reel-guion/1",
    ficha: textoDe(ficha.id),
    titulo: textoDe(ficha.titulo),
    briefing: `Reel vertical para ${textoDe(ficha.publico)}. Explica «${textoDe(ficha.titulo)}»: ${textoDe(ficha.ensena)} Límite: ${textoDe(ficha.aviso)}`,
    subtitulos: "original",
    escenas,
    duracion_total_s: 41,
    voz_en_off: { archivo: "", origen: "servidor propio", licencia: "voz sintética propia" },
    musica: { archivo: "", titulo: "", autor: "", fuente: "", licencia: "", volumen: 0.15, ducking: true },
    stock,
    borrador: true,
    notas: "Borrador generado desde la ficha. Una persona debe revisarlo, completar voz, música y stock, y registrar licencias antes de publicar.",
  };
}

function planEditor(guion: Registro): Registro {
  const errores: string[] = [];
  const avisos: string[] = [];
  if (guion.schema !== "reel-guion/1") errores.push("schema debe ser «reel-guion/1»");
  if (typeof guion.ficha !== "string" || !/^[GO]-\d{3}$/.test(guion.ficha)) errores.push("ficha debe tener formato G-000 u O-000");
  if (typeof guion.titulo !== "string" || !guion.titulo.trim()) errores.push("falta titulo");
  const escenasRaw = guion.escenas;
  if (!Array.isArray(escenasRaw) || escenasRaw.length === 0) errores.push("escenas debe ser una lista con al menos una escena");
  const subtitulos = guion.subtitulos ?? "original";
  if (typeof subtitulos !== "string" || !SUBTITULOS.includes(subtitulos)) errores.push("subtitulos debe ser off, original, es, en o fr");
  let t = 0;
  const overlays: Registro[] = [];
  const escenas: Registro[] = [];
  const lista = Array.isArray(escenasRaw) ? escenasRaw : [];
  lista.forEach((raw, i) => {
    const n = i + 1;
    if (!esObjeto(raw)) { errores.push(`escena ${n}: debe ser un objeto`); return; }
    const escena = raw;
    if (typeof escena.tipo !== "string" || !escena.tipo.trim()) errores.push(`escena ${n}: falta tipo`);
    if (typeof escena.duracion_s !== "number" || !Number.isFinite(escena.duracion_s) || escena.duracion_s <= 0) {
      errores.push(`escena ${n}: duracion_s debe ser un número mayor que 0`);
      return;
    }
    const inicio = r2(t);
    const fin = r2(t + escena.duracion_s);
    if (typeof escena.texto === "string" && escena.texto.trim()) {
      const palabras = escena.texto.trim().split(/\s+/);
      if (palabras.length > 5) avisos.push(`escena ${n}: el texto en pantalla tiene ${palabras.length} palabras (máximo recomendado: 5)`);
      overlays.push({ kind: "text", text: escena.texto.trim(), start: inicio, end: fin, box: true, fade: true });
    }
    escenas.push({ n, tipo: escena.tipo, inicio_s: inicio, fin_s: fin });
    t = fin;
  });
  const total = r2(t);
  if (total < 20) avisos.push(`el reel dura ${total} s; para vertical se recomienda al menos 20 s`);
  if (total > 75) avisos.push(`el reel dura ${total} s; revisa si cabe en un reel (máximo recomendado 75 s)`);
  const primera = lista[0];
  if (esObjeto(primera) && typeof primera.duracion_s === "number" && primera.duracion_s > 5) {
    avisos.push("la primera escena (gancho) supera 5 s; el gancho funciona mejor en 3-4 s");
  }
  const voz = lista.map((e) => (esObjeto(e) && typeof e.voz === "string" ? e.voz.trim() : "")).filter(Boolean);
  const briefing = typeof guion.briefing === "string" && guion.briefing.trim()
    ? guion.briefing.trim()
    : `${textoDe(guion.titulo)}. Reel vertical de ${total} s. Voz en off: ${voz.join(" ")}`.trim();
  const musica = esObjeto(guion.musica) ? guion.musica : {};
  const settings = {
    source_language: "es",
    subtitles: subtitulos,
    fit: "crop",
    format: "vertical",
    voice_enhancement: "ai",
    voice_strength: 0.8,
    music: {
      asset_id: null,
      volume: typeof musica.volumen === "number" ? musica.volumen : 0.15,
      start: 0,
      loop: true,
      ducking: musica.ducking !== false,
      fade_seconds: 0.5,
    },
  };
  if (errores.length > 0) fail("FORMACION_GUION_INVALIDO");
  return {
    schema: "reel-editor-payload/1",
    ficha: guion.ficha,
    titulo: guion.titulo,
    duracion_total_s: total,
    briefing,
    settings,
    escenas,
    plan_parcial: { overlays },
    avisos,
  };
}

// --- Licencias --------------------------------------------------------------

function coincideLicencia(norm: string, lista: readonly string[]): boolean {
  return lista.some((licencia) => norm === licencia || norm.startsWith(licencia + " "));
}

function revisarMedio(indice: number, raw: Registro): Registro {
  const tipo = textoDe(raw.tipo);
  if (!TIPOS_MEDIO.includes(tipo)) fail("FORMACION_INVALID_INPUT");
  const licencia = textoDe(raw.licencia).trim();
  const archivo = textoDe(raw.archivo);
  const motivos: string[] = [];
  let estado: "apto" | "revisar" | "rechazado" = "apto";
  const marcar = (nuevo: "revisar" | "rechazado", motivo: string) => {
    motivos.push(motivo);
    if (nuevo === "rechazado") estado = "rechazado";
    else if (estado === "apto") estado = "revisar";
  };
  const fuente = textoDe(raw.fuente_url).trim();
  if (fuente) {
    let urlValida = false;
    try {
      const url = new URL(fuente);
      urlValida = url.protocol === "https:" || url.protocol === "http:";
    } catch { urlValida = false; }
    if (!urlValida) marcar("revisar", "fuente_url no es una URL http(s) válida.");
  }
  const fecha = textoDe(raw.fecha_descarga).trim();
  if (fecha && !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) marcar("revisar", "fecha_descarga debe ser AAAA-MM-DD.");
  const norm = normalizar(licencia);
  if (!licencia) {
    marcar("rechazado", "Sin licencia no se publica el reel.");
  } else if (tipo === "voz") {
    if (norm !== "voz sintetica propia") {
      marcar("revisar", "La voz debe ser sintética propia (Servet) o tener permiso escrito.");
    }
  } else if (coincideLicencia(norm, LICENCIAS_PROHIBIDAS)) {
    marcar("rechazado", `Licencia no apta para uso comercial en redes: «${licencia}».`);
  } else if (coincideLicencia(norm, LICENCIAS_LIBRES)) {
    // Apta sin atribución obligatoria.
  } else if (coincideLicencia(norm, LICENCIAS_ATRIBUCION)) {
    if (!textoDe(raw.autor).trim() || !fuente) marcar("revisar", `La licencia «${licencia}» exige autor y fuente_url.`);
  } else {
    marcar("revisar", `Licencia no reconocida: «${licencia}». Revisa la página del recurso.`);
  }
  return { indice, archivo, tipo, licencia, estado, motivos };
}

// --- Paquete ----------------------------------------------------------------

export type FormacionContext = unknown;
export type FormacionExecutor = (input: unknown, ctx: FormacionContext) => Promise<{ output: unknown }>;

export interface FormacionPackage {
  manifest: {
    packageName: string;
    version: string;
    contractVersion: 1;
    origin: string;
    capabilities: Registro[];
  };
  executors: Record<string, FormacionExecutor>;
}

/** Composicion pura: no hace red, no toca disco y no concede permisos. */
export function createFormacionPackage(fichas: readonly unknown[]): FormacionPackage {
  const catalogo = crearCatalogo(fichas);
  const bloquesPresentes = BLOQUES.filter((bloque) => catalogo.lista.some((f) => f.bloque === bloque));
  for (const ficha of catalogo.lista) {
    if (!BLOQUES.includes(textoDe(ficha.bloque))) fail("FORMACION_CATALOG_INVALIDO");
  }

  type Ejecutor = (input: Registro, ctx: Contexto) => unknown;
  const implementaciones: Record<string, Ejecutor> = {
    "formacion.ficha.listar": (input) => {
      soloClaves(input, ["bloque", "area", "requiere_odoo", "q", "limite"]);
      const bloque = input.bloque === undefined ? null : cadenaRequerida(input.bloque, 40);
      if (bloque !== null && !bloquesPresentes.includes(bloque)) fail("FORMACION_INVALID_INPUT");
      const area = input.area === undefined ? null : cadenaRequerida(input.area, 40);
      if (area !== null && !AREAS.includes(area)) fail("FORMACION_INVALID_INPUT");
      if (input.requiere_odoo !== undefined && typeof input.requiere_odoo !== "boolean") fail("FORMACION_INVALID_INPUT");
      const requiereOdoo = input.requiere_odoo === undefined ? null : input.requiere_odoo;
      const q = input.q === undefined ? null : cadenaRequerida(input.q, 80);
      const limite = input.limite === undefined ? 25 : enteroEnRango(input.limite, 1, catalogo.lista.length);
      const consulta = q === null ? null : normalizar(q);
      const filtradas = catalogo.lista.filter((f) => {
        if (bloque !== null && f.bloque !== bloque) return false;
        if (area !== null && f.area !== area) return false;
        if (requiereOdoo !== null && f.requiere_odoo !== requiereOdoo) return false;
        if (consulta !== null) {
          const campos = ["id", "titulo", "capacidad", "capacidad_titulo", "resumen_capacidad", "ensena", "gancho", "tema", "modulo_odoo"];
          const texto = normalizar(campos.map((k) => textoDe(f[k])).join(" "));
          if (!texto.includes(consulta)) return false;
        }
        return true;
      });
      return {
        total: filtradas.length,
        devueltas: Math.min(limite, filtradas.length),
        filtros: { bloque, area, requiere_odoo: requiereOdoo, q, limite },
        fichas: filtradas.slice(0, limite).map((f) => ({
          id: f.id, titulo: f.titulo, bloque: f.bloque, capacidad: f.capacidad,
          capacidad_titulo: f.capacidad_titulo, resumen_capacidad: f.resumen_capacidad,
          area: f.area, requiere_odoo: f.requiere_odoo, estado: f.estado,
          guion: f.guion ? "escrito" : "pendiente",
        })),
      };
    },

    "formacion.ficha.obtener": (input) => {
      soloClaves(input, ["id"]);
      const id = cadenaRequerida(input.id, 5, /^[GO]-\d{3}$/);
      return { ficha: clonar(fichaPorId(catalogo, id)) };
    },

    "formacion.ficha.validar": (input) => {
      soloClaves(input, ["id", "ficha"]);
      const tieneId = input.id !== undefined;
      const tieneFicha = input.ficha !== undefined;
      if (tieneId === tieneFicha) fail("FORMACION_INVALID_INPUT");
      let ficha: Registro;
      if (tieneId) {
        const id = cadenaRequerida(input.id, 5, /^[GO]-\d{3}$/);
        ficha = fichaPorId(catalogo, id);
      } else {
        if (!esObjeto(input.ficha)) fail("FORMACION_INVALID_INPUT");
        ficha = input.ficha;
      }
      const revision = revisarFicha(catalogo, ficha);
      return {
        id: textoDe(ficha.id), capacidad: textoDe(ficha.capacidad),
        valida: revision.errores.length === 0, errores: revision.errores, avisos: revision.avisos,
      };
    },

    "formacion.guion.validar": (input) => {
      soloClaves(input, ["ficha", "guion"]);
      const id = cadenaRequerida(input.ficha, 5, /^[GO]-\d{3}$/);
      if (!esObjeto(input.guion)) fail("FORMACION_INVALID_INPUT");
      const ficha = fichaPorId(catalogo, id);
      const revision = revisarGuion(ficha, input.guion);
      return {
        ficha: id, valida: revision.errores.length === 0, errores: revision.errores,
        avisos: revision.avisos, total_s: revision.total_s, escenas: revision.escenas,
      };
    },

    "formacion.guion.borrador": (input) => {
      soloClaves(input, ["ficha"]);
      const id = cadenaRequerida(input.ficha, 5, /^[GO]-\d{3}$/);
      return { ficha: id, borrador: true, guion: borradorGuion(fichaPorId(catalogo, id)) };
    },

    "formacion.objetivo.proponer": (input) => {
      soloClaves(input, ["ficha"]);
      const id = cadenaRequerida(input.ficha, 5, /^[GO]-\d{3}$/);
      const ficha = fichaPorId(catalogo, id);
      return {
        ficha: id,
        publico: ficha.publico,
        objetivo_general: `Entender qué hace «${textoDe(ficha.titulo)}» en Agntia, cómo pedirlo y qué límite tiene.`,
        objetivos_especificos: [
          `Reconocer el problema que resuelve: ${primerFrase(textoDe(ficha.resumen_capacidad))}`,
          `Explicar qué hace Agntia: ${primerFrase(textoDe(ficha.ensena))}`,
          `Repetir el límite de la capacidad: ${textoDe(ficha.aviso)}`,
        ],
        criterio_logro: `La persona explica con sus palabras «${textoDe(ficha.titulo)}», pide la capacidad con la frase de la demo y dice su límite sin inventar datos.`,
        duracion_objetivo_s: ficha.duracion_objetivo_s,
        nota: "Propuesta de objetivo educativo: no es una acreditación ni un certificado.",
      };
    },

    "formacion.pistas.dar": (input) => {
      soloClaves(input, ["ficha", "nivel"]);
      const id = cadenaRequerida(input.ficha, 5, /^[GO]-\d{3}$/);
      const nivel = input.nivel === undefined ? 1 : enteroEnRango(input.nivel, 1, 3);
      const ficha = fichaPorId(catalogo, id);
      const todas = [
        { nivel: 1, pista: `Empieza por el gancho de la ficha: «${textoDe(ficha.gancho)}». Puedes usarlo tal cual o cambiar una palabra.` },
        { nivel: 2, pista: "El guion tiene seis escenas: gancho, problema, qué hace, demo, límite y cierre. Ordena las ideas en frases de 8 a 14 palabras." },
        { nivel: 3, pista: `Para la escena de límite di: «${textoDe(ficha.aviso)}». Cierra con: «${textoDe(ficha.cta)}». Texto en pantalla: máximo 5 palabras por escena.` },
      ];
      return {
        ficha: id, nivel,
        pistas: todas.filter((p) => p.nivel <= nivel),
        nota: "Pistas graduadas: el alumnado escribe su guion; el equipo decide cuándo dar cada nivel.",
      };
    },

    "formacion.rubrica.proponer": (input) => {
      soloClaves(input, ["ficha"]);
      const id = cadenaRequerida(input.ficha, 5, /^[GO]-\d{3}$/);
      const ficha = fichaPorId(catalogo, id);
      const criterios = [
        { id: "gancho", nombre: "Gancho", niveles: { "1": "No hay gancho o dura más de 4 s.", "2": "Hay gancho, pero tarda en aparecer o se alarga.", "3": "Gancho en 3-4 s que nombra el problema o la pregunta." } },
        { id: "verdad", nombre: "Se ajusta a la ficha", niveles: { "1": "Dice cosas que la ficha no dice o promete de más.", "2": "Se ajusta en general, pero añade alguna idea suelta.", "3": `Explica solo lo que dice la ficha: ${primerFrase(textoDe(ficha.ensena))}` } },
        { id: "demo", nombre: "Demo", niveles: { "1": "No se pide a Agntia.", "2": "Se pide, pero sin una frase concreta.", "3": `La demo recoge: ${textoDe(ficha.demo)}` } },
        { id: "limite", nombre: "Límite", niveles: { "1": "Falta el límite o lo contradice.", "2": "Lo menciona, pero no se entiende.", "3": `Dice el límite: ${textoDe(ficha.aviso)}` } },
        { id: "derechos", nombre: "Derechos y datos", niveles: { "1": "Usa datos reales o medios sin licencia.", "2": "Falta alguna fila en el registro de licencias.", "3": "Todos los medios tienen licencia registrada y los datos son inventados." } },
        { id: "formato", nombre: "Formato y duración", niveles: { "1": "No es vertical o se pasa de 75 s.", "2": "Es vertical, pero queda fuera de 20-75 s o el texto pasa de 5 palabras.", "3": "Vertical 1080x1920, entre 20 y 75 s y textos de 5 palabras o menos." } },
      ];
      return {
        ficha: id, puntuacion_maxima: criterios.length * 3, criterios,
        nota: "Rúbrica orientativa para revisión humana. No asigna nota oficial ni emite certificados.",
      };
    },

    "formacion.licencias.revisar": (input) => {
      soloClaves(input, ["medios"]);
      const mediosRaw = input.medios;
      if (!Array.isArray(mediosRaw) || mediosRaw.length === 0 || mediosRaw.length > 100) fail("FORMACION_INVALID_INPUT");
      const medios: Registro[] = [];
      mediosRaw.forEach((raw, i) => {
        if (!esObjeto(raw)) fail("FORMACION_INVALID_INPUT");
        for (const key of Object.keys(raw)) if (!CAMPOS_MEDIO.includes(key)) fail("FORMACION_INVALID_INPUT");
        for (const key of ["archivo", "tipo", "titulo", "autor", "fuente_url", "licencia", "fecha_descarga", "ficha", "notas"]) {
          if (raw[key] !== undefined && typeof raw[key] !== "string") fail("FORMACION_INVALID_INPUT");
        }
        if (raw.escena !== undefined) enteroEnRango(raw.escena, 1, 20);
        medios.push(revisarMedio(i, raw));
      });
      const rechazados = medios.filter((m) => m.estado === "rechazado").length;
      const porRevisar = medios.filter((m) => m.estado === "revisar").length;
      const aptos = medios.filter((m) => m.estado === "apto").length;
      return {
        total: medios.length, aptos, por_revisar: porRevisar, rechazados,
        todo_apto: rechazados === 0 && porRevisar === 0,
        medios,
        nota: "Revisión documental sin descargas: no acredita la licencia real ni sustituye asesoría legal. La decisión de publicar es humana.",
      };
    },

    "formacion.editor.plan": (input) => {
      soloClaves(input, ["guion"]);
      if (!esObjeto(input.guion)) fail("FORMACION_INVALID_INPUT");
      return planEditor(input.guion);
    },

    "formacion.curso.temario": (input) => {
      soloClaves(input, ["bloques", "incluir_odoo"]);
      if (input.incluir_odoo !== undefined && typeof input.incluir_odoo !== "boolean") fail("FORMACION_INVALID_INPUT");
      let seleccion = bloquesPresentes.slice();
      if (input.incluir_odoo === false) seleccion = seleccion.filter((b) => b !== "Odoo 19");
      if (input.bloques !== undefined) {
        if (!Array.isArray(input.bloques) || input.bloques.length === 0 || input.bloques.length > BLOQUES.length) fail("FORMACION_INVALID_INPUT");
        const elegidos: string[] = [];
        for (const bloque of input.bloques) {
          if (typeof bloque !== "string" || !BLOQUES.includes(bloque) || elegidos.includes(bloque)) fail("FORMACION_INVALID_INPUT");
          elegidos.push(bloque);
        }
        seleccion = seleccion.filter((b) => elegidos.includes(b));
      }
      const bloques = seleccion.map((nombre) => {
        const fichas = catalogo.lista.filter((f) => f.bloque === nombre).slice().sort((a, b) => textoDe(a.id).localeCompare(textoDe(b.id)));
        return {
          nombre, fichas: fichas.length,
          requieren_odoo: fichas.filter((f) => f.requiere_odoo === true).length,
          ids: fichas.map((f) => f.id),
          capacidades: fichas.map((f) => f.capacidad),
        };
      });
      return {
        total_fichas: bloques.reduce((suma, b) => suma + b.fichas, 0),
        bloques,
        orden_recomendado: ORDEN_CURSO.filter((b) => seleccion.includes(b)),
        nota: "Propuesta de temario para el curso de reels: no matricula, no emite certificados y no sustituye a un asesor.",
      };
    },
  };

  const executors: Record<string, FormacionExecutor> = {};
  for (const def of DEFS) {
    const implementacion = implementaciones[def.id];
    if (!implementacion) fail("FORMACION_CAPABILITY_INVALID");
    executors[def.id] = async (rawInput: unknown, rawCtx: unknown) => {
      if (!esObjeto(rawInput) || !clavesSeguras(rawInput)) fail("FORMACION_INVALID_INPUT");
      let cuerpo: string;
      try { cuerpo = JSON.stringify(rawInput); } catch { return fail("FORMACION_INVALID_INPUT"); }
      if (bytesDe(cuerpo) > FORM_MAX_INPUT_BYTES) fail("FORMACION_INPUT_TOO_LARGE");
      const ctx = leerContexto(rawCtx);
      const result = implementacion(rawInput, ctx);
      ctx.signal.throwIfAborted();
      return {
        output: {
          capability_id: def.id,
          status: "ok",
          result,
          flags: { ...FLAGS },
          notice: AVISO_GENERAL,
        },
      };
    };
  }

  return {
    manifest: {
      packageName: FORM_PACKAGE.packageName,
      version: FORM_PACKAGE.version,
      contractVersion: 1,
      origin: FORM_PACKAGE.origin,
      capabilities: FORM_CONTRACTS.map((contract) => clonar(contract)),
    },
    executors,
  };
}
