// Los cuestionarios de «Conócete»: seis, con sus preguntas y lo que sale en cada uno. Se corrigen a mano aquí.
//
// CONOCETE_V1 - son para reírse y pensar un rato, no para medir a nadie: ni salud, ni notas, ni preguntas sobre la familia.
// En cada pregunta, la respuesta 1 suma al perfil 1, la 2 al 2, y así. En pantalla salen en otro orden.
export interface Perfil { nombre: string; dice: string; bien: string; ojo: string; prueba: string }
export interface Cuestionario { id: string; titulo: string; lema: string; quien: "maya" | "gonzo"; /** Para seguir en el chat. No cuenta lo que ha salido. */ pregunta: string; preguntas: { p: string; r: [string, string, string, string] }[]; perfiles: [Perfil, Perfil, Perfil, Perfil] }

export const CUESTIONARIOS: readonly Cuestionario[] = [
  { id: "estudiante", titulo: "¿Qué haces cuando dicen «examen el viernes»?", lema: "Seis preguntas y cero nota", quien: "maya", pregunta: "¿Me enseñas una forma de estudiar que funcione y no sea un rollo?",
    preguntas: [
      { p: "Lunes. Examen el viernes. ¿Qué pasa en tu cabeza?", r: ["Saco el calendario. Me siento poderoso medio minuto.", "«Viernes» queda lejísimos. Es casi otro año.", "Pregunto en el grupo qué entra. Y luego otra vez.", "Miro el tema por encima, a ver si hay algo raro que mole."] },
      { p: "Abres el libro y no entiendes la primera página.", r: ["La parto en trozos y voy uno a uno.", "La cierro. Que se ablande sola hasta el jueves.", "Busco a alguien que me lo cuente con palabras normales.", "Me voy a un vídeo. Vuelvo sabiendo mucho de pulpos."] },
      { p: "Tu mesa de estudio, sinceramente:", r: ["Cada cosa en su sitio. Hasta los bolis tienen jerarquía.", "Hay una mesa debajo. Me lo han contado.", "Mi mesa es la de la cocina, donde haya gente.", "Un museo: una piedra, medio robot y un dibujo a medias."] },
      { p: "¿Cuándo te cunde más?", r: ["Cuando sé qué toca y cuánto falta.", "Cuando ya huele a peligro.", "Cuando lo explico en voz alta a alguien.", "Cuando me pica la curiosidad y se me olvida la hora."] },
      { p: "Te preguntan en clase y no lo sabes.", r: ["Me lo apunto para que no me pille otra vez.", "Improviso con una seguridad que asusta.", "Miro a mi compañero con cara de rescate.", "Contesto otra cosa, pero interesante."] },
      { p: "Acaba el examen. ¿Y ahora?", r: ["Repaso mentalmente la 3. Y la 4. Y la 3.", "Borro el archivo entero de mi cerebro.", "Corro a comparar con los demás.", "Sigo pensando en la pregunta rara, que era la buena."] },
    ],
    perfiles: [
      { nombre: "La torre de control", dice: "Te tranquiliza saber qué toca. Con un plan delante, funcionas.", bien: "Llegas con tiempo, y eso vale más que correr.", ojo: "Hacer el plan más bonito del mundo y quedarte sin tiempo para seguirlo.", prueba: "Haz un plan de tres líneas. Si necesita leyenda de colores, te has pasado." },
      { nombre: "El modo turbo", dice: "Te enciendes cuando el reloj aprieta. En una noche haces cosas asombrosas, y luego se te olvidan a la misma velocidad.", bien: "Bajo presión no te bloqueas: arrancas.", ojo: "Lo que entra de golpe se va de golpe. La memoria necesita varias visitas.", prueba: "Hoy, diez minutos de lo del viernes, con alarma. Cuando suene, paras aunque vayas bien." },
      { nombre: "El equipo de rescate", dice: "Aprendes hablando. Una idea se te queda cuando se la cuentas a alguien.", bien: "Explicar algo es de lo que mejor funciona para aprenderlo de verdad.", ojo: "Que el rato de estudio sea noventa por ciento cotilleo.", prueba: "Explícale un tema a alguien en dos minutos y sin mirar. Donde te atasques, ahí hay que repasar." },
      { nombre: "El radar de rarezas", dice: "Si algo te pica, no hay quien te pare. Si no te pica, no hay quien te arranque.", bien: "La curiosidad es el mejor motor: lo que te interesa no se olvida.", ojo: "Acabar sabiendo todo de los pulpos y nada de las fracciones.", prueba: "Antes de empezar un tema aburrido, escribe la pregunta más rara que se te ocurra sobre él y búscala dentro." },
    ] },
  { id: "motor", titulo: "¿Qué hay debajo de tu capó?", lema: "Lo que te pone en marcha sin que nadie te lo pida", quien: "gonzo", pregunta: "¿Me ayudas a pensar un proyecto pequeño para esta semana?",
    preguntas: [
      { p: "Tienes una tarde entera y nadie te molesta.", r: ["Invento algo que no existía por la mañana.", "Desmonto algo. Sobra una pieza, pero funciona.", "Quedo. Una tarde sin nadie es media tarde.", "Me pongo un reto y no paro hasta pasármelo."] },
      { p: "En un juego, lo primero que haces es:", r: ["Construir una casa absurda.", "Averiguar cómo funciona todo por dentro.", "Buscar con quién jugar.", "Mirar cuál es el récord."] },
      { p: "¿Qué te da más rabia?", r: ["Que me digan exactamente cómo hacerlo.", "«Porque sí» como explicación.", "Que dejen a alguien fuera.", "Perder por un punto. Un punto."] },
      { p: "Te regalan una caja de cartón enorme.", r: ["Es un barco. Obviamente.", "Calculo cuánto peso aguanta.", "Cabemos cuatro, si nos llevamos bien.", "¿Cuántas escaleras puedo bajar dentro?"] },
      { p: "Tu parte favorita de una peli:", r: ["El mundo que se han inventado.", "Entender el plan antes que los protagonistas.", "Cuando el grupo por fin se junta.", "El último combate, cuando todo parece perdido."] },
      { p: "Dentro de un año molaría poder decir:", r: ["«Esto lo he hecho yo».", "«Ya sé cómo funciona».", "«Lo hicimos entre todos».", "«Me decían que no podía»."] },
    ],
    perfiles: [
      { nombre: "Un volcán de ideas", dice: "Te mueve crear. Una hoja en blanco no te da miedo: te da hambre.", bien: "Ves cosas que todavía no están.", ojo: "Tener catorce proyectos empezados y ninguno con final.", prueba: "Elige una idea a medias y termínala en pequeño. Fea, pero terminada." },
      { nombre: "Un taller abierto toda la noche", dice: "Te mueve entender. Hasta que no sabes por qué, no te quedas a gusto.", bien: "No te conformas con que funcione: quieres saber cómo.", ojo: "Investigar tanto que nunca toca empezar.", prueba: "Coge algo que usas a diario y averigua cómo funciona. Luego cuéntalo en tres frases." },
      { nombre: "Una hoguera con gente alrededor", dice: "Te mueven los demás. Una cosa normal, con buena compañía, se vuelve un planazo.", bien: "Haces que otros quieran estar y participar.", ojo: "Olvidarte de lo que querías tú.", prueba: "Junta a dos personas que no se conozcan para hacer algo que les guste a las dos." },
      { nombre: "Un cohete con cronómetro", dice: "Te mueve el reto. Que sea difícil no es un problema, es la gracia.", bien: "No te rindes a la primera, ni a la décima.", ojo: "Convertir en competición hasta lavarse los dientes.", prueba: "Bate un récord tuyo de la semana pasada. Solo tuyo, sin mirar el de nadie." },
    ] },
  { id: "fallo", titulo: "¿Qué haces cuando te sale fatal?", lema: "Todo el mundo la lía. Lo interesante es el minuto siguiente", quien: "maya", pregunta: "¿Me cuentas algún error famoso que acabó saliendo bien?",
    preguntas: [
      { p: "Llevas una hora con un dibujo y la mano parece un cangrejo.", r: ["Le pongo pinzas. Siempre fue un cangrejo.", "Respiro, borro la mano y repito la mano.", "Arrugo el papel con mucho dramatismo.", "Se lo enseño a alguien: «¿Tú qué ves?»."] },
      { p: "Pierdes la partida en el último segundo.", r: ["Me río. Ha sido una derrota preciosa.", "Miro qué he hecho mal justo antes.", "Necesito cinco minutos de silencio y quizá un cojín.", "Se lo cuento a todo el mundo con detalles."] },
      { p: "Dices algo en clase y se ríen.", r: ["Hago una reverencia.", "Pienso qué quería decir y lo digo mejor.", "Lo vuelvo a vivir esa noche, en la cama, en alta definición.", "Busco con la mirada a quien sé que está de mi parte."] },
      { p: "Se te cae el móvil, la merienda y la dignidad, todo a la vez.", r: ["Saludo al público.", "Recojo por orden de importancia: merienda primero.", "Me enfado con el suelo.", "Pido ayuda, que tengo dos manos."] },
      { p: "Te sale mal algo que habías preparado mucho.", r: ["Dentro de un mes será una anécdota buenísima.", "Vale, ¿qué parte sí funcionó?", "Hoy no quiero ni oír hablar del tema.", "Lo hablo con alguien que ya haya pasado por ahí."] },
      { p: "Un amigo la lía a lo grande. Tú le dices:", r: ["Una broma, para que respire.", "«A ver, ¿cómo lo arreglamos?».", "«Qué rabia, de verdad».", "«Me quedo contigo»."] },
    ],
    perfiles: [
      { nombre: "Sale con reverencia", dice: "Le quitas peso a las cosas con humor. Un fallo contigo dura poco.", bien: "Reírse de un error quita miedo a volver a probar.", ojo: "Usar la broma para no decir que algo te ha dolido.", prueba: "La próxima vez, después del chiste, di también la verdad: «me ha dado rabia». Las dos cosas caben." },
      { nombre: "Abre el laboratorio", dice: "Miras qué ha pasado, cambias una cosa y vuelves. Como en un juego.", bien: "Un fallo te da información, no un suspenso como persona.", ojo: "Saltarte lo de sentirte mal un rato. También cuenta.", prueba: "Apunta un fallo de esta semana y una sola cosa que cambiarías. Una, no doce." },
      { nombre: "Tormenta y luego calma", dice: "Lo sientes fuerte y al momento. Cuando pasa la tormenta, piensas mucho mejor.", bien: "Te importa lo que haces. Por eso escuece.", ojo: "Decidir cosas en mitad del chaparrón.", prueba: "Cuando estalle, ponte una regla: nada de mensajes ni decisiones durante diez minutos. Camina, bebe agua y luego ya." },
      { nombre: "Llama a la base", dice: "Cuando algo sale mal, buscas a alguien. No es debilidad: es tener buen equipo.", bien: "Sabes pedir ayuda, y eso a mucha gente mayor le cuesta un mundo.", ojo: "No escuchar qué piensas tú antes de preguntar.", prueba: "Antes de contarlo, escribe en una línea qué crees tú que ha pasado. Después, compara." },
    ] },
  { id: "bateria", titulo: "¿Cómo se recarga tu batería?", lema: "Vas al 3 %. ¿Dónde está el enchufe?", quien: "maya", pregunta: "¿Me ayudas a organizar la semana dejando ratos para descansar?",
    preguntas: [
      { p: "Sales del cole con la cabeza hecha puré.", r: ["Me tiro en algún sitio. Que nadie me hable.", "Necesito moverme o exploto.", "Quiero contárselo a alguien ya.", "Me pongo con lo mío: dibujar, montar, tocar algo."] },
      { p: "Tu rincón favorito del mundo:", r: ["Mi cama, con la puerta cerrada.", "Cualquier sitio con una pelota, un monte o agua.", "Donde estén mis amigos.", "Donde tenga mis cosas a mano."] },
      { p: "Hay un cumpleaños con muchísima gente.", r: ["Dos horas bien. Luego me escondo con el perro.", "¿Hay espacio para correr? Entonces, bien.", "Me quedo hasta que recojan las sillas.", "Me encontraréis arreglando los altavoces."] },
      { p: "Notas que vas al límite cuando...", r: ["Me molesta hasta cómo mastica la gente.", "No paro quieto y no sé por qué.", "Me siento solo aunque haya gente.", "Nada me apetece, ni lo que me encanta."] },
      { p: "Un domingo perfecto:", r: ["Silencio, manta y ningún plan.", "Volver a casa lleno de barro.", "Mucha gente y mucha comida.", "Horas con un proyecto sin mirar el reloj."] },
      { p: "¿Qué te arregla un mal día?", r: ["Dormir.", "Sudar.", "Que alguien me escuche.", "Hacer algo con las manos."] },
    ],
    perfiles: [
      { nombre: "Carga en silencio", dice: "La gente te puede encantar y aun así gastarte. A solas vuelves a llenarte.", bien: "Sabes estar contigo sin aburrirte.", ojo: "Que los demás crean que estás enfadado. A veces basta con decir «voy a recargar».", prueba: "Regálate hoy quince minutos sin pantalla y sin nadie. Avisa antes, para que no salgan a buscarte." },
      { nombre: "Carga con movimiento", dice: "Tu cabeza se ordena cuando el cuerpo se mueve. Quieto demasiado rato, te oxidas.", bien: "Moverte te cambia el día en diez minutos.", ojo: "No parar nunca. Dormir también es entrenar.", prueba: "Antes de los deberes, diez minutos de lo que sea que te haga sudar. Compara cómo te pones después." },
      { nombre: "Carga con gente", dice: "Te enchufas a los demás. Una buena charla te deja como nuevo.", bien: "Das energía además de recibirla.", ojo: "Quedar bajo mínimos por no saber estar un rato a solas.", prueba: "Escribe hoy a alguien con quien haga tiempo que no hablas. Vale un «me he acordado de ti»." },
      { nombre: "Carga creando", dice: "Descansas haciendo cosas tuyas. Desde fuera parece trabajo; por dentro es una siesta.", bien: "Tienes un sitio propio al que ir cuando todo es demasiado.", ojo: "Exigirte tanto en tu afición que deje de recargarte.", prueba: "Haz hoy algo a propósito mal: un dibujo horrible, una canción espantosa. Solo por el gusto." },
    ] },
  { id: "equipo", titulo: "El barco se hunde. ¿Tú qué haces?", lema: "Quién eres cuando hay que hacer algo entre varios", quien: "gonzo", pregunta: "¿Cómo se organiza un equipo para hacer un juego sin acabar a gritos?",
    preguntas: [
      { p: "Trabajo en grupo. Silencio incómodo. ¿Quién habla?", r: ["Yo. Alguien tenía que hacerlo.", "Yo, para preguntar qué tal estáis.", "Yo, con una idea que da un poco de miedo.", "Nadie. Pero ya he empezado mi parte."] },
      { p: "Dos del grupo discuten.", r: ["Votamos y seguimos, que es tarde.", "Escucho a uno, luego al otro, y traduzco.", "Propongo una tercera cosa rarísima.", "Sigo trabajando. Alguien acabará esto."] },
      { p: "Queda una hora y falta la mitad.", r: ["Reparto: tú esto, tú eso, yo lo otro.", "Primero, que nadie entre en pánico.", "¿Y si hacemos otra cosa que se tarde menos?", "Me callo y me pongo a doble velocidad."] },
      { p: "El trabajo sale genial y os aplauden.", r: ["Ya estoy pensando en el siguiente.", "Miro a los demás. Qué caras.", "«Pues mi primera idea era aún más loca».", "Me escondo detrás del cartel."] },
      { p: "Alguien no hace su parte.", r: ["Se lo digo claro y a la cara.", "Le pregunto si le pasa algo.", "Cambio el plan para que no se note.", "La hago yo. Otra vez."] },
      { p: "En un grupo te piden, sobre todo:", r: ["Que decidas.", "Que hables con fulanito.", "Una idea.", "Que lo termines."] },
    ],
    perfiles: [
      { nombre: "Al timón", dice: "Cuando nadie decide, decides tú. Contigo las cosas arrancan.", bien: "Das dirección cuando hay lío.", ojo: "Mandar no es lo mismo que liderar: quien lidera también pregunta.", prueba: "En el próximo grupo, habla el último. Escucha a todos y luego propón." },
      { nombre: "El pegamento", dice: "Te das cuenta de cómo está cada uno. Sin ti, el grupo se desmonta.", bien: "Consigues que la gente se entienda.", ojo: "Cargar con los líos de todos y olvidarte de los tuyos.", prueba: "Di «no» a una cosa pequeña esta semana. Con cariño, pero «no»." },
      { nombre: "La chispa", dice: "Traes la idea que nadie esperaba. Unas veces es un disparate y otras lo salva todo.", bien: "Sacas al grupo del camino aburrido.", ojo: "Cambiar de idea cuando los demás ya van por la mitad.", prueba: "Cuando se te ocurra algo, di también el primer paso para hacerlo. Las ideas con piernas llegan más lejos." },
      { nombre: "La sala de máquinas", dice: "Hablas poco y haces mucho. Lo que prometes, aparece hecho.", bien: "Se puede contar contigo, y eso lo nota todo el mundo.", ojo: "Hacer lo de los demás en silencio hasta que revientas.", prueba: "La próxima vez que alguien no cumpla, díselo antes de hacerlo tú." },
    ] },
  { id: "brujula", titulo: "¿Hacia dónde apunta tu brújula?", lema: "Seis líos sin respuesta buena. Bueno, con cuatro", quien: "maya", pregunta: "¿Me pones un dilema difícil de esos que no tienen una respuesta fácil?",
    preguntas: [
      { p: "Te encuentras veinte euros en el pasillo del cole.", r: ["Los entrego. No son míos y punto.", "Pregunto por si alguien lo está pasando mal por ellos.", "Me quedo pensando. Mucho rato. Al lado de la máquina de bocadillos.", "Los devuelvo aunque se rían de mí."] },
      { p: "Tu mejor amigo te enseña un dibujo horrible. Está orgullosísimo.", r: ["Le digo la verdad, con cuidado.", "Le digo lo que más me gusta, que algo hay.", "Le pregunto qué quería dibujar.", "Le digo que siga, que nadie empieza bien."] },
      { p: "Todos se ríen de una broma sobre alguien. A ti no te hace gracia.", r: ["No me río. Me parece injusto.", "Luego voy a ver cómo está esa persona.", "Me pregunto por qué a los demás sí les hace.", "Digo: «Tíos, esto no mola»."] },
      { p: "Puedes ganar si haces una trampa pequeñita. Nadie lo sabría.", r: ["Lo sabría yo.", "No: el otro se lo ha currado.", "Depende. ¿Quién puso esa norma y por qué?", "Prefiero perder jugando como quiero."] },
      { p: "Has metido la pata y nadie sabe que has sido tú.", r: ["Lo digo.", "Lo arreglo para que nadie pague por mí.", "Pienso qué pasaría en cada caso.", "Me tiembla la voz, pero lo digo."] },
      { p: "Si tu vida fuera un juego, ¿por qué te gustaría que te recordaran?", r: ["Porque jugaba limpio.", "Porque ayudaba a los demás.", "Porque pensaba por su cuenta.", "Porque se atrevía."] },
    ],
    perfiles: [
      { nombre: "Apunta a lo justo", dice: "Te importa que las cosas sean limpias, también cuando nadie mira.", bien: "La gente se fía de tu palabra.", ojo: "Ser tan duro contigo como con las normas.", prueba: "Un emperador romano, Marco Aurelio, se apuntaba esto: si no es correcto, no lo hagas; si no es verdad, no lo digas. Pruébalo un día entero. Es más difícil que un jefe final." },
      { nombre: "Apunta a los demás", dice: "Antes de decidir, piensas a quién le afecta. Eso se entrena, y tú ya vas entrenando.", bien: "Haces que otros se sientan menos solos.", ojo: "Cuidar de todos menos de ti.", prueba: "Haz hoy algo bueno por alguien sin que se entere. No vale contarlo." },
      { nombre: "Apunta a las preguntas", dice: "No te tragas las cosas enteras. Las miras por debajo, por si hay truco.", bien: "Piensas por tu cuenta, y eso hoy es casi un superpoder.", ojo: "Pensar tanto que decidan otros.", prueba: "Coge algo que des por seguro y busca el mejor argumento en contra. No para cambiar de idea, sino para saber por qué la tienes." },
      { nombre: "Apunta a la valentía", dice: "Haces lo que crees aunque te tiemblen las piernas. Eso es ser valiente; lo otro es no enterarse.", bien: "Otros se atreven porque te ven a ti.", ojo: "Confundir valiente con imprudente. Un reto peligroso no demuestra nada.", prueba: "Haz esta semana una cosa pequeña que te dé corte: preguntar en clase, saludar a alguien nuevo. Pequeña de verdad." },
    ] },
];
