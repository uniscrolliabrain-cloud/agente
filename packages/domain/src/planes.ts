// PLANES_V1 - lo que se puede hacer de verdad en Agntia World y Elia presenta. Solo lo que ya existe: ni un sitio inventado.
export interface Plan { id: string; nombre: string; claves: string; /** Qué se hace allí, a nivel de juego. */ que: string; /** Lo que dice Elia si no le sale nada mejor. */ dice: string; /** Adónde se va: un sitio del campus o una misión. */ va: { zona: string } | { mision: string }; /** Hacia dónde tira, para llevar la contraria con gracia. */ lado: "explora" | "aplica" | "genera" | "comprueba" | "expande" | "protege" }
const p = (id: string, nombre: string, va: Plan["va"], lado: Plan["lado"], claves: string, que: string, dice: string): Plan => ({ id, nombre, va, lado, claves, que, dice });
export const PLANES: readonly Plan[] = [
  p("dragones", "Nido de Dragones", { zona: "dragones" }, "expande", "dragón dragones volar fuego brasa jade ceniza", "En el nido viven Brasa, Jade y Ceniza. Te acercas a un dragón, te subes y vuelas. También echa fuego.", "Hay un nido. Hay dragones. Tú llevas el tuyo."),
  p("dinosaurios", "Valle de los Dinosaurios", { zona: "dinosaurios" }, "expande", "dinosaurio dinosaurios trueno tambor campanario rugir", "En el valle están Trueno, el tiranosaurio, Tambor y Campanario. Te subes a uno y corre contigo encima. Puedes hacer que ruja.", "Un tiranosaurio. Cero frenos. Vamos al valle."),
  p("gigantes", "Pradera de los Gigantes", { zona: "safari" }, "explora", "elefante león leona safari nube melena animales", "En la pradera viven Nube, la elefante, y Melena, el león gigante. Se monta en los dos. Nube echa agua.", "A la pradera. Nube es una elefante. Te va a mojar."),
  p("aves", "Atalaya de las Aves", { zona: "aves" }, "explora", "pájaro águila guacamayo aves volar cielo cierzo carnaval", "En la atalaya esperan Cierzo, el águila, y Carnaval, el guacamayo. Te subes y ves el campus desde arriba.", "Subimos con Cierzo. Desde arriba somos migas."),
  p("caballos", "Cuadras y picadero", { zona: "caballos" }, "aplica", "caballo caballos montar galopar centella tizón", "En las cuadras están Centella y Tizón. Te subes y galopas por los caminos de tierra.", "A las cuadras. Centella corre. Tizón se lo cree."),
  p("tesoro", "El tesoro del lago", { mision: "tesoro-lago" }, "comprueba", "tesoro cofre pistas buscar lago concha misión juego", "Es una búsqueda del tesoro: cruzas el lago en barco, coges una concha, sigues un camino de color y abres un cofre con una clave.", "Hay un cofre en el lago. Hay pistas. Yo no digo nada."),
  p("escape", "Escapa del bosque mágico", { mision: "escape-bosque" }, "comprueba", "escape escapar bosque adivinanza setas saltar misión juego", "Es un escape: el bosque te atrapa y para salir recorres dos caminos, saltas en una seta y aciertas una adivinanza.", "Entrar en el bosque es fácil. Lo divertido es salir."),
  p("faro", "El farolero del muelle", { mision: "faro-muelle" }, "aplica", "faro farol nico muelle flor misión tranquila", "Es una misión tranquila: hablas con Nico, le coges una flor del prado y se la llevas al muelle.", "Nico quiere una flor. Misión pequeña. Final bonito."),
  p("mirador", "Mirador del Lago", { zona: "mirador" }, "protege", "mirar lago tranquilo descansar vistas atardecer paz sentarse", "Desde el mirador se ve todo el lago. No hay que hacer nada.", "Un lago. Un mirador. Nada que hacer. Difícil, ¿eh?"),
  p("biblioteca", "Biblioteca del campus", { zona: "biblioteca" }, "protege", "leer libros biblioteca silencio juan", "En la biblioteca suele andar Juan. Se pasea entre los libros y se está en silencio.", "A la biblioteca. Hablamos bajito. Buscamos a Juan."),
  p("granja", "La granja", { zona: "granja" }, "protege", "granja animales gallina vaca huerto", "En la granja hay animales y al lado está el huerto. Se va a mirar y a pasear.", "A la granja. Los animales no tienen prisa. Aprende."),
  p("deporte", "Pistas de deporte", { zona: "deporte" }, "aplica", "deporte pádel baloncesto correr pistas", "Están las pistas de pádel y baloncesto. De momento se pasean y se corre por ellas: jugar con pelota todavía no se puede.", "A las pistas. Sin pelota. Con piernas. Corre."),
];
/** Lo que se le pide a Elia con el cuerpo: que venga detrás, que se quede o que lleve a un sitio. */
export type Orden = "sigue" | "quieta" | "lleva";
const llano = (t: string) => t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
export function ordenDe(text: string): Orden | undefined {
  const t = llano(text);
  if (/\b(no me sigas|deja de seguirme|quedate|espera(me)? (aqui|ahi)|esperame|parate|detente|no te muevas|quieta|vete a (tu )?casa)\b/.test(t)) return "quieta";
  if (/^(espera|para|quieto|alto)( ya| ahi| aqui)?$/.test(t)) return "quieta";
  if (/\b(vente|que (me|nos) sigas|(me|nos) (sigues|acompanas)|seguirme|seguirnos|acompanarme|detras de mi|ven que|vamos (juntos|juntas|alla|ahi)|vamonos)\b|\bvamos a (hacer|ver|jugar|buscar|dar|explorar|pasear|correr|coger|por)\b|^(venga |vale |pues |hala )*vamos$/.test(t)) return "sigue";
  if (/\b(sigueme|siguenos|acompana(me|nos)|ven(te)?( aqui| conmigo| con nosotros)?$|ven(te)? (aqui|conmigo|con nosotros|ya|elia)|vienes conmigo|elia ven|no te quedes ahi)\b/.test(t)) return "sigue";
  if (/\b(llevame|llevanos|vamos (al|a la|a los|a las|a un|a una|con)|quiero ir|ir (al|a la|a los|a las))\b/.test(t)) return "lleva";
  return undefined;
}
/** Lo mismo para cualquier personaje, que además sabe volverse a su sitio. */
export function ordenCuerpo(text: string): Orden | "vuelve" | undefined {
  const t = llano(text); if (/\b(vuelve|vuelvete|vete|regresa|puedes volver|puedes irte)( ya)? (a tu (sitio|casa|puesto|lugar)|a casa)\b/.test(t)) return "vuelve";
  return ordenDe(text);
}
export const planDe = (id: string) => PLANES.find((x) => x.id === id);
