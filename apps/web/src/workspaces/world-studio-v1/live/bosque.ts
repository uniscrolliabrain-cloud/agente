// Situaciones, caminos y vecinos del bosque de la isla y de su primera orilla subterránea.
export const BOCA = { x: 550, z: 7 };
export const RAICES = { x: -940, z: -1110 };
export const LLEGADA_BOSQUE = { x: 420, z: 37 };

export type Pulso = "reposo" | "curiosidad" | "ternura" | "tension" | "asombro";
export type VecinoBosque = { nombre: string; oficio: string; frase: string; color: string };
export type ClaroBosque = {
  id: string;
  nombre: string;
  capa: "isla" | "raices";
  x: number;
  z: number;
  tono: Pulso;
  escena: string;
  vecinos: readonly VecinoBosque[];
};
const vecino = (nombre: string, oficio: string, color: string, frase: string): VecinoBosque => ({ nombre, oficio, color, frase });

export const CLAROS_BOSQUE: readonly ClaroBosque[] = [
  { id: "umbral", nombre: "El patio de los pasos", capa: "isla", ...LLEGADA_BOSQUE, tono: "reposo",
    escena: "Hay un banco tan gastado de esperar que tiene forma de gente. Las losas ámbar salen de aquí.",
    vecinos: [
      vecino("Bruna", "Guarda del camino", "#db9c61", "La casa está abierta. Si llegaste buscando algo, puedes buscarlo después de sentarte."),
      vecino("Gajo", "Inspector de bancos", "#e7bb67", "Este banco ha aprobado tres inspecciones. No tiene respaldo para que nadie se acomode en sus opiniones."),
    ] },
  { id: "vivero", nombre: "Vivero de alitas", capa: "isla", x: 470, z: -8, tono: "ternura",
    escena: "Tres hojas atadas entre dos ramas hacen de pista. La más baja tiene marcas de aterrizajes.",
    vecinos: [
      vecino("Pizca", "Aprendiz de vuelo", "#9fcca5", "Hoy me dejaré caer de una hoja. Si eso cuenta como volar, ya tengo medio oficio."),
      vecino("Rega", "Cuidadora", "#8db4c4", "Ayer medía sus saltos. Hoy me ha pedido que le mida el viento. Es progreso."),
    ] },
  { id: "estanque", nombre: "Estanque de los nombres", capa: "isla", x: 481, z: 84, tono: "curiosidad",
    escena: "En las piedras hay nombres con el primer trazo borrado. Cada piedra queda mirando a un camino distinto.",
    vecinos: [vecino("Miga", "Cartógrafa del agua", "#78bac9", "El agua recuerda por dónde fue. Nosotros insistimos en dibujar por dónde debería ir. Compara los mapas.")] },
  { id: "alamo", nombre: "El álamo de las cartas", capa: "isla", x: 532, z: 122, tono: "reposo",
    escena: "En la corteza hay buzones diminutos. El más antiguo tiene una silla debajo.",
    vecinos: [
      vecino("Lena", "Cartera", "#b799d1", "La carta más antigua dice «vuelvo en cinco minutos». La silla sigue aquí. A mí me parece de buena educación."),
      vecino("Albo", "Árbol memorialista", "#579080", "Antes de que hubiera muelle, también había despedidas. Tenían otro sonido."),
    ] },
  { id: "boca", nombre: "La boca del bosque", capa: "isla", ...BOCA, tono: "tension",
    escena: "Las raíces dejan un hueco. Más abajo, algo hace sonar las mismas hojas que tienes a tus pies.",
    vecinos: [vecino("Tarna", "Farolera de la grieta", "#ffd182", "Las luces bajas te devuelven arriba. Las de dos ramas indican un camino que todavía no figura en mi mapa.")] },
  { id: "mirador", nombre: "El río que subió", capa: "isla", x: 603, z: 64, tono: "asombro",
    escena: "Entre las ramas hay una línea de gotas suspendidas. Una gota cae hacia arriba cuando te acercas al origen.",
    vecinos: [vecino("Oriel", "Observador de cielo", "#9baded", "Vi subir el río el día que dejaron de discutir en el valle. Puede ser coincidencia. O quizá el valle se calmó para escucharlo.")] },
  { id: "debajo", nombre: "El claro de abajo", capa: "raices", ...RAICES, tono: "asombro",
    escena: "Raíces suspendidas parecen ramas. A cierta altura les nacen hojas por los dos lados.",
    vecinos: [
      vecino("Eno", "Barquero de raíces", "#7bbbb2", "Arriba haces un puente sobre el agua. Aquí lo haces para que el agua pase por encima de ti."),
      vecino("Cáscara", "Mecánica del claro", "#aa8be1", "El puente cruje por cortesía. Los que de verdad se van a romper se quedan callados."),
    ] },
  { id: "silencio", nombre: "La casa sin eco", capa: "raices", x: -897, z: -1150, tono: "tension",
    escena: "Una mesa puesta, pan de ayer y tres sillas. La cuarta sigue arrastrándose cuando todo se queda quieto.",
    vecinos: [vecino("Ume", "Vecina de la casa", "#ba9ea1", "Si el pasillo te devuelve tu voz, escucha hasta el final. El mío tarda en equivocarse.")] },
  { id: "taller", nombre: "Taller de lluvia", capa: "raices", x: -874, z: -1085, tono: "ternura",
    escena: "Los cuencos recogen gotas a distinta altura. Al fondo alguien ha dejado una manta seca para quien llegue tarde.",
    vecinos: [
      vecino("Iria", "Afinadora de cuencos", "#77b7be", "Guarda uno para el silencio. Si tocan todos a la vez, nadie sabe que está lloviendo."),
      vecino("Silo", "Recolector de arcilla", "#d09b79", "Reparé mi cuenco de niño. El hilo dorado no lo disimula; ahora sé cuál es el mío."),
    ] },
  { id: "memoria", nombre: "La raíz de los regresos", capa: "raices", x: -820, z: -1130, tono: "curiosidad",
    escena: "Las raíces conservan marcas que solo vemos del lado de la subida. Alguien regresó con una letra más.",
    vecinos: [
      vecino("Nara", "Archivista", "#a9a7e5", "Encontré las huellas de alguien que venía a buscarme. Al llegar a la última eran las mías."),
      vecino("Seda", "Calígrafa de corteza", "#c5a5d7", "No escribas un nombre al que no quieras volver. La corteza oye mejor de lo que parece."),
    ] },
  { id: "hogar", nombre: "La mesa encendida", capa: "raices", x: -842, z: -1040, tono: "reposo",
    escena: "Hay caldo, dos lámparas y una silla que alguien acaba de sacar al camino.",
    vecinos: [
      vecino("Duna", "Cocinera", "#f0ac71", "No hace falta que cuentes lo que viste. Lo primero es saber si quieres el plato grande."),
      vecino("Faro", "Viajero de paso", "#afc487", "Me voy esta noche. Te dejo mi silla y te guardo una historia para cuando vuelva."),
    ] },
];

export const SENDAS_BOSQUE: readonly [string, string][] = [
  ["umbral", "vivero"], ["umbral", "estanque"], ["vivero", "boca"], ["estanque", "boca"], ["estanque", "alamo"],
  ["alamo", "mirador"], ["mirador", "boca"],
  ["debajo", "silencio"], ["debajo", "taller"], ["silencio", "memoria"], ["memoria", "hogar"], ["taller", "hogar"],
];

export function claroCercano(x: number, z: number, radio: number): ClaroBosque | undefined {
  let elegido: ClaroBosque | undefined;
  let distancia = radio * radio;
  for (const claro of CLAROS_BOSQUE) {
    const d = (claro.x - x) ** 2 + (claro.z - z) ** 2;
    if (d < distancia) { elegido = claro; distancia = d; }
  }
  return elegido;
}
