// ESTUDIO_V1 - lo que guarda cada herramienta del Estudio. Lo comparten el motor, los botones y el chat.
export type HerramientaId = "navegador" | "motion" | "escena" | "personaje" | "imagen" | "musica" | "web" | "guion" | "pizarra" | "sonido" | "marca" | "nodos";
export type Quien = "persona" | "ia";
export const HERRAMIENTAS: readonly { id: HerramientaId; nombre: string; que: string }[] = [
  { id: "navegador", nombre: "Navegador", que: "Navega a medias con la IA" },
  { id: "motion", nombre: "Motion", que: "Textos que se mueven, en vídeo" },
  { id: "escena", nombre: "Visor 3D", que: "Piezas, luces, cámara y foto" },
  { id: "personaje", nombre: "Personajes", que: "Cuerpo, colores y movimiento" },
  { id: "imagen", nombre: "Imagen", que: "Capas, texto, formas y recorte" },
  { id: "musica", nombre: "Música", que: "Ritmo, notas y micro" },
  { id: "web", nombre: "Webs", que: "Páginas por bloques" },
  { id: "guion", nombre: "Guion", que: "Del texto a los planos" },
  { id: "pizarra", nombre: "Pizarra", que: "Notas, fotos y líneas" },
  { id: "sonido", nombre: "Sonido y voces", que: "Recortar, mezclar y hablar" },
  { id: "marca", nombre: "Kit de marca", que: "Colores, letras y tono" },
  { id: "nodos", nombre: "Nodos", que: "Encadena mandos en una receta" },
];
export const LETRAS = ["Manrope", "Fraunces"] as const;
export type Letra = (typeof LETRAS)[number];
export type Vec = [number, number, number];

export interface CapaMotion { id: string; texto: string; x: number; y: number; tam: number; color: string; letra: Letra; entra: number; sale: number; efecto: "aparece" | "sube" | "escala" | "maquina" | "ninguno"; caja: string | null }
export interface Motion { ancho: number; alto: number; fps: number; duracion: number; fondo: [string, string]; foto: string | null; musica: string | null; capas: CapaMotion[] }

export interface CapaImagen { id: string; nombre: string; tipo: "foto" | "texto" | "rect" | "elipse"; x: number; y: number; w: number; h: number; giro: number; opacidad: number; color: string; visible: boolean;
  texto: string; tam: number; letra: Letra; medio: string | null; recorte: { x: number; y: number; w: number; h: number } }
export interface Imagen { ancho: number; alto: number; fondo: string | null; capas: CapaImagen[] }

export interface Pieza3D { id: string; nombre: string; medio: string | null; forma: "cubo" | "esfera" | "cilindro" | "suelo" | null; color: string; pos: Vec; giro: Vec; escala: Vec }
export interface Luz3D { id: string; tipo: "sol" | "punto"; pos: Vec; color: string; fuerza: number }
export interface Escena { piezas: Pieza3D[]; luces: Luz3D[]; camara: { pos: Vec; mira: Vec; angulo: number }; fondo: string }

export const PELOS = ["no", "corto", "rizado", "melena", "coleta", "monos", "cresta", "rapado"] as const;
export const BARBAS = ["no", "corta", "larga", "bigote", "perilla"] as const;
export const ARRIBAS = ["camiseta", "manga-larga", "sudadera", "tirantes"] as const;
export const ABAJOS = ["largo", "corto", "falda"] as const;
export const EXTRAS = ["gorra", "gorro", "gafas", "corbata", "mochila", "auriculares", "delantal", "casco", "bufanda"] as const;
export const PARTES = ["piel", "pelo", "ojos", "boca", "ropa1", "ropa2", "acento", "pantalon", "zapato", "suela"] as const;
export type Parte = (typeof PARTES)[number];
export const MOVIMIENTOS = ["quieto", "andar", "correr", "saludar", "bailar", "sentado"] as const;
export type Movimiento = (typeof MOVIMIENTOS)[number];
export interface Personaje { medio: string | null; fabricado: string | null; ficha: { alto: number; ancho: number; cabeza: number; pelo: (typeof PELOS)[number]; barba: (typeof BARBAS)[number]; arriba: (typeof ARRIBAS)[number]; abajo: (typeof ABAJOS)[number]; extras: (typeof EXTRAS)[number][] };
  proporciones: { cabeza: number; brazos: number; piernas: number; tronco: number }; colores: Partial<Record<Parte, string>>; movimiento: Movimiento; clip: string | null }

export const TAMBORES = ["bombo", "caja", "charles", "palmas"] as const;
export type Tambor = (typeof TAMBORES)[number];
export const TIMBRES = ["piano", "bajo", "cuerda", "campana", "sinte"] as const;
export type Timbre = (typeof TIMBRES)[number];
export interface Nota { n: number; ini: number; dur: number }
export interface Pista { id: string; nombre: string; tipo: "bateria" | "notas" | "audio"; timbre: Timbre; volumen: number; mudo: boolean; pasos: Record<Tambor, number[]>; notas: Nota[]; medio: string | null }
/** Los tiempos van en pasos: 16 por compás. */
export interface Musica { bpm: number; compases: number; pistas: Pista[] }

export type TipoBloque = "portada" | "texto" | "imagen" | "tarjetas" | "boton" | "contacto" | "pie";
export interface Bloque { id: string; tipo: TipoBloque; titulo: string; texto: string; boton: string; enlace: string; medio: string | null; tarjetas: { titulo: string; texto: string }[] }
export interface Web { titulo: string; color: string; fondo: string; letra: Letra; bloques: Bloque[] }

export interface Plano { id: string; titulo: string; accion: string; dialogo: string; segundos: number; camara: string; medio: string | null }
export interface Guion { formato: "horizontal" | "vertical"; texto: string; planos: Plano[]; montaje: string | null }

export interface Ficha { id: string; tipo: "nota" | "foto"; x: number; y: number; w: number; h: number; texto: string; color: string; medio: string | null }
export interface Pizarra { fichas: Ficha[]; lineas: { id: string; de: string; a: string; texto: string }[] }

export interface Trozo { id: string; medio: string; nombre: string; inicio: number; desde: number; hasta: number; volumen: number; entra: number; sale: number }
export interface Sonido { trozos: Trozo[] }

export interface Marca { nombre: string; frase: string; tono: string; colores: { nombre: string; hex: string }[]; titulos: Letra; texto: Letra; logo: string | null }

export interface Nodo { id: string; nombre: string; proyecto: string; comando: string; args: Record<string, unknown> }
export interface Nodos { nodos: Nodo[] }

export interface Navegador { sesion: string | null; url: string; titulo: string; manda: "los-dos" | "persona" | "ia"; capturas: string[] }

export interface Datos { navegador: Navegador; motion: Motion; escena: Escena; personaje: Personaje; imagen: Imagen; musica: Musica; web: Web; guion: Guion; pizarra: Pizarra; sonido: Sonido; marca: Marca; nodos: Nodos }
export interface Proyecto<H extends HerramientaId = HerramientaId> { id: string; herramienta: H; nombre: string; version: number; creado: string; cambiado: string; datos: Datos[H]; puede: { deshacer: boolean; rehacer: boolean } }
export interface ResumenProyecto { id: string; herramienta: HerramientaId; nombre: string; version: number; cambiado: string }

export type TipoMedio = "imagen" | "video" | "sonido" | "modelo" | "pagina" | "otro";
export interface Medio { id: string; nombre: string; tipo: TipoMedio; mime: string; bytes: number; origen: string; licencia: string; fecha: string; quien: Quien; segundos?: number; usos?: { id: string; nombre: string }[] }
export interface Trabajo { id: string; tipo: string; titulo: string; proyecto: string | null; quien: Quien; estado: "espera" | "marcha" | "hecho" | "fallido"; creado: string; ms: number | null; memoriaMb: number | null; registro: string[]; medio: string | null; error: string | null }
export interface Actividad { n: number; fecha: string; proyecto: string | null; quien: Quien; texto: string }
/** Lo que este servidor sabe hacer ahora. Lo que falte sale «En preparación». */
export interface Capacidades { navegador: boolean; blender: boolean; video: boolean; montaje: boolean; voz: boolean; dibujo: boolean; imagenIa: boolean; videoIa: boolean }
export interface VistaEstudio { enabled: boolean; proyectos: ResumenProyecto[]; medios: Medio[]; trabajos: Trabajo[]; actividad: Actividad[]; foco: { n: number; proyecto: string } | null; marca: Marca | null; puede: Capacidades; voces: { id: string; nombre: string }[] }
