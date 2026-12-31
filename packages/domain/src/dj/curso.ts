// CURSO_DJ_V1 - el curso de DJ desde cero, en ocho partes: lo que cuentan Gonzo o Maya, lo que enseñan en la mesa y lo que hay que conseguir. Es contenido: se corrige aquí a mano.
/** Cómo se deja la mesa antes de practicar. «clara»: dos canciones que no pegan, para tener que buscar otra. «sinBucle»: un tema corto no se repite solo. */
export type Montaje = "suenaA" | "suenanDos" | "iguala" | "sync" | "sinGravesB" | "cruceA" | "clara" | "sinBucle";
export interface Clase { id: string; titulo: string; /** Lo que cuenta, en voz alta. */ dice: string; /** Lo que dice mientras lo hace. */ mientras: string; /** Órdenes de la mesa, separadas por «;». */ ensena: string; /** Lo que toca hacer. */ haz: string; /** Quién mide si ha salido. */ reto: string; monta: readonly Montaje[]; /** Si se atasca. */ pista: string }
export interface Parte { id: string; titulo: string; lema: string; clases: readonly Clase[] }
const c = (id: string, titulo: string, reto: string, monta: Montaje[], dice: string, mientras: string, ensena: string, haz: string, pista: string): Clase => ({ id, titulo, reto, monta, dice, mientras, ensena, haz, pista });

export const CURSO_DJ: readonly Parte[] = [
  { id: "m1", titulo: "Enciende la mesa", lema: "Dos platos, un puente y ningún miedo a tocar.", clases: [
    c("platos", "Dos platos y un puente", "suena", [],
      "Esto da miedo porque tiene mil botones. Truco: son los mismos dos veces. Plato A a la izquierda, plato B a la derecha, y en medio el mezclador, que decide cuánto se oye de cada uno. Un DJ solo hace una cosa: que mientras suena uno, el otro se prepare.",
      "Le doy al PLAY del A y ya hay fiesta. Fíjate en las ondas de arriba: la línea blanca del medio es lo que suena ahora.", "cruce 0; mira play a; play a; espera 8; mira ondas; espera 8",
      "Dale al PLAY del plato A y deja que suene ocho golpes.", "El PLAY es el triángulo que hay debajo del disco ámbar."),
    c("cue", "El CUE, tu ancla", "cue", ["suenaA"],
      "El CUE es una marca en la canción. Si está sonando y lo pulsas, se para y vuelve justo ahí. Es como el punto de guardado de un juego: la lías, pulsas y nadie se ha enterado. Bueno, se enteran un poco.",
      "Mira: suena, CUE, y vuelve al principio. PLAY, y otra vez.", "play a; espera 8; mira cue a; cue a; espera 3; play a; espera 6",
      "Con A sonando, pulsa CUE y después vuelve a darle al PLAY.", "CUE está a la izquierda del PLAY. Un toque basta."),
    c("cruce", "El volumen y el puente", "cruce", ["suenanDos", "sync", "cruceA"],
      "Cada plato tiene su volumen. Y abajo, tumbado, está el crossfader: el puente. A la izquierda solo se oye A, a la derecha solo B, y en el centro los dos. Lo de alrededor se llama mezclar, y ya lo estás haciendo.",
      "Voy de A a B despacio. Ahora suenan los dos. Y ahora solo queda B.", "cruce a; play a; sync b; play b; espera 4; mira cruce; cruce 0; espera 8; cruce b; espera 6",
      "Lleva el crossfader de la A a la B, y vuelve a la A.", "Arrástralo desde donde está. Tiene que llegar a cada punta."),
  ] },
  { id: "m2", titulo: "Cuenta hasta cuatro", lema: "Si sabes contar hasta cuatro, sabes música.", clases: [
    c("golpe", "Entra con el bombo", "golpe", ["suenaA", "iguala"],
      "Oye ese pum, pum, pum. Es el bombo, y cada pum es un golpe. Todo lo que hace un DJ cae encima de un golpe. Si entras entre dos, suena como un caballo bajando escaleras.",
      "Escucha y cuenta conmigo: uno, dos, tres, cuatro. Ahora entra B.", "cruce 0; play a; espera 12; mira play b; play b; espera 8",
      "Con A sonando, dale al PLAY de B justo en un bombo.", "No mires el botón, escucha. Pulsa un pelín antes de lo que crees."),
    c("uno", "El uno manda", "uno", ["suenaA", "iguala"],
      "Los golpes van de cuatro en cuatro. A eso se le llama compás. El primero, el uno, es el jefe: ahí empiezan las cosas. En las ondas lo ves como la raya blanca más larga.",
      "Uno, dos, tres, cuatro. Uno, dos, tres, cuatro. Y en el uno, dentro.", "cruce 0; play a; mira ondas; frase; play b; espera 8",
      "Mete B justo en el uno de A: el primero de los cuatro golpes.", "Mira las ondas de arriba: cuando la raya larga llegue al centro, PLAY."),
  ] },
  { id: "m3", titulo: "A la misma velocidad", lema: "Dos canciones que corren sin adelantarse.", clases: [
    c("pitch", "Los BPM y el pitch", "pitch", [],
      "BPM son los golpes que caben en un minuto. A ciento veinte se baila; a noventa mueves la cabeza y pones cara de interesante. Si A va a una velocidad y B a otra, al rato se separan. El pitch, el deslizador largo del lado del plato, acelera o frena la canción.",
      "B va distinta de A. Muevo su pitch hasta que los dos números de arriba sean casi iguales.", "mira pitch b; pitch b -5; espera 3; pitch b -1; espera 3; pitch b -3; espera 3",
      "Sin tocar SYNC, mueve el pitch de B hasta que vaya a la velocidad de A.", "Muévelo despacio. Te voy diciendo cuánto falta."),
    c("sync", "SYNC, el piloto automático", "sync", ["suenaA"],
      "Hay un botón que hace esto solo: SYNC. ¿Es trampa? No. Es una bici con ruedines: va genial, y conviene saber montar sin ellos. Con SYNC te queda la cabeza libre para lo divertido.",
      "SYNC en B, PLAY en B, y mira cómo caen los golpes en línea.", "cruce 0; play a; espera 4; mira sync b; sync b; play b; espera 12",
      "Pon SYNC en B, dale al PLAY y deja que vayan juntas ocho golpes.", "Primero SYNC y luego PLAY, los dos en el plato turquesa."),
  ] },
  { id: "m4", titulo: "Cuadrar con el dedo", lema: "Lo que separa a quien pulsa botones de quien pincha.", clases: [
    c("cuadra", "Empuja y frena", "cuadra", ["suenanDos", "iguala"],
      "Van a la misma velocidad, pero una pisa antes que la otra. Suena a zapatilla en la lavadora. Se arregla con el borde del disco: hacia la derecha empujas, hacia la izquierda frenas. Con cariño, que no es un volante.",
      "Mira las dos ondas. Cuando los picos de arriba y de abajo se tocan, van clavadas.", "mira ondas; espera 4; mira disco b; espera 6; sync b; espera 10",
      "Roza el borde del disco B hasta que los bombos caigan juntos, y aguanta ocho golpes.", "El borde, no el centro: el centro mueve la canción entera."),
  ] },
  { id: "m5", titulo: "La frase", lema: "Las canciones hablan. No las interrumpas.", clases: [
    c("frase", "Treinta y dos golpes", "frase", ["suenaA", "sync"],
      "Ocho compases son treinta y dos golpes, y eso es una frase. Cada vez que empieza una, en la canción pasa algo: entra el bajo, se va el bombo, sube la tensión. Si metes la nueva cuando empieza una frase, parece que las escribió la misma persona.",
      "Dejo que A acabe lo que está diciendo… y entra B.", "cruce 0; sync b; play a; mira ondas; frase; play b; espera 12",
      "Mete B justo cuando A empieza una frase nueva. Te llevo la cuenta.", "Mira la cuenta atrás. En el cero, PLAY."),
    c("pega", "Elige la que pega", "pega", ["clara"],
      "Pinchar es elegir. Mira arriba: cada canción lleva sus BPM y un código, como 8A. Es el tono. Si los números son iguales o vecinos, 8 y 9, suenan amigas. Si están lejos, suenan a dos vecinos discutiendo por la ventana.",
      "Esta de B no va ni con cola. Abre la música y busca otra que pegue: sale el tanto por ciento.", "mira ondas; espera 4",
      "Cambia la canción de B por una que pegue con la de A.", "En la lista, las primeras son las que mejor siguen a la que suena. Pulsa la B de una de ellas."),
  ] },
  { id: "m6", titulo: "Uno solo con los graves", lema: "Dos bajos a la vez hacen barro.", clases: [
    c("graves", "El cambio de graves", "graves", ["suenanDos", "sync", "sinGravesB"],
      "Los graves son la parte gorda, la que notas en la tripa. Si suenan los de las dos, se pelean por la misma puerta y no pasa ninguno. Solución de portero: B entra sin graves, y en un momento le quitas los suyos a A y se los das a B.",
      "Suenan las dos, pero solo A lleva graves. Tres, dos, uno… cambio.", "cruce 0; graves b -100; sync b; play a; play b; espera 8; mira graves a; frase; graves a -100; graves b 0; espera 8",
      "Quita los graves de A y pon los de B en menos de cuatro golpes.", "Una mano en cada rueda. A hacia la izquierda, B al centro. Dos toques en una rueda la devuelven al centro."),
    c("salida", "El filtro, para despedirse", "salida", ["suenanDos", "sync"],
      "El filtro es la rueda morada. Hacia la derecha se come lo grave y la canción se queda finita, como si se alejara por un pasillo. Es la forma elegante de echar a alguien de la fiesta.",
      "Subo el filtro de A poco a poco, bajo su volumen, y nadie sabe cuándo se ha ido.", "cruce 0; sync b; play a; play b; espera 4; mira filtro a; filtro a 45; espera 3; filtro a 80; volumen a 40; espera 3; volumen a 0; espera 6",
      "Con las dos sonando, sube el filtro de A y luego baja su volumen a cero.", "Primero el filtro, después el volumen. Sin prisa."),
  ] },
  { id: "m7", titulo: "Tu primera mezcla", lema: "De una canción a otra sin que se note.", clases: [
    c("entera", "De la A a la B", "entera", ["suenanDos", "sync", "cruceA"],
      "Ya tienes todas las piezas. Ahora, seguidas: las dos cuadradas y el puente de A a B, a compás, sin silencio en medio. Si alguien pregunta qué canción es y son dos, lo has clavado.",
      "Despacito, como si el crossfader pesara. Mitad del camino… y B sola.", "cruce a; sync b; play a; play b; espera 8; cruce -40; espera 4; cruce 0; espera 4; cruce 50; espera 4; cruce b; espera 6",
      "Pasa de A a B con el crossfader, sin que se descuadren.", "Tarda por lo menos ocho golpes en cruzar."),
    c("completa", "Con todo", "completa", ["suenaA", "sync", "sinGravesB", "cruceA"],
      "La mezcla de verdad, la que hace el DJ de la casa. B espera sin graves. La metes con la frase, abres el puente, cambias los graves y te llevas la A. Cuatro cosas. Respira entre una y otra.",
      "Entra con la frase, sin graves. Puente al centro. Cambio de graves. Y puente a la B.", "cruce a; graves b -100; sync b; play a; frase; play b; cruce 0; espera 8; graves a -100; graves b 0; espera 8; cruce b; espera 6",
      "Mete B sin graves, puente al centro, cambia los graves y acaba en B.", "El orden es: PLAY de B, puente al centro, graves de A fuera, graves de B dentro, puente a la B."),
  ] },
  { id: "m8", titulo: "Tu sesión", lema: "Ahora ponle tu firma.", clases: [
    c("punto", "Puntos: guarda la mejor parte", "punto", ["suenaA"],
      "Los cuatro botones de colores de cada plato guardan sitios de la canción. El primer toque guarda, el segundo te lleva. Marca el estribillo y podrás saltar a él cuando la gente empiece a mirar el móvil.",
      "Los botones con número son los puntos. Uno por cada momento que te guste.", "play a; mira puntos a; espera 8",
      "Guarda un punto en A y, un rato después, salta a él.", "Si los botones ponen Bucles o Efectos, toca el de la izquierda hasta que ponga Puntos."),
    c("bucle", "Bucles: que se repita", "bucle", ["suenaA", "sinBucle"],
      "Un bucle repite un trozo sin parar. Sirve para alargar un final que se te acaba, o para poner nervioso a todo el mundo justo antes de soltarlo. Pide 4 u 8: con 1 pareces una alarma.",
      "Repito cuatro golpes… otra vez… y suelto.", "play a; espera 4; mira puntos a; bucle a 4; espera 12; bucle a 4; espera 4",
      "Pon un bucle de 4 o de 8 en A, déjalo dar dos vueltas y quítalo.", "Cambia los botones a Bucles. El mismo botón lo pone y lo quita."),
    c("eco", "Irse con eco", "eco", ["suenanDos", "sync"],
      "Cuando dos canciones no van al mismo paso, no se mezclan: una se va con eco y la otra entra limpia. El eco deja la última palabra flotando, y queda como si lo tuvieras planeado desde ayer.",
      "Eco en A, la paro, y su final se queda flotando encima de B.", "cruce 0; sync b; play a; play b; espera 6; mira puntos a; eco a 4; volumen a 0; para a; espera 6",
      "Mantén el Eco en A un par de golpes y baja su volumen a cero.", "Cambia los botones a Efectos y deja el dedo puesto en Eco."),
    c("sesion", "Dos seguidas", "sesion", ["suenaA", "sync", "cruceA"],
      "Última. De A a B, y de B otra vez a A, sin que se haga el silencio ni una vez. Eso ya es una sesión. Luego dale a Grabar y haz la tuya, con tu música y sin mí mirando.",
      "Un puente de ida y otro de vuelta. Entre medias, cambia la que ya no suena.", "cruce a; sync b; play a; play b; espera 4; cruce b; espera 6; cruce a; espera 6",
      "Lleva la fiesta de A a B y otra vuelta a A. Prohibido el silencio.", "Antes de cruzar, mira que el otro plato esté sonando."),
  ] },
];
export const CLASES: readonly Clase[] = CURSO_DJ.flatMap((p) => p.clases);
export const parteDe = (clase: string): Parte | undefined => CURSO_DJ.find((p) => p.clases.some((x) => x.id === clase));
/** La primera sin hacer. Acabado todo, ninguna. */
export const sigueClase = (hechas: readonly string[]): Clase | undefined => CLASES.find((x) => !hechas.includes(x.id));
