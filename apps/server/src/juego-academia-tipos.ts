// Tipos del currículo de Luau Academy: ejercicios, lecciones y mundos.
export type Formato = "opcion" | "verdad" | "parejas" | "huecos" | "ordenar" | "escribir" | "lineas" | "predecir";

export interface Ejercicio {
  id: string;
  tipo: Formato;
  competencia: string;
  pregunta: string;
  codigo?: string;
  /** opcion, verdad, predecir y huecos: las opciones que se enseñan. */
  opciones?: string[];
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
  /** Lo que dice Gonzo al abrir la lección, en directo. */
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
  /** Sin lecciones todavía: se ve en el mapa, pero no se abre. */
  pronto?: boolean;
  lecciones: Leccion[];
  reto?: Leccion;
}
