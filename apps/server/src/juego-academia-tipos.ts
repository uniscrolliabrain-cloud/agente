// Tipos del currículo de la Academia: ejercicios, lecciones, mundos y escuelas.
export type Formato = "opcion" | "verdad" | "parejas" | "huecos" | "ordenar" | "escribir" | "lineas" | "predecir";

export interface Ejercicio {
  id: string;
  tipo: Formato;
  competencia: string;
  pregunta: string;
  codigo?: string;
  /** opcion, verdad, predecir y huecos: las opciones que se enseñan. */
  opciones?: string[];
  /** Se corrige como un idioma y no como código: valen las mayúsculas y la puntuación final, pero los acentos cuentan. */
  idioma?: true;
  /** Respuesta buena. En escribir puede haber varias formas aceptadas. */
  respuesta?: string | string[];
  /** parejas: la columna de la izquierda y su pareja correcta. */
  parejas?: [string, string][];
  /** ordenar y lineas: piezas desordenadas tal como se enseñan. */
  piezas?: string[];
  pistas: string[];
  explicacion: string;
  correcto: string;
  incorrecto: string;
}

export interface Leccion {
  id: string;
  mundo: string;
  titulo: string;
  objetivo: string;
  competencia: string;
  /** Lo que dice el profe al abrir la lección, en directo. */
  guion: string;
  ejercicios: Ejercicio[];
}

export interface Mundo {
  id: string;
  n: number;
  titulo: string;
  lema: string;
  icono: string;
  color: string;
  /** Día (AAAA-MM-DD) en que se abre solo. Hasta entonces sale como «Próximamente». */
  desde?: string;
  /** Sin lecciones todavía: se ve en el mapa, pero no se abre. */
  pronto?: boolean;
  lecciones: Leccion[];
  reto?: Leccion;
}

/** `mundo` o `domina`: se gana al acabar las lecciones de ese mundo, o al dominar esa competencia. Las demás van por su `id`. */
export interface Insignia { id: string; nombre: string; como: string; mundo?: string; domina?: string }

/** ESCUELAS_V1 - una materia entera de la Academia. Los `id` de mundos, lecciones y ejercicios no se repiten entre escuelas. */
export interface Escuela {
  id: string;
  nombre: string;
  lema: string;
  /** Quién la da: recibe la clase abierta en su chat. */
  profe: "maya" | "gonzo";
  mundos: readonly Mundo[];
  competencias: Readonly<Record<string, string>>;
  insignias: readonly Insignia[];
  /** Todos los mundos abiertos desde el principio, para quien ya sabe algo. Dentro de cada uno se va en orden. */
  libre?: boolean;
  /** Reglas de esta materia para el profe, además de las comunes. */
  reglas?: readonly string[];
}
