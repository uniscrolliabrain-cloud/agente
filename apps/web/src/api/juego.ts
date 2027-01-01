// Pide al servidor lo del espacio de juegos: quién está, el chat de la familia, cómo son Maya y Gonzo y los chats de cada uno.
import type { DriveItem } from "./espacio";
import type { Elegida, Elegidas } from "../../../../packages/domain/src/manga/taller";
import type { Orden } from "../../../../packages/domain/src/dj/ordenes";
import type { Rasgos } from "../lib/cara-viva";
import type { Creacion } from "./chat-views";
import { apiFetch } from "./client";
import { local, txt, txtDato } from "../i18n";
import { enEspanol, enIdioma, recuerda } from "../juego/textos";

export type Quien = "maya" | "gonzo";
export interface Persona { id: string; nombre: string; dirige: boolean; /** Lo que se dijo al darle de alta: «Mamá», «Hija»… */ rotulo?: string; foto: string | null; enLinea: boolean }
/** CORONA_DENTRO_V1 - lo que va bajo cada nombre en la portada. La corona dice quién está dentro ahora, no quién dirige. */
export const rotulo = (p: Pick<Persona, "dirige" | "enLinea" | "rotulo">) => `${p.rotulo ? txtDato(p.rotulo) : (p.dirige ? txt("Papá", undefined, "juego") : txt("Hijo", undefined, "juego"))}${p.enLinea ? " 👑" : ""}`;
/** FAMILIA_V1 - los nombres de pila seguidos, sean los que sean: «Ana, Luis y Sol». */
export const nombres = (gente: readonly Pick<Persona, "nombre">[]) => new Intl.ListFormat(local()).format(gente.map((p) => p.nombre.split(" ")[0]!));
export interface Mensaje { id: string; de: string; texto: string; at: string }
/** Solo le llegan a quien dirige. */
export interface Casa { /** LLAMADA_GRUPO_V1 - quién está ahora en la llamada, y si hay una cara de regalo sin conectar. */ enLlamada: string[]; regalo: boolean; yo: string; personas: Persona[]; agentes: Record<Quien, string>; mensajes: Mensaje[] }
export interface Agente { frase: string; como: string; recuerdos: string[] }
export interface ChatDe { id: string; title: string; updatedAt: string; messageCount: number }
export interface ChatsDe { id: string; nombre: string; yo: boolean; chats: ChatDe[] }

/** Con `llamada` se dice de paso si se está o no en la llamada de la familia. */
export const leeCasa = (llamada?: boolean) => apiFetch<Casa>(`/api/juego/casa${llamada === undefined ? "" : `?llamada=${llamada ? 1 : 0}`}`);
export interface Retrato { id: string; foto: string; rasgos: Rasgos; regalo?: string }
export const leeRetratos = async () => (await apiFetch<{ retratos: Retrato[] }>("/api/juego/casa/retratos")).retratos;
export const guardaRetrato = (id: string, foto: string, rasgos: Rasgos) => apiFetch(`/api/juego/casa/retratos/${encodeURIComponent(id)}`, { method: "PUT", body: { foto, rasgos } });
export const conectaRetrato = () => apiFetch("/api/juego/casa/retratos/conectar", { method: "POST", body: {} });
export const contestaEnGrupo = (quien: Quien, dicho: string, antes: { de: string; texto: string }[], signal: AbortSignal) => apiFetch<{ decir: string }>("/api/juego/casa/grupo", { method: "POST", body: { quien, dicho, antes }, signal });
export const enviaMensaje = (id: string, texto: string) => apiFetch<Mensaje>("/api/juego/casa/mensajes", { method: "POST", body: { id, texto } });
export const leeDibujos = (hilo: string) => apiFetch<{ dibujos: Creacion[] }>(`/api/juego/casa/dibujos/${encodeURIComponent(hilo)}`);
export const leeAgente = (quien: Quien) => apiFetch<Agente>(`/api/juego/casa/agentes/${quien}`);
export const guardaAgente = (quien: Quien, agente: Agente) => apiFetch<Agente>(`/api/juego/casa/agentes/${quien}`, { method: "PUT", body: agente });
export const leeChats = () => apiFetch<{ personas: ChatsDe[] }>("/api/juego/chats");
export const leeChat = (persona: string, chat: string) => apiFetch<{ title: string; quien: Quien; messages: { id?: string; role?: string; content?: unknown }[]; dibujos?: Creacion[] }>(`/api/juego/chats/${encodeURIComponent(persona)}/${encodeURIComponent(chat)}`);

/** JUEGOS_MIOS_V1 - los juegos hechos con Agntia Code: los de quien mira y los que otros han hecho públicos. */
export interface MiJuego { sesion: string; titulo: string; versiones: number; at: string; publico: boolean }
export interface MisJuegos { conectado: boolean; mios: MiJuego[]; publicos: { id: string; titulo: string; de: string }[]; gasto?: number; tope?: number }
export const leeJuegos = () => apiFetch<MisJuegos>("/api/juego/juegos");
export const leeJuego = async (sesion: string) => (await apiFetch<{ html: string }>(`/api/juego/juegos/${encodeURIComponent(sesion)}`)).html;
export const leeJuegoPublico = async (id: string) => (await apiFetch<{ html: string }>(`/api/juego/juegos/publicos/${encodeURIComponent(id)}`)).html;
/** SCRIPTS_ROBLOX_V1 - los scripts en Luau que ha escrito Agntia Code en esa conversación. */
export interface ScriptRoblox { donde: string; nombre: string; codigo: string; ojo?: string }
export const leeScripts = async (sesion: string) => (await apiFetch<{ scripts: ScriptRoblox[] }>(`/api/juego/juegos/${encodeURIComponent(sesion)}/scripts`)).scripts;
export const vuelveAtras = (sesion: string) => apiFetch(`/api/juego/juegos/${encodeURIComponent(sesion)}/atras`, { method: "POST", body: {} });
export const hazPublico = (sesion: string, publico: boolean) => apiFetch(`/api/juego/juegos/${encodeURIComponent(sesion)}/publico`, { method: "POST", body: { publico } });

/** CURSOS_JUEGO_V1 - los cursos de Gonzo y por dónde va quien mira. El camino de cada persona es solo suyo. */
export interface CursoEnLista { n: number; slug: string; titulo: string; lema: string; total: number; hechos: number }
export interface CursoActivo { n: number; titulo: string; hechos: number; total: number; modulo?: number; paso?: number; pasito?: string }
export interface Cursos { activo: CursoActivo | null; cursos: CursoEnLista[] }
export interface Curso extends CursoEnLista { reglas: string[]; rack: string[][]; modulos: { titulo: string; pasos: { titulo: string; hace: string; logrado: string }[] }[]; /** Solo le llega a quien dirige. */ aprende?: string }
export const leeCursos = () => enIdioma(apiFetch<Cursos>("/api/juego/casa/cursos"), "cursos");
export const leeCurso = (n: number) => enIdioma(apiFetch<Curso>(`/api/juego/casa/cursos/${n}`), "cursos");
export const mueveCurso = (activo: number | null, hechos?: number) => enIdioma(apiFetch<Cursos>("/api/juego/casa/cursos", { method: "PUT", body: { activo, ...(hechos === undefined ? {} : { hechos }) } }), "cursos");

/** LUAU_ACADEMIA_V1 - el mapa de Luau Academy, ejercicios y progreso. El servidor corrige y guarda. */
export type EstadoAcademia = "introducida" | "practicando" | "consolidando" | "dominada" | "necesita_repaso";
export interface EjercicioAcademia { id: string; tipo: string; competencia: string; pregunta: string; codigo?: string; idioma?: boolean; opciones?: string[]; piezas?: string[]; izquierda?: string[]; derecha?: string[]; pistas: string[] }
export interface SesionAcademia { nodo: string; tipo: "leccion" | "reto" | "repaso"; mundo: string; indice: number; total: number; titulo: string; objetivo: string; guion: string; ejercicio: EjercicioAcademia }
export interface NodoAcademia { id: string; tipo: "leccion" | "reto" | "repaso" | "pronto"; titulo: string; descripcion: string; estado: "hecho" | "ahora" | "disponible" | "bloqueado" }
export interface MundoAcademia { id: string; n: number; titulo: string; lema: string; icono: string; color: string; pronto: boolean; desbloqueado: boolean; hechos: number; total: number; nodos: NodoAcademia[] }
export interface InsigniaAcademia { id: string; nombre: string; como: string; ganada?: boolean }
export interface CompetenciaAcademia { id: string; nombre: string; estado: EstadoAcademia; intentos: number }
/** ESCUELAS_V1 - Luau con Gonzo y las materias de Maya. Cada una lleva su avance. */
export interface EscuelaAcademia { id: string; nombre: string; profe: Quien }
export interface Academia { escuela: EscuelaAcademia & { lema: string }; escuelas: EscuelaAcademia[]; xp: number; racha: number; rachaActiva: boolean; mejorRacha: number; insignias: InsigniaAcademia[]; competencias: CompetenciaAcademia[]; sesion: SesionAcademia | null; siguiente: { id: string; titulo: string } | null; mundos: MundoAcademia[] }
export interface FinAcademia { nodo: string; tipo: string; titulo: string; xpGanado: number; aciertos: number; total: number; errores: number; pistas: number; competencias: { id: string; nombre: string; estado: EstadoAcademia }[]; siguiente: { id: string; titulo: string } | null }
export interface RespuestaAcademia { correcto: boolean; feedback: string; explicacion: string; xpGanado: number; nuevasInsignias: InsigniaAcademia[]; fin: FinAcademia | null; vista: Academia }
const deEscuela = (id: string) => id === "luau" ? "" : `?escuela=${encodeURIComponent(id)}`;
/** Solo la escuela de Luau tiene textos en otros idiomas; las demás enseñan un idioma y se dejan como están. */
async function enClase<T>(escuela: string, lo: Promise<T>, vista: (x: T) => Academia): Promise<T> {
  if (escuela !== "luau") return lo;
  const x = await lo, dicho = await enIdioma(Promise.resolve(x), "cursos"), e = vista(x).sesion?.ejercicio;
  recuerda(e ? [...(e.opciones ?? []), ...(e.piezas ?? []), ...(e.izquierda ?? []), ...(e.derecha ?? [])] : []); return dicho;
}
export const leeAcademia = (escuela = "luau") => enClase(escuela, apiFetch<Academia>(`/api/juego/casa/academia${deEscuela(escuela)}`), (x) => x);
export const abreAcademia = (escuela: string, nodo: string) => enClase(escuela, apiFetch<Academia>(`/api/juego/casa/academia/abrir${deEscuela(escuela)}`, { method: "POST", body: { nodo } }), (x) => x);
export const respondeAcademia = (escuela: string, ejercicio: string, respuesta: unknown, pista: number) => enClase(escuela, apiFetch<RespuestaAcademia>(`/api/juego/casa/academia/responder${deEscuela(escuela)}`, { method: "POST", body: { ejercicio, respuesta: escuela === "luau" ? enEspanol(respuesta) : respuesta, pista } }), (x) => x.vista);

/** CURSO_DJ_V1 - por qué clase del curso de DJ va quien mira, y el profe contestando con la mesa delante. */
export interface CaminoDj { hechas: string[]; profe: Quien; total: number }
export interface PlatoDicho { cancion: string; bpm: number; tono: string; toca: boolean; sync: boolean; pitch: number; agudos: number; medios: number; graves: number; filtro: number; volumen: number }
export interface MesaDicha { a: PlatoDicho; b: PlatoDicho; cruce: number; desfase: number | null }
export const leeDj = () => apiFetch<CaminoDj>("/api/juego/casa/dj");
export const guardaDj = (x: { hecha?: string; profe?: Quien }) => apiFetch<CaminoDj>("/api/juego/casa/dj", { method: "PUT", body: x });
export const hablaDj = (x: { quien: Quien; dicho: string; antes: { de: string; texto: string }[]; clase?: string; mesa: MesaDicha }, signal: AbortSignal) => apiFetch<{ decir: string; hace: Orden[] }>("/api/juego/casa/dj/habla", { method: "POST", body: x, signal });

/** TALLER_MANGA_V1 - lo que lleva elegido y hecho quien mira en el taller de manga. `decir`: lo que contesta Maya si lo escrito pide cuidado. */
export interface CaminoManga { elegidas: Elegidas; hechos: string[]; decir?: string }
export const leeManga = () => apiFetch<CaminoManga>("/api/juego/casa/manga");
export const cambiaManga = (x: { elige?: Elegida & { id: string }; hecho?: string; otra?: true }) => apiFetch<CaminoManga>("/api/juego/casa/manga", { method: "PUT", body: x });
export const leeDibujosManga = async () => (await apiFetch<{ dibujos: Creacion[] }>("/api/juego/casa/manga/dibujos")).dibujos;

/** CONOCETE_V1 - los cuestionarios y lo que le ha salido a quien mira. */
export interface Salio { nombre: string; dice: string; bien: string; ojo: string; prueba: string; segundo: string | null; at: string }
export interface Cuestionario { id: string; titulo: string; lema: string; quien: Quien; pregunta: string; preguntas: { p: string; r: { n: number; texto: string }[] }[]; resultado: Salio | null }
export const leeConocete = () => enIdioma(apiFetch<{ cuestionarios: Cuestionario[] }>("/api/juego/casa/conocete"), "casa");
export const hazCuestionario = (id: string, respuestas: number[]) => enIdioma(apiFetch<{ resultado: Salio }>(`/api/juego/casa/conocete/${encodeURIComponent(id)}`, { method: "POST", body: { respuestas } }), "casa");
/** DIARIO_JUEGO_V1 - el diario de quien mira, y de nadie más. */
export interface Pagina { id: string; at: string; texto: string; animo: number | null; quien: Quien; respuesta: string | null }
export const leeDiario = () => apiFetch<{ paginas: Pagina[] }>("/api/juego/casa/diario");
export const guardaPagina = (p: Pick<Pagina, "id" | "texto" | "animo" | "quien">) => apiFetch<Pagina>("/api/juego/casa/diario", { method: "POST", body: p });
export const quitaPagina = (id: string) => apiFetch(`/api/juego/casa/diario/${encodeURIComponent(id)}/quitar`, { method: "POST", body: {} });
/** INFORME_JUEGO_V1 - el correo de la semana. Solo le contesta a quien dirige. */
export interface Informe { correo: string | null; activo: boolean; como: string; reglas: string; espera: string | null; puede: boolean }
export const leeInforme = () => apiFetch<Informe>("/api/juego/casa/informe");
export const pideCodigo = (correo: string) => apiFetch<Informe>("/api/juego/casa/informe/correo", { method: "POST", body: { correo } });
export const confirmaInforme = (codigo: string) => apiFetch<Informe>("/api/juego/casa/informe/codigo", { method: "POST", body: { codigo } });
export const cambiaInforme = (x: { activo?: boolean; como?: string }) => apiFetch<Informe>("/api/juego/casa/informe", { method: "PUT", body: x });
export const pruebaInforme = () => apiFetch<{ parrafos: string[] }>("/api/juego/casa/informe/prueba", { method: "POST", body: {} });
/** AJEDREZ_V1 - la partida de quien mira, y el tutor contestando con el tablero delante. Los avisos y las pistas los calcula el aparato. */
export interface PartidaAjedrez { jugadas: string[]; blancas: boolean; nivel: "facil" | "normal" | "dificil"; tutor: Quien }
export const leeAjedrez = () => apiFetch<{ partida: PartidaAjedrez | null }>("/api/juego/casa/ajedrez");
export const guardaAjedrez = (x: PartidaAjedrez) => apiFetch("/api/juego/casa/ajedrez", { method: "PUT", body: x });
export const hablaAjedrez = (x: { quien: Quien; dicho: string; antes: { de: string; texto: string }[]; jugadas: string[]; blancas: boolean }, signal: AbortSignal) => apiFetch<{ decir: string }>("/api/juego/casa/ajedrez/habla", { method: "POST", body: x, signal });

// GALERIA_JUEGO_V1 - las imágenes viven en el Drive de cada persona; «todos» es lo que su dueño ha puesto para todos.
export type DeGaleria = DriveItem & { /** Solo en las mías. */ publica?: boolean };
const galeria = "/api/juego/casa/galeria";
export const leeGaleria = () => apiFetch<{ todos: DeGaleria[]; mias: DeGaleria[] }>(galeria);
export const ponPublica = (id: string, publica: boolean) => apiFetch<{ publica: boolean }>(`${galeria}/imagenes/${id}/publica`, { method: "PUT", body: { publica } });
export const leeAdjunto = (id: string) => apiFetch<{ url: string }>(`${galeria}/adjunto/${id}`);
export const leeEnlaceGaleria = () => apiFetch<{ desde: string | null }>(`${galeria}/enlace`);
export const hazEnlaceGaleria = () => apiFetch<{ llave: string; desde: string }>(`${galeria}/enlace`, { method: "POST" });
export const cortaEnlaceGaleria = () => apiFetch<{ desde: null }>(`${galeria}/enlace`, { method: "DELETE" });
