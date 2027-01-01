// TALLER_MANGA_V1 - el taller de manga de Maya: ocho prompts seguidos, lo que se elige en cada uno, los duelos de prompts y las láminas para dibujar a mano. Es contenido: se corrige aquí a mano.
/** `foto` nombra una imagen; con `casilla`, un trozo de una hoja de 3 por 2. */
export interface Foto { hoja: string; casilla?: number }
export interface Opcion { id: string; texto: string; /** Lo que pasa al prompt. */ pide: string; /** Lo que suelta Maya al elegirla. */ dice: string; foto?: Foto }
export interface Eleccion { id: string; pregunta: string; /** El ejemplo de «La mía». */ mia: string; opciones: readonly Opcion[] }
export interface Duelo { pregunta: string; prompts: readonly { texto: string; bien?: true; dice: string }[]; truco: string }
export interface Mano { titulo: string; lamina: string; /** Una frase por casilla de la lámina. */ pasos: readonly [string, string, string, string]; /** Son cuatro ejemplos, no cuatro fases. */ sueltas?: true; /** La hoja del personaje a color. */ ficha?: string }
export interface PasoManga { id: string; pieza: string; titulo: string; dice: string; elige: readonly Eleccion[]; duelo: Duelo; /** El reto. */ mano: Mano; /** Algo más fácil para soltar la mano. */ calienta?: Mano }

const o = (id: string, texto: string, pide: string, dice: string, foto?: Foto): Opcion => ({ id, texto, pide, dice, ...(foto ? { foto } : {}) });
const hoja = (nombre: string, casilla: number): Foto => ({ hoja: nombre, casilla });

export const TALLER: readonly PasoManga[] = [
  { id: "mundo", pieza: "Dónde", titulo: "Elige un sitio donde pasen cosas raras", dice: "Todo manga empieza igual: alguien está en un sitio y ese sitio tiene un problema. Mira las fotos y quédate con la que te haga pensar «¿y aquí qué ha pasado?». Si ninguna te lo hace, invéntate otra.",
    elige: [
      { id: "mundo", pregunta: "¿Dónde pasa tu historia?", mia: "Un supermercado abandonado en la Luna", opciones: [
        o("azoteas", "Azoteas bajo la lluvia", "las azoteas de una ciudad enorme bajo la lluvia, con neones reflejados en los charcos", "Misterio y pies mojados. Buen comienzo.", { hoja: "azoteas" }),
        o("instituto", "El instituto donde nada es normal", "un aula al atardecer con las sillas flotando y una taquilla que da al fondo del mar", "O sea, un lunes.", { hoja: "instituto" }),
        o("tren", "Un tren sobre las nubes", "el techo de un tren de vapor que cruza un mar de nubes entre islas flotantes", "Sin cinturón ni nada. Tu madre no puede leer este manga.", { hoja: "tren" }),
        o("mercado", "El mercado de los monstruos", "un mercado nocturno de monstruos con farolillos de papel y puestos de sueños en tarros", "Regatea siempre. El fantasma sube los precios.", { hoja: "mercado" }),
        o("estadio", "Un deporte sin gravedad", "un estadio donde la gravedad cambia de lado y los equipos corren por las paredes", "Fuera de juego por el techo. El árbitro ha dimitido.", { hoja: "estadio" }),
        o("faro", "El faro del fin del mundo", "un faro sobre un mar inmóvil lleno de robots gigantes oxidados y cubiertos de flores", "Precioso, triste y con sitio para aparcar.", { hoja: "faro" }),
      ] },
      { id: "momento", pregunta: "¿Qué ambiente hay cuando empieza?", mia: "Justo antes de una tormenta de arena", opciones: [
        o("noche", "Noche cerrada", "de noche, con una sola luz encendida", "Una sola luz. Ya hay tensión y solo hemos pulsado un interruptor."),
        o("tarde", "Atardecer", "al atardecer, con sombras largas", "Las sombras largas dibujan solas. Truco de vagos profesionales."),
        o("niebla", "Niebla", "con una niebla que tapa el fondo", "La niebla ahorra dibujar el fondo. Yo no he dicho nada."),
        o("mediodia", "Mediodía a pleno sol", "a mediodía, con un sol que aplasta y sombras muy negras", "Da miedo de día, que tiene más mérito."),
      ] },
    ],
    duelo: { pregunta: "Quieres que la IA dibuje tu ciudad. ¿Qué prompt le mandas?", truco: "Un sitio se cuenta con dos o tres cosas que se puedan ver. Si no se puede señalar con el dedo, la IA se lo inventa.", prompts: [
      { texto: "Una ciudad chula de manga.", dice: "«Chula» para la IA puede ser un parking. No ha visto lo que tienes en la cabeza." },
      { texto: "Azotea de noche, llueve. Neones rosas en los charcos. Al fondo, una sola ventana encendida.", bien: true, dice: "Eso es. Dónde, qué tiempo hace y un detalle que da curiosidad. Ya quiero saber quién vive en esa ventana." },
      { texto: "Una ciudad con dragones, naves, un volcán, tres lunas, ninjas, un río, una boda y mi primo.", dice: "Con ocho cosas a la vez no manda ninguna. Deja dos. Tu primo puede salir en el tomo dos." },
    ] },
    mano: { titulo: "Una calle con profundidad", lamina: "g1", pasos: ["Pinta el horizonte, una raya de lado a lado. Pon un punto en medio y saca rayas suaves desde él.", "Las casas son cajas: lo que se aleja sigue esas rayas y encoge. Lo de arriba también.", "Puertas, ventanas y farolas, más pequeñas cuanto más cerca del punto.", "Repasa en negro y mancha sin miedo árboles, farolas y ventanas. Acabas de dibujar en 3D sin ordenador."] },
    calienta: { titulo: "Una casa en tres líneas", lamina: "f1", pasos: ["Un rectángulo. Ya está. No hay truco.", "Un triángulo encima que sobresalga por los lados. Busca primero la punta, justo en el medio.", "Puerta y ventana descolocadas, cada una a una altura. Si las pones simétricas, le sale cara.", "Cielo, nube y hierba en cuatro trazos. Tus fondos de viñeta empiezan así."] } },

  { id: "prota", pieza: "Quién", titulo: "Un personaje que se reconozca de lejos", dice: "Prueba de fuego: si a tu personaje le quitas el color y solo queda la sombra, ¿se sabe quién es? Pues elige a alguien con una silueta rara y dale una manía. La gente perfecta es un muermo.",
    elige: [
      { id: "prota", pregunta: "¿Quién protagoniza esto?", mia: "Una chica con abrigo gigante y una mochila que respira", opciones: [
        o("repartidora", "La repartidora", "una repartidora con casco de moto, flequillo negro y sonrisa de lado", "Llega tarde a todo menos a los problemas.", hoja("protas", 0)),
        o("inventor", "El inventor chamuscado", "un inventor flaco con gafas gordas, pelo tieso chamuscado y guantes enormes", "Su último invento funcionó. Por eso ya no tiene cejas.", hoja("protas", 1)),
        o("portera", "La portera", "una portera de fútbol con venda en la frente, mirada de fuego y guantes gastados", "Para balones, meteoritos y conversaciones incómodas.", hoja("protas", 2)),
        o("dormilon", "El del gato en la cabeza", "un chico dormilón con capucha y un gato gordo dormido encima de la cabeza", "El listo es el gato. Nadie se lo ha dicho.", hoja("protas", 3)),
        o("robot", "La robot novata", "una robot novata de metal blanco, con coleta de cables y un tornillo suelto en la sien", "Lleva despierta tres días y ya odia los lunes.", hoja("protas", 4)),
        o("cocinero", "El cocinero", "un cocinero grandote de pelo rizado, con delantal y un cucharón al hombro como si fuera una espada", "Resuelve los conflictos con sopa. A veces dentro del plato.", hoja("protas", 5)),
      ] },
      { id: "rareza", pregunta: "¿Qué tiene de raro?", mia: "Estornuda cada vez que miente", opciones: [
        o("sombra", "Su sombra va por libre", "con una sombra que hace un gesto distinto al suyo", "Barato de dibujar y da un repelús estupendo."),
        o("nunca", "Nunca se quita los guantes", "con guantes desparejados que nunca se quita", "Tarde o temprano se los quita. Apúntatelo: eso es un capítulo entero."),
        o("habla", "Habla con las cosas", "hablando muy en serio con un objeto que lleva en la mano", "Y un día, una cosa contesta."),
        o("pelo", "El pelo delata lo que siente", "con el pelo de punta según lo que siente", "Se acabó mentir. Y la gomina."),
      ] },
    ],
    duelo: { pregunta: "¿Con cuál sale tu personaje igual la segunda vez que lo pidas?", truco: "Elige tres rasgos que se vean y repítelos siempre con las mismas palabras. Es su DNI.", prompts: [
      { texto: "Una chica guapa con estilo.", dice: "Va a salirte una distinta cada vez, y ninguna será la tuya." },
      { texto: "Una chica valiente que lo pasó mal de pequeña pero nunca se rinde.", dice: "Bonito, y útil para la historia. Pero el pasado no se ve en un dibujo. ¿Qué lleva puesto?" },
      { texto: "Una chica con flequillo negro recto, chubasquero amarillo dos tallas grande y una bota de cada color.", bien: true, dice: "Tres rasgos y ya la reconozco de espaldas, de lejos y resfriada." },
    ] },
    mano: { titulo: "Una cara de frente", lamina: "g2", pasos: ["Un huevo con la barbilla abajo. Una raya vertical por el medio y otra para los ojos, hacia la mitad de la cabeza. Sí, tan abajo.", "Los ojos sobre la raya, con el hueco de otro ojo entre los dos. Orejas a su altura, nariz mínima y boca corta.", "El pelo va en mechones gordos que salen del mismo sitio. No pintes pelos uno a uno, que se hace de noche.", "Pasa a tinta y borra las guías. ¿Un ojo más alto que otro? Bienvenido al club, somos muchísimos."] },
    calienta: { titulo: "Un gato de frente", lamina: "f2", pasos: ["Un círculo aplastado, con la cruz dentro, y dos orejas en las esquinas.", "Repasa por fuera y mete otra oreja dentro de cada oreja.", "Ojos sobre la raya, muy separados, con su brillo. La nariz, justo debajo del cruce.", "Tres bigotes por lado que se salgan de la cara. Un gato sin bigotes es una patata con orejas."] } },

  { id: "deseo", pieza: "Por qué", titulo: "Que quiera algo y le salga fatal", dice: "Un personaje mola cuando quiere algo muchísimo y él mismo es el problema. Quiere hacerse amigo de alguien, pero no sabe callarse. Ahí ya hay manga. Y risa. Y pena, que también vende.",
    elige: [
      { id: "quiere", pregunta: "¿Qué quiere más que nada?", mia: "Recuperar una carta que mandó por error", opciones: [
        o("encontrar", "Encontrar a alguien", "busca a alguien que desapareció", "Pregunta gorda para el final: ¿y si no quería que le encontraran?"),
        o("ganar", "Ganar una sola vez", "quiere ganar aunque sea una vez en su vida", "Aunque sea al parchís. Se empieza por algo."),
        o("casa", "Volver a casa", "quiere volver a casa", "Clásico. Pregúntate qué se encuentra al llegar."),
        o("secreto", "Que nadie descubra su secreto", "esconde un secreto y teme que se sepa", "Todo el mundo lo sabe en la página dos menos él."),
      ] },
      { id: "pero", pregunta: "¿Y cuál es su problema?", mia: "Se ríe cuando se pone nervioso", opciones: [
        o("impulso", "Primero actúa y luego piensa", "se lanza sin pensar", "Muy útil: los líos se te escriben solos."),
        o("ayuda", "Nunca pide ayuda", "nunca pide ayuda, aunque la necesite", "Ya sabemos qué tendrá que aprender al final. Shhh."),
        o("mentira", "Miente fatal", "miente fatal y se le nota en la cara", "Y con la cara así de grande, que es manga."),
        o("miedo", "Le da miedo justo eso", "le tiembla todo el cuerpo, pero sigue adelante", "Valiente no es quien no tiene miedo. Es quien va igual, con las piernas de flan."),
      ] },
    ],
    duelo: { pregunta: "Tu personaje está triste. ¿Cómo se lo pides a la IA?", truco: "No digas el sentimiento: di qué hace el cuerpo. Manos, hombros, ojos y hacia dónde mira.", prompts: [
      { texto: "Está sentado de espaldas, con los hombros caídos. Sujeta dos entradas y mira la silla vacía de al lado.", bien: true, dice: "Ay. No has escrito «triste» ni una vez y ya necesito un pañuelo." },
      { texto: "Un chico muy, muy, muy triste.", dice: "Más «muy» no da más pena. Te saldrá uno con una lágrima de catálogo." },
      { texto: "Un chico triste por todo lo que le pasó con su mejor amigo en verano.", dice: "La IA no estuvo en ese verano. Enséñale lo que se ve hoy." },
    ] },
    mano: { titulo: "Un ojo que diga algo", lamina: "g3", pasos: ["Dos curvas que se juntan en punta por fuera. La de arriba manda: es más alta y luego irá más gorda.", "El iris es un óvalo alto y el párpado le tapa un trozo. Si lo dejas entero, parece asustado. A veces te conviene.", "Pupila, dos brillos blancos, pestañas hacia fuera y la ceja. La ceja es la que actúa: súbela y bájala, a ver qué pasa.", "Oscurece la parte de arriba del iris, aclara la de abajo y pon sombra bajo la ceja. Ya te está mirando. De nada."] },
    calienta: { titulo: "El brote: todo ojos", lamina: "f3", ficha: "color3", pasos: ["Una bola, una cruz un poco curvada y dos hojas arriba. Marca solo dónde van los ojos.", "Un círculo dentro de otro. Cuanto más separados, más despistado parece.", "Mira cómo cambia si mueves las pupilas al mismo lado. Ya está pensando en algo.", "Negro dentro, brillo blanco y boca diminuta. Cuando el ojo es grande, la boca sobra."] } },

  { id: "otro", pieza: "Con quién", titulo: "Alguien que le lleve la contraria", dice: "Un prota solo habla con la pared, y la pared no tiene buenos diálogos. Necesitas a alguien que quiera otra cosa. No hace falta que sea malo: basta con que tenga razón a ratos. Eso fastidia muchísimo más.",
    elige: [
      { id: "otro", pregunta: "¿Con quién se cruza?", mia: "Una abuela campeona de videojuegos", opciones: [
        o("elegante", "El rival perfecto", "un rival elegante de pelo plateado con capa corta", "Plancha la capa. Ya lo odio un poquito.", hoja("otros", 0)),
        o("directora", "La directora", "una directora altísima y afilada, con paraguas negro y sonrisa inquietante", "No te castiga: te sonríe. Es peor.", hoja("otros", 1)),
        o("peludo", "El monstruo tímido", "un monstruo peludo, azul y enorme, muy tímido, con una taza diminuta", "Tres metros de bicho pidiendo perdón por ocupar sitio.", hoja("otros", 2)),
        o("pato", "El pato con corbata", "un pato muy serio con corbata y maletín", "Nadie pregunta por qué es un pato. Él tampoco.", hoja("otros", 3)),
        o("fantasma", "El fantasma que llega tarde", "un fantasma translúcido con mochila y cara de llegar tarde", "Lleva cien años sin entregar un trabajo de Lengua.", hoja("otros", 4)),
        o("hermana", "La hermana con un plan", "una niña con dos coletas, casco de cartón y un plan malvado en un papel arrugado", "La más peligrosa de la lista. Con diferencia.", hoja("otros", 5)),
      ] },
      { id: "papel", pregunta: "¿Y qué pinta en la historia?", mia: "Le debe un favor desde hace años", opciones: [
        o("rival", "Quiere lo mismo, y va ganando", "que compite con él y va por delante", "Perfecto. Nada pica más que alguien mejor que tú y encima majo."),
        o("equipo", "Le ayuda, a su manera", "que intenta ayudarle y lo lía todo más", "Con ayudas así, quién necesita enemigos."),
        o("dudoso", "No se sabe de qué lado está", "que sonríe sin que se sepa de qué lado está", "Que la duda dure. Cuanto más tarde lo digas, mejor."),
      ] },
    ],
    duelo: { pregunta: "Dos personajes en una viñeta. ¿Cuál se entiende?", truco: "Con dos personajes, di quién va delante, quién detrás y qué hace cada uno. Uno manda en la viñeta.", prompts: [
      { texto: "Los dos se miran mal.", dice: "¿Quiénes son los dos? La IA va a poner a dos señores que pasaban por ahí." },
      { texto: "Delante y de espaldas, la repartidora aprieta los puños. Al fondo, pequeño, el pato con corbata la espera sentado.", bien: true, dice: "Delante, detrás, y qué hace cada cual. Y da miedo un pato, que ya es nivel." },
      { texto: "Una pelea épica con muchos personajes, todos importantes.", dice: "Si todos son importantes, sale una foto de fin de curso con golpes." },
    ] },
    mano: { titulo: "Cara de villana", lamina: "g4", pasos: ["Gira el círculo: la raya del medio se curva hacia donde mira. Eso son los tres cuartos.", "Cejas en pico hacia dentro, ojos finos y la sonrisa solo de un lado. Ensáyala en el espejo, nadie te ve.", "Pelo y un cuello de abrigo enorme. Los malos siempre tienen frío.", "Media cara en negro macizo. No la sombrees: píntala entera. Media cara tapada, el doble de mala."] },
    calienta: { titulo: "El murciélago: lindo con colmillo", lamina: "f4", ficha: "color4", pasos: ["Un huevo, orejas más grandes de lo razonable y dos alitas a los lados.", "Repasa la silueta. Si solo con ella ya se sabe qué es, vas bien.", "La cara, y un solo colmillo. Uno. Con dos es vampiro; con uno, es alguien que trama algo.", "Borra las guías y afina las alas. Ahora prueba a bajarle las cejas: villano de bolsillo."] } },

  { id: "golpes", pieza: "Qué pasa", titulo: "Una historia en cuatro golpes", dice: "En Japón hay un truco viejísimo para contar algo corto. Cuatro golpes: empieza, sigue, ¡giro! y final. El giro no hace falta que sea una explosión. Vale con una puerta que no debería estar abierta.",
    elige: [
      { id: "lio", pregunta: "Todo iba normal y entonces…", mia: "Suena un teléfono que no está enchufado", opciones: [
        o("carta", "Llega un paquete con su nombre", "abre un paquete que lleva su nombre y se queda con la boca abierta", "Remitente: él mismo, dentro de diez años. O publicidad. Tú sabrás."),
        o("puerta", "Se abre una puerta que no estaba", "se asoma a una puerta que ayer no estaba ahí", "Regla del manga: siempre se entra. Regla de la vida: ni se te ocurra."),
        o("reto", "Alguien le reta delante de todos", "acepta un reto delante de todo el mundo, señalando con el dedo", "Ha dicho que sí antes de oír de qué iba. Un clásico."),
      ] },
      { id: "giro", pregunta: "¡Giro! Resulta que…", mia: "El gato era quien mandaba desde el principio", opciones: [
        o("alreves", "Lo había entendido todo al revés", "se da cuenta, con los ojos como platos, de que lo había entendido todo al revés", "Vuelve atrás y deja una pista en la viñeta dos. Quien relea te aplaudirá."),
        o("amigo", "Quien estorbaba le estaba protegiendo", "descubre a quien le estorbaba poniéndose delante para protegerle", "Yo no lloro. Es la tinta."),
        o("el", "El lío lo ha montado él mismo", "encuentra su propia firma en el centro del problema", "Incómodo, gracioso y muy difícil de explicar en casa."),
      ] },
      { id: "final", pregunta: "¿Cómo acaba este capítulo?", mia: "Se sientan a cenar como si nada", opciones: [
        o("puerta", "Con otra puerta abierta", "mira hacia fuera de la viñeta, donde aparece una sombra nueva", "Continuará. La palabra más cruel del mundo."),
        o("risa", "Con una tontería", "se ríe a carcajadas, con la ropa hecha un desastre", "Después del susto, la risa entra el doble."),
        o("silencio", "En silencio", "se queda en silencio, de espaldas, mientras amanece", "Una viñeta sin palabras. Hay que tener valor, y queda de lujo."),
      ] },
    ],
    duelo: { pregunta: "¿Cuál cabe en UNA viñeta?", truco: "Una viñeta es una foto: un solo instante. Si en tu prompt sale «y luego», son dos viñetas.", prompts: [
      { texto: "Corre, tropieza, se cae, se levanta y luego abre la puerta.", dice: "Eso es media página. La IA lo mezcla todo y le salen cuatro piernas." },
      { texto: "En el aire, a medio tropezón: un pie fuera del suelo, la mano a un palmo del pomo.", bien: true, dice: "El instante justo antes. El lector pone el batacazo gratis." },
      { texto: "Una escena de acción muy emocionante.", dice: "¿Qué acción? Emocionante me lo tiene que parecer a mí, no lo pongas tú." },
    ] },
    mano: { titulo: "Un cuerpo corriendo", lamina: "g5", pasos: ["Un monigote echado hacia delante: de la cabeza al pie de atrás, una sola línea. Si está recto, no corre: espera el bus.", "Rellena el monigote con latas y cajas. Brazo de un lado, pierna del otro. Compruébalo andando por el pasillo.", "La ropa y el pelo se van hacia atrás. Eso es lo que hace que corra, no las piernas.", "Tinta. Si parece tieso, inclina más la línea del principio. En manga, pasarse es quedarse corto."] },
    calienta: { titulo: "El pollo de fuego", lamina: "f5", ficha: "color5", pasos: ["Un círculo para la cabeza dentro de otro más gordo para el cuerpo. La llama sale del centro.", "Repasa el cuerpo de un tirón. La llama, con curvas que acaban en punta, cada una a su altura.", "Ojos, pico y patas. Las patas, cortas y abiertas: así pesa.", "Sombra debajo para que pise el suelo. Ahora dibújalo inclinado hacia delante y ya corre."] } },

  { id: "pagina", pieza: "Cómo se ve", titulo: "Coloca la cámara y parte la página", dice: "Un manga se lee al revés que un cómic de aquí: de derecha a izquierda. La viñeta grande es la que grita. Y la cámara eres tú: cerca para lo que se siente, lejos para lo solo que está.",
    elige: [
      { id: "pagina", pregunta: "¿Cómo partes la página?", mia: "", opciones: [
        o("cuatro", "Los cuatro golpes", "", "Una viñeta por golpe. Para empezar, la que mejor funciona."),
        o("impacto", "El puñetazo", "", "Una gigante y tres pequeñas. La gigante, para el giro. No la gastes en alguien desayunando."),
        o("lenta", "Cámara lenta", "", "Tres tiras anchas. El tiempo se estira como en clase un viernes."),
        o("caos", "Todo torcido", "", "Líneas en diagonal: algo va mal, aunque el dibujo sea un señor con una planta."),
      ] },
      { id: "plano", pregunta: "¿Desde dónde miras la viñeta más importante?", mia: "Desde dentro de la nevera, mirando hacia fuera", opciones: [
        o("general", "De lejos", "plano general, con el personaje pequeño y mucho espacio alrededor", "Qué pequeño se le ve. Justo por eso."),
        o("medio", "De cintura para arriba", "plano medio, de cintura para arriba", "El plano de hablar. Las manos también actúan, no las cortes."),
        o("primer", "La cara entera", "primer plano de la cara", "Aquí se ve si miente."),
        o("suelo", "Desde el suelo", "plano desde el suelo mirando hacia arriba, con el personaje enorme", "Hasta un pato da respeto desde aquí."),
      ] },
    ],
    duelo: { pregunta: "Quieres que el personaje dé respeto. ¿Qué pides?", truco: "Di siempre dónde está la cámara. Si no, la IA pone a todo el mundo de frente y en medio, como en la foto del DNI.", prompts: [
      { texto: "El personaje, pero que imponga.", dice: "La IA le pondrá músculos. Y brillo. Mucho brillo." },
      { texto: "Muchos ángulos distintos, cámara dinámica, zoom.", dice: "Una viñeta solo tiene un ángulo. Has pedido un tiovivo." },
      { texto: "Visto desde el suelo: las botas enormes delante y la cara arriba, pequeña, a contraluz.", bien: true, dice: "Yo ya he dado un paso atrás. Sitio de la cámara, qué queda grande y de dónde viene la luz." },
    ] },
    mano: { titulo: "Cuatro planos, cuatro mensajes", lamina: "g6", sueltas: true, pasos: ["Plano general: dibuja primero el sitio y al final una figura del tamaño de un dedo. Cuenta dónde está.", "Plano medio: cintura para arriba, con las manos dentro. Cuenta qué hace.", "Primer plano: la cara llena la viñeta y el fondo desaparece. Cuenta qué siente.", "Detalle: solo los ojos, de lado a lado. Úsalo una vez por página. Si lo usas cinco, parece que ha perdido las gafas."] } },

  { id: "sonido", pieza: "Cómo suena", titulo: "Que se oiga sin altavoz", dice: "El manga suena. Un portazo ocupa media viñeta y un silencio, también. Regla de oro para los bocadillos: si no cabe diciéndolo de una vez sin respirar, sobra la mitad.",
    elige: [
      { id: "sonido", pregunta: "¿Qué se oye en el momento gordo?", mia: "¡CATACROC!", opciones: [
        o("golpe", "¡KRAAASH!", "con líneas de velocidad y trozos volando", "Cuanto más torcidas las letras, más duele."),
        o("viento", "FIUUUU…", "con el viento levantando la ropa y el pelo", "También sirve para cuando nadie se ríe de tu chiste."),
        o("latido", "PUM… PUM…", "con el fondo en negro y una sola luz", "El corazón. O el vecino con el bombo. Tú decides."),
        o("nada", "(silencio)", "con el fondo vacío y blanco", "El silencio más ruidoso es una viñeta blanca. Y se dibuja en dos segundos."),
      ] },
      { id: "frase", pregunta: "¿Cuál es LA frase, la que dice en el giro?", mia: "Escríbela tú. Ocho palabras como mucho", opciones: [
        o("tarde", "«Llegas tarde. Diez años tarde.»", "", "Escalofrío. ¿Quién la dice? Prueba a ponerla en boca del otro."),
        o("menti", "«Vale. Mentí. Pero solo tres veces.»", "", "A la tercera se le ha escapado una ceja."),
        o("yo", "«Espera. ¿Y si el malo soy yo?»", "", "A ver quién duerme hoy."),
        o("correr", "«Tengo un plan: correr.»", "", "El mejor plan de la historia del manga."),
      ] },
    ],
    duelo: { pregunta: "Quieres un cartel que diga PELIGRO. ¿Qué haces?", truco: "El dibujo se lo pides a la IA sin letras. El texto lo pones tú encima. Así lo cambias mil veces sin gastar otro dibujo.", prompts: [
      { texto: "Que ponga PELIGRO bien grande y con letras bonitas.", dice: "Hay sorteos en los que sale PELIRGO. Y PELGIRRO. Una vez, PELUQUERO." },
      { texto: "Un cartel oxidado y vacío, sin letras. PELIGRO lo escribo yo en mi página.", bien: true, dice: "Te queda bien escrito y puedes cambiarlo por «CUIDADO CON EL PATO»." },
      { texto: "Todo el diálogo entero dentro del dibujo, para ir más rápido.", dice: "Más rápido, sí: más rápido a volver a empezar." },
    ] },
    mano: { titulo: "Un puñetazo que se oye", lamina: "g7", pasos: ["Dibuja el guante grande, casi tapándolo todo. Marca un punto en el centro.", "Con regla, rayas desde el borde hacia ese punto, sin llegar. Unas largas, otras cortas.", "Un estallido de picos desiguales alrededor. Si te salen iguales, parece una margarita.", "Tinta: picos con golpe seco de muñeca y negro debajo de cada nudillo. El negro es lo que pesa."] },
    calienta: { titulo: "Un cohete que despega", lamina: "f7", pasos: ["Una bala, una ventana redonda y dos aletas. La raya del medio hace que los lados salgan iguales.", "Dibújalo con lápiz y ponle la tobera abajo, como un tapón.", "Una llama dentro de otra. La de fuera tiembla; la de dentro, menos.", "Tinta y estrellas de distinto tamaño. ¿Qué ruido hace? Escríbelo en grande al lado."] } },

  { id: "estilo", pieza: "Con qué tinta", titulo: "Tu estilo y el prompt entero", dice: "Última pieza. Tu estilo no es copiar a tu autor favorito: es lo que te sale cuando mezclas cinco cosas que te gustan y la lías un poco. Elige la tinta y te enseño tu prompt terminado. Yo ya estoy orgullosa, pero no lo digas.",
    elige: [
      { id: "estilo", pregunta: "¿Con qué se dibuja tu manga?", mia: "Boli azul en una hoja de cuadros", opciones: [
        o("tinta", "Blanco y negro con tramas", "manga en blanco y negro, tinta limpia y tramas de puntos", "El de toda la vida. Si aquí funciona, funciona en todas partes."),
        o("pincel", "Pincel y manchas", "tinta con pincel, manchas negras grandes y salpicaduras", "Sucio, rápido y con carácter. Como tu habitación."),
        o("color", "Color de portada", "manga a color, con colores planos, dos sombras y luz fuerte", "Para la portada. Dentro, blanco y negro, que si no, no acabas nunca."),
        o("suave", "Acuarela", "manga en acuarela, con bordes suaves y colores claros", "Hasta un robot oxidado parece que huele a pan."),
      ] },
    ],
    duelo: { pregunta: "El dibujo ha salido casi bien, pero mira para el otro lado. ¿Qué le dices?", truco: "Cambia una sola cosa y deja lo demás igual, palabra por palabra. Así sabes qué ha cambiado y por qué.", prompts: [
      { texto: "No me gusta. Hazlo mejor.", dice: "¿Mejor cómo? Te va a cambiar hasta lo que te gustaba." },
      { texto: "Igual que antes, con las mismas palabras. Solo cambia esto: mira a la izquierda, hacia la puerta.", bien: true, dice: "Una cosa cada vez. Esto vale para dibujos, para juegos y para recetas de croquetas." },
      { texto: "Hazlo clavado a mi serie favorita.", dice: "Entonces es de ellos, no tuyo. Di qué te gusta: ¿la línea gorda, los fondos vacíos, los ojos cansados? Eso sí puedes pedirlo." },
    ] },
    mano: { titulo: "Del lápiz a la tinta, con gato y capa", lamina: "g8", pasos: ["Lápiz suelto, sin apretar. Aquí se puede liar todo lo que quieras.", "Repasa con tinta: línea gorda por fuera y fina por dentro. El gato se despega del tejado él solo.", "Busca dónde va el negro del todo: aquí, la capa y el tejado. Un dibujo sin negros es una ensalada.", "Puntitos para el gris de la noche y la luna en blanco, sin tocar. Fírmalo. En serio, fírmalo."] },
    calienta: { titulo: "El zorro de agua", lamina: "f8", ficha: "color8", pasos: ["Una gota para el cuerpo, orejas en pico y una cola que es una ola.", "Repasa solo lo de fuera. Una línea segura y torcida queda mejor que veinte temblando.", "La cara muy abajo y pequeña. Deja mucha frente vacía.", "Sombra suave en la cola, las orejas y las patas. El resto, blanco: el blanco también es color."] } },
];

/** Las páginas: cada viñeta es un polígono en tantos por ciento y van en orden de lectura, de derecha a izquierda. `golpe`: qué parte de la historia le toca. */
export type Golpe = "empieza" | "lio" | "giro" | "final";
export interface Vineta { puntos: readonly (readonly [number, number])[]; golpe: Golpe }
const caja = (golpe: Golpe, x: number, y: number, x2: number, y2: number): Vineta => ({ golpe, puntos: [[x, y], [x2, y], [x2, y2], [x, y2]] });
export const PAGINAS: Readonly<Record<string, readonly Vineta[]>> = {
  cuatro: [caja("empieza", 4, 3, 96, 28), caja("lio", 45, 30, 96, 55), caja("giro", 4, 30, 43, 55), caja("final", 4, 57, 96, 97)],
  impacto: [caja("empieza", 51, 3, 96, 23), caja("lio", 4, 3, 49, 23), caja("giro", 4, 25, 96, 74), caja("final", 4, 76, 96, 97)],
  lenta: [caja("lio", 4, 3, 96, 33), caja("giro", 4, 35, 96, 65), caja("final", 4, 67, 96, 97)],
  caos: [{ golpe: "empieza", puntos: [[4, 3], [96, 3], [96, 20], [4, 31]] }, { golpe: "lio", puntos: [[56, 27], [96, 22.5], [96, 57], [44, 62]] }, { golpe: "giro", puntos: [[4, 33.5], [53, 27.5], [41, 62.5], [4, 66]] }, { golpe: "final", puntos: [[4, 68.5], [96, 59.5], [96, 97], [4, 97]] }],
};

/** Lo elegido: una de las opciones o algo escrito por quien hace el taller. */
export interface Elegida { op?: string; mia?: string }
export type Elegidas = Readonly<Record<string, Elegida>>;
export const ELECCIONES: ReadonlyMap<string, Eleccion> = new Map(TALLER.flatMap((p) => p.elige.map((e) => [e.id, e] as const)));
export const CABE_MIA = 140;
const opcion = (e: Elegidas, id: string) => ELECCIONES.get(id)?.opciones.find((x) => x.id === e[id]?.op);
const limpia = (s: string) => s.trim().replace(/\s+/g, " ").replace(/[.\s]+$/, "");
/** Pone una frase en otro idioma. Sin él, todo sale en español. */
export type Traduce = (frase: string) => string;
const igual: Traduce = (s) => s;
/** Cómo se lee lo elegido. */
export const dicho = (e: Elegidas, id: string, t = igual): string => e[id]?.mia ? limpia(e[id]!.mia!) : t(opcion(e, id)?.texto ?? "");
/** Va en medio de una frase: «Estornuda» pasa a «estornuda», pero «ABUELA» se queda. */
const minus = (s: string) => /^\p{Lu}\p{Ll}/u.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
/** Cómo entra en el prompt. */
const pide = (e: Elegidas, id: string, t = igual): string => e[id]?.mia ? minus(limpia(e[id]!.mia!)) : t(opcion(e, id)?.pide ?? "");
export const elegidasDe = (e: Elegidas, p: PasoManga): boolean => p.elige.every((x) => Boolean(dicho(e, x.id)));

/** Las piezas del prompt, con las que aún faltan en blanco: así se ve crecer. */
export function piezas(e: Elegidas, golpe: Golpe = "giro", t = igual): { pieza: string; texto: string }[] {
  const suyo = (id: string) => pide(e, id, t), junta = (...x: string[]) => x.filter(Boolean).join(", ");
  const pasa = golpe === "empieza" ? junta(suyo("quiere"), suyo("pero")) : suyo(golpe);
  return [
    { pieza: t("Quién"), texto: junta(suyo("prota"), suyo("rareza")) },
    { pieza: t("Dónde"), texto: junta(suyo("mundo"), suyo("momento")) },
    { pieza: t("Qué pasa"), texto: pasa },
    // Dos personajes en todas las viñetas la lían: el otro sale en el lío y en el giro.
    ...(golpe === "lio" || golpe === "giro" ? [{ pieza: t("Con quién"), texto: junta(suyo("otro"), suyo("papel")) }] : []),
    { pieza: t("Plano"), texto: golpe === "giro" ? junta(suyo("plano"), suyo("sonido")) : golpe === "empieza" ? t("plano general, para que se vea el sitio") : golpe === "lio" ? t("plano medio, de cintura para arriba") : suyo("plano") ? t("plano general desde atrás") : "" },
    { pieza: t("Estilo"), texto: suyo("estilo") },
  ];
}
const mayus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** El prompt entero de una viñeta, listo para mandárselo a Maya. */
export function prompt(e: Elegidas, golpe: Golpe = "giro", t = igual): string {
  return `${t("Dibújame una viñeta de manga.")}\n${piezas(e, golpe, t).filter((x) => x.texto).map((x) => `${x.pieza}: ${x.texto}.`).join("\n")}\n${t("Sin letras: el texto lo pongo yo.")}`;
}
/** La historia contada de seguido, para releerla y para que Maya sepa de qué va. */
export function historia(e: Elegidas, t = igual): string {
  const f = (antes: string, id: string) => { const suyo = dicho(e, id, t); return suyo ? `${t(antes)}${suyo}.` : ""; };
  return [f("Dónde: ", "mundo"), f("Ambiente: ", "momento"), f("Protagonista: ", "prota"), f("Lo raro que tiene: ", "rareza"), f("Lo que quiere: ", "quiere"), f("Su problema: ", "pero"), f("Se cruza con: ", "otro"), f("Qué pinta ahí: ", "papel"), f("El lío: ", "lio"), f("El giro: ", "giro"), f("El final: ", "final"), f("Suena: ", "sonido"), f("La frase: ", "frase"), f("Estilo: ", "estilo")].map((x) => mayus(x)).filter(Boolean).join("\n");
}
export const NOMBRE_GOLPE: Readonly<Record<Golpe, string>> = { empieza: "Empieza", lio: "El lío", giro: "¡Giro!", final: "Final" };
