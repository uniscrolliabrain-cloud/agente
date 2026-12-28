// Fichas de habitantes de Nácar y Aérea: identidad, oficio, ubicación, colores propios, voz y reacciones al mundo.
export interface Reaccion {
  flag: string;
  texto: string;
}

export interface Perfil {
  id: string;
  nombre: string;
  oficio: string;
  zona: string;
  x: number;
  z: number;
  /** piel, ropa, acento */
  colores: [string, string, string];
  alto: number;
  ancho: number;
  gorro: 'ninguno' | 'gorro' | 'casco' | 'lazo' | 'cuernos' | 'aureola';
  equipo: 'mochila' | 'delantal' | 'chaleco' | 'capa' | 'herramientas';
  frases: string[];
  reacciones?: Reaccion[];
  relaciones?: string;
}

export const PERFILES: Perfil[] = [
  {
    id: 'sira', nombre: 'Sira Nudoazul', oficio: 'Restauradora de faroles', zona: 'N04', x: 38, z: -124,
    colores: ['#5fae94', '#e3d5b8', '#2f8f92'], alto: 1.95, ancho: 1.02, gorro: 'lazo', equipo: 'delantal',
    frases: [
      'Soy Sira. Arreglo faroles desde antes de que este barrio tuviera nombre. Eso no está muerto: está esperando que dejes de apretarlo.',
      'Los faroles del jardín no son adornos. Son raíces de luz. Si una derivación se atasca, todo el pulso de aquí abajo se vuelve sordo.',
      'No me gusta pedir ayuda, así que te diré esto una sola vez: si ves una luz apagada, mírala de cerca antes de tocar nada.',
    ],
    reacciones: [{ flag: 'farol3Reparado', texto: '¿Ya reparaste la derivación del jardín? Entonces entiendes el oficio: primero escuchar la tubería, luego girar. Gracias, viajero. Le pondré tu nombre al próximo farol que restaure.' }],
    relaciones: 'Admira a Ulo; discute con Danel por la sal del comedor.',
  },
  {
    id: 'orven', nombre: 'Orven', oficio: 'Custodio de mareas', zona: 'N06', x: 9.8, z: -205,
    colores: ['#7f9a8c', '#2c3f55', '#ffb45c'], alto: 2.05, ancho: 1.22, gorro: 'ninguno', equipo: 'capa',
    frases: [
      'Orven, custodio de la Sima. No soy rey de nada: solo cuido que la puerta no se cierre sobre quien aún no ha vuelto.',
      'La torre no es un adorno. Sube más de trescientos metros y conecta este fondo con otro cielo. Para abrir el anillo, primero hay que probar que el viaje funciona.',
      'La evidencia antes que la ceremonia. Sube, mira desde arriba y vuelve. Entonces sabremos que la ruta existe.',
    ],
    reacciones: [{ flag: 'ascensorActivado', texto: 'El anillo ya gira. Lo comprobé en la consola: ida y vuelta registradas. Ahora esta puerta vuelve a ser una promesa y no un muro.' }],
    relaciones: 'Su amistad con Iri se enfrió por una decisión del archivo.',
  },
  {
    id: 'ulo', nombre: 'Ulo', oficio: 'Aprendiz de cartografía de corrientes', zona: 'N04', x: 21.5, z: -104,
    colores: ['#e8b990', '#3f8f9c', '#ffd28a'], alto: 1.7, ancho: 0.98, gorro: 'gorro', equipo: 'mochila',
    frases: [
      '¡Ulo! Cartógrafo aprendiz, casi titulado. Estoy mapeando las corrientes, aunque las profundas me dan un poco de respeto... por altura, ¿eh?',
      'Si sigues la corriente del Jardín llegas antes al desfiladero; si sigues la de la Custodia, a la Sima. Las flechas luminosas no mienten.',
      'La tirolina del Alisio cruza de A02 a A03. Si la pruebas, vuelve y me cuentas cuánto tarda. ¡Dato verificado vale doble!',
    ],
    relaciones: 'Sira le corrige los mapas; Tesa le enseña a tensar cuerdas.',
  },
  {
    id: 'iri', nombre: 'Iri Valva', oficio: 'Archivista de ecos', zona: 'N05', x: 58, z: -161,
    colores: ['#9fb7c4', '#e6dcc8', '#2fb9b4'], alto: 1.9, ancho: 0.96, gorro: 'ninguno', equipo: 'chaleco',
    frases: [
      'Iri Valva, archivo de ecos. Aquí no guardamos verdades: guardamos quién dijo qué, cuándo y con qué voz.',
      'Puedo demostrar que alguien dijo eso. No que sucediera así. Esa diferencia es casi todo mi trabajo.',
      'Las costillas de la ballena sostienen el archivo mejor que cualquier pared. La ballena ya no opina, lo que ayuda.',
    ],
    reacciones: [{ flag: 'espiralVista', texto: '¿Viste la espiral de la ensenada? Anótalo con fecha. Si el desfiladero responde al mismo pulso, tenemos un testimonio, no una coincidencia.' }],
    relaciones: 'Colega de Oda; su amistad con Orven está tensa.',
  },
  {
    id: 'danel', nombre: 'Danel Rizo', oficio: 'Cocinero y mediador', zona: 'N04', x: 12, z: -116,
    colores: ['#e2a57f', '#ff8a73', '#ffe0ae'], alto: 1.85, ancho: 1.24, gorro: 'lazo', equipo: 'delantal',
    frases: [
      'Soy Danel, del comedor de las Tres Mareas. Cocino para quien llegue, aunque llegue discutiendo. Sobre todo si llega discutiendo.',
      'Aquí se cuece con algas dulces y sal de roca. Nada de marisco real: recetas inventadas, fuego de mentira, problemas de verdad.',
      'Sira dice que pongo demasiada sal. Yo digo que ella pone demasiada verdad en las notas de reparación.',
    ],
    relaciones: 'Le presta mesa a Olma; discute con Sira; Narel le ayuda a probar recetas.',
  },
  {
    id: 'anel', nombre: 'Anél', oficio: 'Navegante de tránsito', zona: 'N06', x: 27.4, z: -204.8,
    colores: ['#bfe9ff', '#1c2f44', '#7ff2e6'], alto: 1.7, ancho: 0.8, gorro: 'aureola', equipo: 'chaleco',
    frases: [
      'Anél, navegante de tránsito. Podemos hablar o mirar la torre. Las dos opciones cuentan como viaje.',
      'Solo sé de destinos registrados. Aérea figura en mis tablas; lo que hay más allá de sus islas, no. Reconocer lo que no sé también es parte del oficio.',
      'El ascensor está calibrado para ida y vuelta. Si subes, recuerda bajar: la torre se queda más quieta cuando la usan.',
    ],
    reacciones: [{ flag: 'ascensorActivado', texto: 'Viaje registrado: Sima, ida y vuelta. He anotado tu nombre en la bitácora. No como héroe: como viajero que volvió.' }],
    relaciones: 'Registra los viajes de Senda y las inspecciones de Orven.',
  },
  {
    id: 'tesa', nombre: 'Tesa Brisa', oficio: 'Instructora de cuerdas', zona: 'A02', x: 45, z: -225,
    colores: ['#d9a678', '#4f8a6c', '#ffd28a'], alto: 1.95, ancho: 1.0, gorro: 'lazo', equipo: 'herramientas',
    frases: [
      'Tesa Brisa. Enseño a cruzar sin miedo y sin prisa. Aquí cada arnés tiene tres anclajes: si uno cede, quedan dos.',
      'El Arco de las Cuerdas se repara todas las mañanas. Si ves un nudo mal hecho, dime cuál, no me digas que está mal en general.',
      'La tirolina del Alisio es la mejor prueba de equilibrio. Salta desde la plataforma alta, sujeta con fuerza y mira lejos, no abajo.',
    ],
    reacciones: [{ flag: 'tirolinaA02Realizada', texto: '¡Buen descenso! Lo digo en serio: soltaste a tiempo y no te torciste. Eso es técnica, no suerte. Mañana probamos el puente flexible.' }],
    relaciones: 'Trabaja con Eda; anima a Ulo.',
  },
  {
    id: 'nima', nombre: 'Nima Semilla', oficio: 'Jardinera atmosférica', zona: 'A03', x: 52, z: -191,
    colores: ['#cfe0a4', '#8a6f4c', '#ffd0dc'], alto: 1.62, ancho: 0.9, gorro: 'gorro', equipo: 'delantal',
    frases: [
      'Nima, jardinera de las Semillas Huecas. Cuido plantas que aprenden a aguantar tormentas sin quitarle sitio a las de aquí.',
      'Las semillas de esta isla se abren cuando el viento les trae un sonido que reconocen. Esta mañana se abrió una al oír la cascada.',
      'Si ves un brote nuevo, no lo toques: primero míralo. Mañana volvemos y comparamos qué cambió.',
    ],
    reacciones: [{ flag: 'tirolinaA02Realizada', texto: '¿Bajaste por la tirolina? El viento que trajiste despertó dos semillas huecas. Quedan como testigos de tu visita.' }],
    relaciones: 'Le envía semillas a Lumo; Narel aprecia sus colores.',
  },
  {
    id: 'ravel', nombre: 'Ravel Dosluces', oficio: 'Astrónomo de Asteria', zona: 'A04', x: 6.2, z: -176.5,
    colores: ['#d9b18a', '#8a7f78', '#c07a4e'], alto: 1.9, ancho: 1.0, gorro: 'casco', equipo: 'herramientas',
    frases: [
      'Ravel Dosluces, observatorio de Asteria. La Aguja no apunta a las estrellas: apunta a lo que las estrellas iluminan cuando nadie mira.',
      '¿Ves el prisma de tres caras? Separa la luz del sol en dos luces y una sombra. La sombra es lo que estudio, aunque los titulares prefieran el arcoíris.',
      'Eda cree que mis mediciones son humo. Yo creo que sus puentes son demasiado flexibles. Los dos seguimos midiendo.',
    ],
    reacciones: [{ flag: 'tirolinaA02Realizada', texto: 'Tu descenso por la tirolina dio un dato curioso: el viento cambia un instante al cruzar el Arco. Lo anoté. Si mis hipótesis sobreviven, lo publico.' }],
    relaciones: 'Rivalidad cooperativa con Eda; compara sombras con Nima.',
  },
  {
    id: 'eda', nombre: 'Eda Niebla', oficio: 'Constructora de rutas', zona: 'A02', x: 51, z: -230.5,
    colores: ['#d8b99c', '#7a6a55', '#7ff2e6'], alto: 1.88, ancho: 1.06, gorro: 'gorro', equipo: 'herramientas',
    frases: [
      'Eda Niebla. Construyo puentes que se puedan reparar con madera, cuerda y mineral. Lo demás son adornos caros.',
      'El puente flexible de A02 a A03 aguanta más de lo que parece; el textil de A03 a A04 es otro cantar. Mira dónde pisas y pisa donde miraste.',
      'Ravel dice que tengo prisa. Tiene razón. Por eso pruebo cada anclaje dos veces antes de cruzarlo yo misma.',
    ],
    relaciones: 'Rival cooperativa de Ravel; revisa estructuras con Tesa.',
  },
  {
    id: 'senda', nombre: 'Senda', oficio: 'Exploradora de Horizonte', zona: 'A01', x: 13.2, z: -197.8,
    colores: ['#e0b68f', '#c99a52', '#ffe2b8'], alto: 1.86, ancho: 0.98, gorro: 'gorro', equipo: 'capa',
    frases: [
      'Soy Senda. Volví de Horizonte con más preguntas que recuerdos, y con más recuerdos de los que puedo explicar.',
      'Este es el mapa que voy dibujando. Le faltan rutas que todavía no puedo nombrar, y eso no lo hace un mal mapa.',
      'Busco a una colega que se quedó en otra estación. Si alguien habla de ella, quiero oírlo: un testimonio no es una prueba, pero ayuda a no perderla.',
    ],
    reacciones: [{ flag: 'ascensorActivado', texto: 'Así que el ascensor vuelve a subir y bajar. Anél me dejará ver la bitácora. Con eso y tus pasos por las islas, puedo empezar un mapa colectivo.' }],
    relaciones: 'Compara rutas con Ulo; ayuda en el muelle.',
  },
];

// Segunda tanda (MT02): barrios, comedor, jardines, clínica, arrecife, talleres, mercado, cementerio, umbral y asamblea.
export const PERFILES_BARRIOS: Perfil[] = [
  {
    id: 'marea', nombre: 'Marea Cimbra', oficio: 'Arquitecta vecinal', zona: 'N07', x: -6, z: -134,
    colores: ['#d9b28c', '#4f8f58', '#ffe6b8'], alto: 2.0, ancho: 1.08, gorro: 'ninguno', equipo: 'mochila',
    frases: ['Marea Cimbra, arquitecta del Revés. Si necesitas pedir perdón a la puerta para entrar, es una mala puerta.', 'Mido entradas y salidas antes de mover una piedra. Lumo me cuenta dónde se pierde la gente; yo dibujo cómo dejar de perderse.'],
    relaciones: 'Amiga y rival cordial de Lumo; trabaja con Nevo y Eiro.',
  },
  {
    id: 'lumo', nombre: 'Lumo Nidal', oficio: 'Cuidador de hogares', zona: 'N07', x: -9, z: -140,
    colores: ['#e8c7a2', '#c98a5c', '#7ff2e6'], alto: 1.8, ancho: 1.2, gorro: 'gorro', equipo: 'chaleco',
    frases: ['Lumo Nidal. Ayudo a que las casas se lean desde lejos: una luz aquí, una curva allá.', 'Ofrezco ayuda a todo el mundo y casi nunca la pido. Marea dice que es mi única pared sin puerta.'],
    relaciones: 'Marea es su amiga y rival cordial; Nima le envía semillas.',
  },
  {
    id: 'olma', nombre: 'Olma Caracola', oficio: 'Conservadora del bazar', zona: 'N08', x: 4, z: -150,
    colores: ['#d6a57f', '#c07a4e', '#ffd0a8'], alto: 1.76, ancho: 1.02, gorro: 'lazo', equipo: 'delantal',
    frases: ['Olma Caracola, del bazar. La utilidad de esto es que todavía nadie ha descubierto para qué sirve.', 'Regateo en broma y regalo lo valioso a quien sé que lo va a cuidar. Si me preguntas el precio, te diré su historia.'],
    relaciones: 'Danel le presta espacio; Oda le cuestiona procedencias.',
  },
  {
    id: 'narel', nombre: 'Narel Salina', oficio: 'Cocinera experimental', zona: 'N09', x: 54, z: -110,
    colores: ['#e6b38c', '#f1e5cf', '#ff9fb2'], alto: 1.78, ancho: 0.96, gorro: 'lazo', equipo: 'delantal',
    frases: ['Narel Salina. Combino tres tradiciones de barrio en un plato que todavía no existe: dulce de alga, humo de roca, acidez de semilla.', 'Improviso, sí, pero anoto cada cambio. Danel me apoya y Tilo exagera mis recetas cuando las cuenta.'],
    relaciones: 'Danel la apoya; Vela le trae plantas; Tilo cuenta sus recetas.',
  },
  {
    id: 'tilo', nombre: 'Tilo Espuma', oficio: 'Cronista de historias pequeñas', zona: 'N09', x: 52, z: -112,
    colores: ['#e8c0a0', '#3f7f9c', '#ffd28a'], alto: 1.72, ancho: 0.9, gorro: 'gorro', equipo: 'mochila',
    frases: ['Tilo Espuma, cronista. Cuento lo que pasa en las esquinas, aunque a veces la historia sale más guapa de lo que fue.', 'Iri me pide que señale qué es cuento inventado. De acuerdo: lo que voy a contarte pasó casi todo, y lo casi es importante.'],
    relaciones: 'Iri le pide rigor; Olma le presta objetos para sus relatos.',
  },
  {
    id: 'vela', nombre: 'Vela Unda', oficio: 'Botánica de corrientes', zona: 'N10', x: -23, z: -44,
    colores: ['#bfe2c8', '#2f7f78', '#a8f0ff'], alto: 1.86, ancho: 0.95, gorro: 'ninguno', equipo: 'delantal',
    frases: ['Vela Unda. Observemos una vez más; que nos guste no significa que funcione.', 'Cultivo flora en el Jardín del Pulso Lento. Cada brote nuevo se registra con fecha, sombra y corriente.'],
    relaciones: 'Suro es su discípulo; Sira le pide luz para los faroles.',
  },
  {
    id: 'suro', nombre: 'Suro Junco', oficio: 'Aprendiz de jardinero', zona: 'N10', x: -20, z: -50,
    colores: ['#d2d8a8', '#5f8f58', '#ffe0ae'], alto: 1.7, ancho: 0.88, gorro: 'gorro', equipo: 'delantal',
    frases: ['¡Suro! Quiero una flor que se ilumine cuando pase una criatura. Todavía no funciona, pero ya tengo tres dibujos y dos nombres.', 'Vela me enseñó a comparar. Antes probaba una cosa y me desanimaba si fallaba; ahora pruebo dos y anoto.'],
    relaciones: 'Aprende de Vela; Narel aprecia sus colores.',
  },
  {
    id: 'oren', nombre: 'Oren Filo', oficio: 'Custodio de fauna', zona: 'N11', x: -44, z: -62,
    colores: ['#9fb8c8', '#5f86a8', '#dff4ff'], alto: 1.94, ancho: 1.1, gorro: 'ninguno', equipo: 'chaleco',
    frases: ['Oren Filo, clínica de las Aletas. Cuido criaturas para devolverlas al arrecife, no para quedármelas.', 'Fisol aprende rápido. Pero le recuerdo: la curiosidad no es posesión. Mirar no es atrapar.'],
    relaciones: 'Fisol aprende de él; habla con Vela.',
  },
  {
    id: 'fisol', nombre: 'Fisol', oficio: 'Joven observador de aletas', zona: 'N03', x: -31.5, z: -70,
    colores: ['#e4c4a4', '#3f8f9c', '#ffd0a8'], alto: 1.64, ancho: 0.95, gorro: 'gorro', equipo: 'mochila',
    frases: ['Fisol. Estoy documentando las criaturas del desfiladero sin asustarlas. Boro solo se acerca si el agua está tranquila, no porque yo lo llame.', 'Anoto cada acercamiento y cada retirada. Si se va, también es un dato.'],
    relaciones: 'Acompaña a Oren; observa a Boro con respeto.',
  },
  {
    id: 'armi', nombre: 'Armi Reflujo', oficio: 'Constructor de resonadores', zona: 'N12', x: -46, z: -98,
    colores: ['#d9b094', '#8a6f9c', '#7ff2e6'], alto: 1.84, ancho: 1.02, gorro: 'ninguno', equipo: 'herramientas',
    frases: ['Armi Reflujo, resonadores. Eso suena a éxito. Ahora comprobemos si lo es.', 'Exijo silencio para medir y luego me emociono con cualquier ruido inesperado. Aixa dice que soy poco científico; yo digo que soy honesto.'],
    relaciones: 'Aixa discute sus mediciones.',
  },
  {
    id: 'aixa', nombre: 'Aixa Sonda', oficio: 'Investigadora de señales', zona: 'N12', x: -43, z: -94,
    colores: ['#e8c8b0', '#5f6f8a', '#ffd28a'], alto: 1.8, ancho: 0.9, gorro: 'lazo', equipo: 'chaleco',
    frases: ['Aixa Sonda. Prefiero una evidencia aburrida a una leyenda preciosa. Aunque, para ser justa, colecciono las rarezas que descarto.', 'La señal del arrecife repite cada tanto. Puede ser un resonador mal calibrado o algo que aún no sabemos nombrar.'],
    relaciones: 'Discute con Armi; visita a Iri en el archivo.',
  },
  {
    id: 'nevo', nombre: 'Nevo Puente', oficio: 'Fabricante de herramientas accesibles', zona: 'N13', x: 62, z: -136,
    colores: ['#c99f7f', '#8a7f6a', '#c07a4e'], alto: 1.82, ancho: 1.06, gorro: 'ninguno', equipo: 'herramientas',
    frases: ['Nevo Puente, talleres de la Luz Tenaz. Muéstrame el fallo y lo probamos juntos; si no se puede reparar con piezas sencillas, no sirve.', 'Diseño mecanismos complicados para defender la sencillez. Parece contradictorio, pero funciona.'],
    relaciones: 'Colabora y discute con Sira; Marea le encarga apoyos.',
  },
  {
    id: 'sima', nombre: 'Sima Cauce', oficio: 'Coordinadora de transporte', zona: 'N14', x: 40, z: -178,
    colores: ['#d6b090', '#3f7fa0', '#ffe0ae'], alto: 1.86, ancho: 0.98, gorro: 'gorro', equipo: 'chaleco',
    frases: ['Sima Cauce, mercado vertical. Organizo rutas que no dejen a ningún barrio sin acceso y que molesten lo menos posible a la fauna.', 'Delegar me cuesta. Pero una red que depende de una sola persona no es una red: es un cuello.'],
    relaciones: 'Ulo aporta mapas; Vela pide zonas silenciosas; Eiro coordina con ella.',
  },
  {
    id: 'oda', nombre: 'Oda Caliza', oficio: 'Arqueóloga de formas', zona: 'N15', x: 58, z: -206,
    colores: ['#d9b8a0', '#7a7f86', '#ffd28a'], alto: 1.88, ancho: 1.0, gorro: 'casco', equipo: 'mochila',
    frases: ['Oda Caliza, cementerio de las Formas. Documento lo que queda antes de tocar nada; no todo hallazgo debe poseerse.', 'Iri es colega. Con Olma discuto a menudo sobre de dónde vienen las piezas del bazar.'],
    relaciones: 'Colega de Iri; discute el origen de piezas con Olma.',
  },
  {
    id: 'neris', nombre: 'Neris Pliegue', oficio: 'Investigadora de anomalías', zona: 'N16', x: 76, z: -224,
    colores: ['#c4b8d9', '#5f5a78', '#a8b0ff'], alto: 1.84, ancho: 0.94, gorro: 'gorro', equipo: 'mochila',
    frases: ['Neris Pliegue. En el Umbral de Agua Doble no invento destinos: describo lo que mis anillos alcanzan a medir.', 'Prefiero preguntar antes de cruzar. La cautela para otros y la curiosidad propia no siempre duermen en la misma habitación.'],
    relaciones: 'Conversa con Aixa; nunca inventa destinos de tránsito.',
  },
  {
    id: 'eiro', nombre: 'Eiro Trenza', oficio: 'Facilitador de la asamblea', zona: 'N17', x: 76, z: -148,
    colores: ['#d9b89c', '#8a8f6a', '#ffd0a8'], alto: 1.9, ancho: 1.0, gorro: 'lazo', equipo: 'capa',
    frases: ['Eiro Trenza, asamblea de los Tres Anillos. Resumo posiciones sin declarar vencedor; la decisión sale de las reglas, no de mi voz.', 'Pido concisión y luego me extiendo cuando algo me preocupa. Nadie es perfecto en una reunión larga.'],
    relaciones: 'Coordina con Marea, Vela, Sima y Orven; descansa en N18.',
  },
];

export const TODOS_LOS_PERFILES: Perfil[] = [...PERFILES, ...PERFILES_BARRIOS];
