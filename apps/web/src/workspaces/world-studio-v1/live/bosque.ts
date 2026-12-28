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
  const isla = x >= 420 - radio && x <= 603 + radio && z >= -8 - radio && z <= 122 + radio;
  const raices = x >= -940 - radio && x <= -820 + radio && z >= -1150 - radio && z <= -1040 + radio;
  if (!isla && !raices) return undefined;
  let elegido: ClaroBosque | undefined;
  let distancia = radio * radio;
  for (const claro of CLAROS_BOSQUE) {
    const d = (claro.x - x) ** 2 + (claro.z - z) ** 2;
    if (d < distancia) { elegido = claro; distancia = d; }
  }
  return elegido;
}

/** Cada orilla tiene dos ramales y una vuelta. La dirección guarda el camino, sin acumular sectores en memoria. */
export const PRIMERA_ORILLA = 1n;
export const ramalRaices = (sector: bigint, ramal: 0 | 1) => 2n * sector + BigInt(ramal);
export const orillaAnterior = (sector: bigint) => sector > PRIMERA_ORILLA ? sector / 2n : null;

const CAPITULOS_RAICES = [
  ["Las escaleras del musgo", "Un musgo claro ha cubierto los peldaños. La savia cae del techo en gotas cuadradas.", "Nelo", "Ayer limpié el tercer peldaño. Hoy, para no dejarlo solo, han bajado las plantas del cuarto."],
  ["El mercado sin pesos", "Los cestos cuelgan del techo junto a las balanzas. Una pesa gira sola, buscando su mitad.", "Oja", "Aquí todo tiene el peso que le das. El chiste de un desconocido cuesta una cereza."],
  ["Las lámparas del viento", "Un viento suave mueve lámparas de papel. La más oscura gira sin que nadie la empuje.", "Junco", "Si se apaga la última lámpara, camina hacia la que oigas. Tenemos velas que saben toser."],
  ["El herbario de invierno", "Hay hierba nueva bajo una tela que alguien llama nieve. Las raíces la atraviesan sin romperla.", "Bisa", "Este invierno se quedó dormido. Estamos pensando en dejarle la manta otro rato."],
  ["Los platos de la luna", "Cada plato guarda un reflejo diferente. En la mesa del fondo los reflejos han empezado a hablar.", "Nubia", "El plato que brilla es mío. El que canta es de mi prima. El que hace las dos cosas no deberías tocarlo."],
  ["La estación sin tren", "Un hilillo de vapor sale de una raíz cortada. Debajo hay dos bancos y un cartel de andén.", "Tilo", "Lo perdí el día antes de que inauguraran la estación. Todavía me guardan el billete."],
  ["El país de las bolsitas", "Bolsas translúcidas con flores diminutas iluminan una plaza enterrada.", "Rizo", "Aquí aprendemos primero a abrigar una semilla y después a escribir nuestro nombre."],
  ["La marea de las semillas", "Miles de semillas han subido a la altura de una persona. Entre todas dejan un camino.", "Anta", "Las del borde quieren viajar. Las del medio solo quieren saber hasta dónde llega el borde."],
  ["El refugio de la nieve verde", "Copos de luz bajan hasta la mesa. Al tocar madera se quedan quietos, como posavasos.", "Maro", "Hay sitio. Si llegaste junto a alguien y se quedó atrás, también le hemos sacado una silla."],
  ["El huerto al otro lado", "La misma mata de fresas crece encima y debajo de un arco. Una hormiga cosecha las dos a la vez.", "Aro", "En la otra orilla los frutos salen primero. Yo les mando las flores para que sepan de dónde vienen."],
  ["El archivo de las alas", "Cientos de alas mudadas cuelgan en un corredor. Las recientes tienen escrita una fecha.", "Níspero", "Un ala sola mide el viento. Guardé la primera hasta que aprendí a despegar con las dos."],
  ["La fiesta que quedó pequeña", "Guirnaldas antiguas rodean una mesa recién barnizada. Los vecinos han traído instrumentos diminutos.", "Lúa", "Íbamos a dar una fiesta para todos. Llegaron cuatro. La fiesta fue mucho mejor cuando les hicimos sitio."],
] as const;

export function orillaDe(sector: bigint, seed: number) {
  const indice = Number((sector + BigInt(seed >>> 0)) % BigInt(CAPITULOS_RAICES.length));
  const [nombre, escena, habitante, frase] = CAPITULOS_RAICES[indice]!;
  return { nombre, escena, habitante, frase, nivel: sector.toString(2).length - 1 };
}

type RecuerdoBosque = { accion: string; sucede: string; quien: string; despues: string };
export const RECUERDOS_BOSQUE: Readonly<Record<string, RecuerdoBosque | undefined>> = {
  umbral: {
    accion: "Compartir el banco con Bruna", sucede: "Bruna corre una cesta para dejarte sitio. Durante un rato solo se oye un ala entre las hojas.",
    quien: "Bruna", despues: "Guardé sitio para ti. A Gajo le he dicho que las cestas tampoco tienen derecho a dos plazas.",
  },
  vivero: {
    accion: "Sujetar la hoja de aterrizaje", sucede: "Pizca salta. Durante un segundo la hoja se queda abajo y ella, arriba.",
    quien: "Pizca", despues: "He vuelto a saltar sin que me sujeten. De todas formas, mañana podemos cambiar la hoja por una más pequeña.",
  },
  alamo: {
    accion: "Dejar una hoja en el buzón vacío", sucede: "La corteza se abre un dedo. Cerca de la silla aparecen los surcos de una palabra nueva.",
    quien: "Albo", despues: "He guardado tu hoja junto a la carta que nunca envié. Ahora las dos tienen a alguien que las espera.",
  },
  silencio: {
    accion: "Esperar a que cese el eco", sucede: "Se oye rodar una silla. Cuando el sonido se apaga, llega el ruido tranquilo de una taza que alguien recoge.",
    quien: "Ume", despues: "La cuarta silla era de mi hermana. Ahora que sé a quién espero, el pasillo me devuelve mi voz.",
  },
  taller: {
    accion: "Dejar el cuenco pequeño para el silencio", sucede: "Iria aparta un cuenco de la lluvia. En el hueco se distingue el agua lejos de la bóveda.",
    quien: "Iria", despues: "Desde que falta ese cuenco se oye el río. Igual estaba haciendo música todo el rato.",
  },
  hogar: {
    accion: "Guardar la silla de Faro", sucede: "Duna la arrima a la mesa. La madera conserva calor al otro lado de la lámpara.",
    quien: "Duna", despues: "Faro dejó un botón para que le reconozcamos cuando vuelva. Lo he cosido al respaldo.",
  },
};
