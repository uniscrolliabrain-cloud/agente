// Modo Emperador: valores y habilidades para la vida, en memes con truco, para el muro del espacio de juegos. Los textos se corrigen aquí.
//
// MODO_EMPERADOR_V1 - nueve temas, dos piezas de cada uno: una sale y la otra queda guardada. Nada de diagnósticos ni consejos médicos.
// Las frases de Marco Aurelio son de sus «Meditaciones», contadas con nuestras palabras: por eso van sin comillas o se avisa.
import type { Entrada } from "./tipos.ts";

type Datos = Omit<Entrada, "tipo" | "id" | "tema" | "foto" | "va" | "pregunta"> & { pregunta: string };
const pieza = (nombre: string, tema: string, d: Datos): Entrada => ({ tipo: "entrada", id: `emperador-${nombre}`, tema: `MODO EMPERADOR · ${tema}`, foto: `valores/${nombre}`, va: "maya", ...d });

export const VALORES: readonly Entrada[] = [
  pieza("cinco-minutos", "VALORES", {
    meme: { arriba: "Tú: cinco minutitos más", abajo: "El emperador de Roma: igual" },
    titulo: "El hombre más poderoso del mundo tampoco quería madrugar", gancho: "Y lo dejó por escrito",
    parrafos: [
      "Marco Aurelio mandaba en Roma, tenía legiones y nadie le ponía falta en clase. Y aun así le costaba salir de la cama. Lo sabemos porque se echaba la bronca en su cuaderno. Más o menos decía: ¿para esto has nacido, para estar calentito debajo de la manta?",
      "Lo bueno no es que madrugara. Es que se hablaba claro y luego se levantaba, sin esperar a tener ganas. Las ganas son como ese amigo que siempre llega tarde: empieza sin él, que ya aparecerá.",
      "RETO: mañana, pies en el suelo antes de contar hasta cinco. No negocies con la almohada, que lleva siglos ganando.",
    ],
    prueba: { pregunta: "Tienes que hacer algo y cero ganas. ¿Qué haría Marco?", opciones: ["Esperar a que lleguen las ganas", "Empezar por un trozo pequeño", "Conquistar la Galia"], buena: 1, porque: "Muchas veces las ganas vienen después de empezar. Lo de la Galia ya lo hizo otro." },
    pregunta: "Me cuesta empezar las cosas cuando no tengo ganas. ¿Me ayudas con un truco para hoy?",
  }),
  pieza("reunion", "MANDAR EN TI", {
    meme: { arriba: "Reunión urgente en mi cabeza", abajo: "Nadie ha hecho los deberes" },
    titulo: "Llevas un equipo dentro. Y es un desastre", gancho: "El vago, el del pánico, el de la pizza… ¿quién manda aquí?",
    parrafos: [
      "Dentro de ti hay una reunión permanente. Uno quiere jugar otra partida. Otro solo piensa en la merienda. Y hay uno que no dice nada hasta las once de la noche y entonces grita: «¡EL EXAMEN ES MAÑANA!».",
      "Mandar en ti no es echarlos ni gritarles. Es decidir quién habla primero. El truco se llama «cuando pase esto, haré esto»: cuando acabe de merendar, abro el libro diez minutos. Ya está decidido, así que no hay debate.",
      "RETO: escribe una sola frase de esas para hoy. Una. Si escribes siete, ha vuelto a mandar el del pánico.",
    ],
    prueba: { pregunta: "¿Cuál de estos planes tiene más papeletas de cumplirse?", opciones: ["Voy a estudiar más", "Mañana cambio de vida", "Cuando meriende, abro el libro diez minutos"], buena: 2, porque: "Dice cuándo y dice qué. Los otros dos son frases de taza." },
    pregunta: "Quiero hacer un plan de los de «cuando pase esto, haré esto». ¿Me ayudas a escribir el mío?",
  }),
  pieza("megafono", "SER LÍDER", {
    meme: { arriba: "«¡Tranquilos, soy el líder!»", abajo: "Los patos: remando desde las 7" },
    titulo: "Señalar el horizonte no mueve la barca", gancho: "Cómo saber si eres el líder o solo el del megáfono",
    parrafos: [
      "Hay jefes de equipo que dan órdenes y jefes que dan ganas. Al primero se le hace caso mientras mira. Al segundo se le echa de menos cuando no se conecta.",
      "Un líder de verdad hace tres cosas poco espectaculares: explica a dónde vamos, pregunta a los demás qué ven y coge un remo. Sí, un remo. Cansa bastante más que un megáfono.",
      "RETO: en tu próxima partida en equipo o trabajo de clase, haz una pregunta antes de dar una orden. «¿Tú cómo lo ves?» cuesta dos segundos y nadie se ha muerto.",
    ],
    prueba: { pregunta: "Tu equipo va perdiendo y uno ha fallado. ¿Qué le dices?", opciones: ["«¡Por tu culpa!»", "«Va, tú cubre ahí y yo te ayudo»", "Nada, pero suspiras muy fuerte"], buena: 1, porque: "Dice qué hacer y suma un remo. El suspiro muy fuerte también se oye, por cierto." },
    pregunta: "¿Cómo puedo ser buen líder en un equipo sin ser un mandón? Ponme un caso y yo decido.",
  }),
  pieza("volcan", "LO QUE SIENTES", {
    meme: { arriba: "«No me pasa nada»", abajo: "Lo que no me pasa:" },
    titulo: "Ponle nombre antes de que se derrita la silla", gancho: "«Estoy bien», dijo el volcán",
    parrafos: [
      "Enfadarse no es un fallo del sistema. Es un aviso, como la lucecita del coche. El problema es taparla con una pegatina y seguir a doscientos.",
      "El truco es tonto y funciona bastante: ponle nombre y nota. «Estoy enfadado, un 7». «Me da vergüenza, un 4». Al nombrarlo dejas de ser el volcán y pasas a ser quien mira el volcán, que está mucho más fresquito.",
      "RETO: hoy, una vez, di cómo estás sin usar «bien», «mal» ni «normal». Y si algo pesa muchos días seguidos, cuéntaselo a un adulto de confianza. Eso no es chivarse: es llamar a los bomberos.",
    ],
    prueba: { pregunta: "¿Cuál de estas frases ayuda más?", opciones: ["«Estoy normal»", "«Todo el mundo es idiota»", "«Me ha dado rabia que no me avisaran»"], buena: 2, porque: "Dice qué sientes y por qué. Con eso ya se puede hacer algo." },
    pregunta: "¿Jugamos a poner nombre a lo que siento? Yo te digo cómo estoy y tú me ayudas a afinar.",
  }),
  pieza("bateria", "CUIDAR TU CUERPO", {
    meme: { arriba: "Mi móvil: 100 %", abajo: "Yo: 2 % y sin cargador" },
    titulo: "Tu móvil duerme mejor que tú", gancho: "Él tiene su cama, su cable y su horario",
    parrafos: [
      "Al móvil no le dejas bajar del 10 %. A ti te dejas a cero y encima te sorprende ir lento. Curioso.",
      "Mientras duermes, tu cabeza no se apaga: ordena y guarda lo que has aprendido en el día. O sea, que estudiar hasta las mil y dormir poco es como jugar tres horas y apagar sin guardar la partida.",
      "RETO: esta noche, el móvil duerme fuera de tu cuarto. Se va a quejar. Sé fuerte. Mañana comprueba quién se ha levantado con más batería.",
    ],
    prueba: { pregunta: "Mañana hay examen y son las once de la noche. ¿Qué te conviene?", opciones: ["Un repaso corto y a dormir", "Estudiar hasta las tres", "Poner el libro debajo de la almohada"], buena: 0, porque: "Al dormir se guarda la partida. Lo del libro solo sirve para el cuello, y para mal." },
    pregunta: "Quiero dormir mejor entre semana. ¿Montamos un plan fácil que no sea un rollo?",
  }),
  pieza("tostadora", "PENSAR CREATIVO", {
    meme: { arriba: "Idea número 1: normal", abajo: "Idea número 14: tostadora con alas" },
    titulo: "La idea buena está detrás de trece malas", gancho: "Por qué conviene tener ideas malísimas",
    parrafos: [
      "Las primeras ideas que se te ocurren suelen ser las mismas que se le ocurren a todo el mundo. Están en la puerta, son las que salen primero. Las raras están al fondo, detrás del paraguas de cactus.",
      "Para llegar al fondo hay que sacar lo de delante, aunque sea horrible. Y no se puede inventar y criticar a la vez: es como conducir con el freno puesto. Primero sacas, luego eliges.",
      "RETO: piensa diez ideas malísimas para un juego, un dibujo o un cumpleaños. Malísimas a propósito. Luego busca la que, con un cambio, ya no lo es tanto.",
    ],
    prueba: { pregunta: "Estáis sacando ideas y alguien dice una absurda. ¿Qué haces?", opciones: ["Decir «eso no vale»", "Apuntarla y seguir", "Cambiar de amigos"], buena: 1, porque: "Elegir viene después. Además, de «una tostadora con alas» se puede tirar mucho." },
    pregunta: "Vamos a inventar ideas malísimas a propósito. Tú dices una, yo otra, y luego salvamos la mejor.",
  }),
  pieza("grifo", "VER EL SISTEMA", {
    meme: { arriba: "Llevo tres horas fregando", abajo: "El grifo:" },
    titulo: "Deja la fregona y mira el grifo", gancho: "Hay problemas que vuelven porque nadie los ha cerrado",
    parrafos: [
      "Si un problema vuelve todos los días, lo que estás arreglando no es el problema: es el charco. Llegas tarde, corres. Llegas tarde, corres. Estás en una forma estupenda, pero sigues llegando tarde.",
      "Pensar en sistemas es seguir el agua hacia atrás preguntando «¿y eso por qué?». Llego tarde. ¿Por qué? No encuentro las zapatillas. ¿Por qué? Cada día las dejo en un planeta distinto. Ahí está el grifo. Y se cierra con una caja en la puerta.",
      "RETO: coge algo que te fastidie cada semana y pregunta «¿por qué?» hasta que salga una cosa pequeña que sí puedas cambiar.",
    ],
    prueba: { pregunta: "Siempre te quedas sin batería a media tarde. ¿Cuál es el grifo?", opciones: ["Pedir un cargador cada día", "Cargarlo siempre a la misma hora", "Gritarle a la batería"], buena: 1, porque: "Lo primero friega el charco cada tarde. Lo segundo lo cierra. Lo tercero desahoga, pero no carga." },
    pregunta: "Tengo un problema que se repite cada semana. ¿Buscamos el grifo juntos, a base de porqués?",
  }),
  pieza("paloma", "PENSAR CLARO", {
    meme: { arriba: "«Está demostrado»", abajo: "El que lo ha demostrado:" },
    titulo: "Hablar muy seguro no es tener razón", gancho: "Tres preguntas para que no te cuele nada una paloma",
    parrafos: [
      "Internet está lleno de palomas con bata. Hablan alto, muy seguras, con música épica de fondo. Y tu cabeza hace una trampa: confunde «lo dice con mucha seguridad» con «es verdad».",
      "Tres preguntas y se le cae la bata. Una: ¿quién lo dice? Dos: ¿cómo lo sabe? Tres: ¿qué gana si me lo creo? Si la respuesta a la tercera es «que compre su curso», aplausos y puerta.",
      "RETO: coge el próximo vídeo que te deje con la boca abierta y busca lo mismo en otros dos sitios que no se copien entre sí. Vale también para lo que te diga Maya, que es una IA y a veces mete la pata.",
    ],
    prueba: { pregunta: "Un vídeo con dos millones de visitas dice algo increíble. ¿Eso prueba que…?", opciones: ["Es verdad", "Mucha gente lo ha visto", "Lo sabe la NASA y lo calla"], buena: 1, porque: "Las visitas cuentan ojos, no pruebas." },
    pregunta: "Vamos a jugar: tú me cuentas tres cosas increíbles, una es mentira y yo tengo que pillarla con preguntas.",
  }),
  pieza("pestanas", "CÓMO FUNCIONA TU CABEZA", {
    meme: { arriba: "Mi cabeza: 47 pestañas abiertas", abajo: "Y no sé de cuál sale la música" },
    titulo: "Tu cabeza no es un almacén. Es una mesa pequeña", gancho: "Por eso se te cae todo",
    parrafos: [
      "La parte de tu cabeza donde piensas en directo es como una mesa plegable: caben tres o cuatro cosas. Si pones la quinta, algo se cae al suelo. Normalmente, lo que te acaban de pedir.",
      "No eres despistado: tienes la mesa llena. El truco es sacar cosas a un papel. Lo que está escrito ya no ocupa sitio, y la mesa queda libre para pensar, que es para lo que estaba.",
      "RETO: cuando te notes atascado, un minuto de reloj escribiendo todo lo que te ronda, sin orden. Después rodea una sola cosa. Esa es la pestaña que se queda abierta.",
    ],
    prueba: { pregunta: "Un problema de mates con muchos datos. ¿Por dónde empiezas?", opciones: ["Me lo aprendo todo de cabeza", "Escribo los datos y hago un dibujo", "Abro otra pestaña"], buena: 1, porque: "En el papel los datos no se caen, y tú te quedas libre para pensar." },
    pregunta: "Tengo la cabeza llena de cosas. Te las suelto todas y me ayudas a ordenarlas y a elegir una, ¿vale?",
  }),

  // Guardadas: hechas y sin salir todavía.
  pieza("lluvia", "VALORES", {
    reserva: true, meme: { arriba: "Yo, apagando la lluvia", abajo: "con el mando de la tele" },
    titulo: "Hay cosas que no tienen botón", gancho: "La lista que te quita la mitad de los cabreos",
    parrafos: [
      "Los estoicos, que eran los colegas de Marco Aurelio, tenían un truco para casi todo: separar lo que depende de ti de lo que no. Llover no depende de ti. Llevar paraguas, sí.",
      "No depende de ti: el árbitro, el wifi, lo que piense aquel, que caiga justo el tema 7. Depende de ti: prepararte, cómo contestas y qué haces ahora. Gritarle a la primera lista es apretar un mando sin pilas.",
      "RETO: la próxima vez que algo te cabree, pregúntate «¿esto tiene botón?». Si lo tiene, púlsalo. Si no, saca el paraguas y una galleta.",
    ],
    prueba: { pregunta: "¿Cuál de estas cosas sí tiene botón?", opciones: ["Que el examen sea difícil", "Lo que piensen de mi dibujo", "Practicar un rato hoy"], buena: 2, porque: "Es la única que puedes hacer tú, ahora. Las otras dos son lluvia." },
    pregunta: "Hay algo que me fastidia. ¿Me ayudas a separar lo que depende de mí de lo que no?",
  }),
  pieza("montana-ropa", "MANDAR EN TI", {
    reserva: true, meme: { arriba: "Mi cuarto no está desordenado", abajo: "Es escalada de nivel 9" },
    titulo: "Cómo subir una montaña de calcetines", gancho: "La regla de los dos minutos",
    parrafos: [
      "«Ordenar el cuarto» no es una tarea. Es una expedición: da pereza solo de leerlo. Por eso tu cabeza huye y de pronto te parece interesantísimo mirar cómo se hace el queso.",
      "El truco es encogerla hasta que dé risa. Nada de ordenar: recoger cinco calcetines. Nada de estudiar historia: leer un párrafo. Dos minutos. Lo difícil casi nunca es la montaña, es ponerse las botas.",
      "RETO: elige lo que llevas más tiempo esquivando y hazle dos minutos. Si al acabar quieres parar, paras. Y si sigues, no se lo digas a nadie, que tienes una reputación.",
    ],
    prueba: { pregunta: "¿Cuál es el mejor primer paso para un trabajo de clase?", opciones: ["Hacerlo entero el domingo", "Abrir el documento y poner el título", "Comprar rotuladores"], buena: 1, porque: "Es enano y ya has empezado. Lo de los rotuladores es huir con estilo." },
    pregunta: "Llevo días esquivando una cosa. ¿Me ayudas a partirla en trozos de dos minutos?",
  }),
  pieza("sofa", "SER LÍDER", {
    reserva: true, meme: { arriba: "Trabajo en grupo", abajo: "El grupo:" },
    titulo: "Por qué siempre carga el sofá la misma persona", gancho: "Y cómo repartirlo sin acabar a gritos",
    parrafos: [
      "Todos los grupos tienen a alguien que hace el trabajo, a alguien que opina y a alguien que aparece el último día preguntando «¿pongo mi nombre?».",
      "Casi nunca es maldad. Es que nadie dijo quién hacía qué. «A ver si lo hacemos» significa «lo hará otro». La frase mágica tiene tres partes: quién, qué y para cuándo. «Tú, las fotos, el jueves».",
      "RETO: en el próximo trabajo en grupo, sé quien pregunta «vale, ¿quién hace qué y para cuándo?». Diez segundos incómodos y te ahorras cargar un sofá por la escalera.",
    ],
    prueba: { pregunta: "¿Qué mensaje funciona mejor en el grupo?", opciones: ["«Hay que hacer el trabajo»", "«Yo la portada, tú el texto, el miércoles lo juntamos»", "«👀»"], buena: 1, porque: "Tiene quién, qué y cuándo. Los ojitos no han acabado ningún trabajo en la historia." },
    pregunta: "En mi grupo siempre trabaja el mismo. ¿Ensayamos cómo decirlo sin que nadie se enfade?",
  }),
  pieza("detective", "LO QUE SIENTES", {
    reserva: true, meme: { arriba: "Me ha dejado en visto", abajo: "Hora 3 de la investigación" },
    titulo: "El caso del mensaje sin contestar", gancho: "Spoiler: estaba cenando",
    parrafos: [
      "Te deja en visto y tu cabeza monta una serie de ocho capítulos: se ha enfadado, se lo ha contado a todos, me odian, tendré que mudarme. Pruebas reales: dos palitos azules.",
      "Marco Aurelio ya lo tenía fichado. Escribió, más o menos, que lo que nos duele muchas veces no es lo que pasa, sino lo que nos contamos de lo que pasa. Y eso lo dijo sin haber tenido móvil.",
      "RETO: antes de creerte la peor versión, inventa tres aburridas. Está cenando. Se ha quedado sin batería. Lo leyó y se le olvidó. Si mañana sigue raro, pregúntaselo a la cara, que es más rápido que el hilo rojo.",
    ],
    prueba: { pregunta: "¿Qué sabes seguro si te dejan en visto?", opciones: ["Que está enfadado", "Que se ha abierto el mensaje", "Que tiene un nuevo mejor amigo"], buena: 1, porque: "Solo eso. El resto de la serie la has escrito tú." },
    pregunta: "Te cuento algo que me ha pasado y buscamos tres explicaciones que no sean la peor, ¿vale?",
  }),
  pieza("gamba", "CUIDAR TU CUERPO", {
    reserva: true, meme: { arriba: "Yo, tres partidas después", abajo: "Mi primo el del mar" },
    titulo: "Te estás convirtiendo en gamba", gancho: "Se cura levantándose",
    parrafos: [
      "Empiezas sentado como una persona. A la segunda partida te acercas. A la tercera tienes la nariz en la pantalla y forma de marisco. Nadie se da cuenta, porque los demás también son gambas.",
      "Tu cuerpo no está hecho para quedarse quieto en ninguna postura, ni siquiera en la buena. Lo que le gusta es cambiar. Y a tu cabeza también: un paseo corto te despeja más que otra partida con cara de gamba.",
      "RETO: entre partida y partida, de pie, estírate como un gato y bebe agua. Un minuto. Es el único descanso del mundo que te hace jugar mejor.",
    ],
    prueba: { pregunta: "Llevas una hora sentado. ¿Qué te viene mejor?", opciones: ["Quedarme muy recto otra hora", "Levantarme y moverme un poco", "Pedir salsa rosa"], buena: 1, porque: "La mejor postura es la siguiente. Lo de la salsa rosa es rendirse." },
    pregunta: "Invéntame un descanso de un minuto entre partidas, que sea gracioso y no parezca gimnasia.",
  }),
  pieza("tiburon-bus", "PENSAR CREATIVO", {
    reserva: true, meme: { arriba: "Tiburón + autobús", abajo: "La línea 7 nunca llega tarde" },
    titulo: "Inventar es juntar dos cosas que no se conocían", gancho: "La máquina de ideas que cabe en dos papelitos",
    parrafos: [
      "Casi nada se inventa de la nada. Se coge una cosa de aquí, otra de allá y se las obliga a compartir piso. Un tiburón es rápido. Un autobús lleva gente. Ya tienes transporte público con dientes.",
      "La gracia está en preguntar después. ¿Cómo se paga? ¿Qué pasa si tiene hambre? ¿Quién se sienta delante? Cada respuesta es un trozo de juego, de historia o de dibujo.",
      "RETO: escribe diez palabras en papelitos, saca dos sin mirar y júntalas. Tienes un minuto para explicar para qué sirve. Prohibido decir «no pega».",
    ],
    prueba: { pregunta: "Te salen «abuela» y «cohete». ¿Qué haces?", opciones: ["Saco otros dos papelitos", "Pregunto a dónde va y qué lleva de merienda", "Digo que no pega"], buena: 1, porque: "Con dos preguntas ya hay historia. Y seguro que lleva croquetas." },
    pregunta: "Dame dos cosas que no peguen nada y yo invento qué sale al juntarlas. Tú me haces preguntas.",
  }),
  pieza("ficha", "VER EL SISTEMA", {
    reserva: true, meme: { arriba: "Solo he tocado una cosa", abajo: "La cosa:" },
    titulo: "¿Y luego qué? ¿Y luego qué? ¿Y luego qué?", gancho: "La pregunta que evita vacas en la cocina",
    parrafos: [
      "Todo está enganchado a algo. Bajas un precio en tu juego y al día siguiente nadie quiere las otras armas. Te acuestas tarde un martes y el miércoles discutes por un yogur. Tú solo tiraste de una cuerdecita.",
      "Quien piensa en sistemas no adivina el futuro. Solo pregunta «¿y luego qué?» tres veces antes de tirar. A la primera responde cualquiera. A la tercera aparece la vaca.",
      "RETO: antes de una decisión de hoy, por pequeña que sea, haz las tres preguntas. Si la tercera te hace gracia, adelante. Si te da miedo, suelta la cuerda.",
    ],
    prueba: { pregunta: "En tu juego, todo pasa a costar una moneda. ¿Y luego qué?", opciones: ["Todos felices para siempre", "Lo tienen todo el primer día y se aburren", "Nada"], buena: 1, porque: "El primer «y luego» es una fiesta. El segundo, un juego vacío." },
    pregunta: "Vamos a jugar a «¿y luego qué?». Yo cambio una cosa del mundo y tú me preguntas tres veces.",
  }),
  pieza("castillo", "PENSAR CLARO", {
    reserva: true, meme: { arriba: "Yo, defendiendo mi opinión", abajo: "La marea, con datos" },
    titulo: "Cambiar de idea es subir de nivel", gancho: "Rendirse a tiempo también es de valientes",
    parrafos: [
      "Hay un momento en toda discusión en el que ya sabes que no tienes razón, pero sigues. Con armadura. Con pala. Con el agua por la cintura.",
      "Marco Aurelio apuntó algo así en su cuaderno: si alguien me demuestra que me equivoco, cambio encantado, porque busco la verdad y la verdad no le ha hecho daño a nadie. Un emperador. Con legiones para no tener que darle la razón a nadie.",
      "RETO: di una vez esta semana «pues tienes razón, no lo había visto así». La cara que se le queda al otro ya merece la pena.",
    ],
    prueba: { pregunta: "Te dan un dato que tumba lo que decías. ¿Qué haces?", opciones: ["Hablar más alto", "Comprobarlo y, si es bueno, cambiar", "Decir que era broma"], buena: 1, porque: "Primero se comprueba, que tampoco hay que rendirse ante cualquier cangrejo." },
    pregunta: "Elige un tema tonto y debatimos. A mitad, cambiamos de bando y defiendo lo contrario.",
  }),
  pieza("vaca", "CÓMO FUNCIONA TU CABEZA", {
    reserva: true, meme: { arriba: "Para no olvidar la leche", abajo: "mete una vaca en la bañera" },
    titulo: "El truco de memoria que ya usaban en Roma", gancho: "Sirve para la compra y para los exámenes",
    parrafos: [
      "Los oradores romanos soltaban discursos larguísimos sin papel. No eran robots: paseaban por una casa con la imaginación e iban dejando una cosa en cada sitio. Luego solo tenían que volver a dar la vuelta.",
      "Tu cabeza olvida las listas, pero no olvida a una vaca con gorro de ducha. Cuanto más absurda la escena, mejor se pega. Leche: vaca en la bañera. Tomate: uno gigante en el sofá, viendo la tele.",
      "RETO: coge cinco cosas que tengas que aprender y repártelas por tu casa, cada una haciendo una tontería. Mañana da el paseo sin mirar. Vas a flipar un poco contigo.",
    ],
    prueba: { pregunta: "¿Qué escena se te pegará más?", opciones: ["Un pan encima de la mesa", "La palabra «pan» escrita diez veces", "Una barra de pan colgada de la lámpara, cantando"], buena: 2, porque: "Lo raro y con movimiento se recuerda mejor. Y encima canta." },
    pregunta: "Quiero probar el truco de la casa para memorizar. Te digo qué tengo que aprender y montamos las escenas.",
  }),
];
