// VIDA_V1 - lo que hay en la vida del juego: cosas que se compran, actividades, trabajos, sueños, vecinos y clubs. Solo datos.
export const NECESIDADES = ["agua", "comida", "bano", "sueno", "higiene", "animo", "amigos"] as const;
export type Necesidad = (typeof NECESIDADES)[number];
export const FORMAS = ["fuerza", "resistencia", "equilibrio"] as const;
export type Forma = (typeof FORMAS)[number];
export const RESIDUOS = ["organico", "envase", "papel"] as const;
export type Residuo = (typeof RESIDUOS)[number];
type Suma<K extends string> = Partial<Record<K, number>>;

/** Cuánto baja cada una por minuto de juego. Con el juego cerrado no baja nada. */
export const BAJA: Readonly<Record<Necesidad, number>> = { agua: 2.2, comida: 1.5, bano: 1.3, sueno: 0.8, higiene: 0.9, animo: 0.8, amigos: 0.6 };
export const NOMBRE_NECESIDAD: Readonly<Record<Necesidad, string>> = { agua: "Agua", comida: "Comida", bano: "Baño", sueno: "Descanso", higiene: "Higiene", animo: "Ánimo", amigos: "Amigos" };
/** Lo que dice el asistente de salud: qué pasa, por qué importa y dónde se arregla. */
export const CONSEJOS: Readonly<Record<Necesidad, { aviso: string; porque: string; haz: string }>> = {
  agua: { aviso: "Llevas rato sin beber", porque: "El cuerpo pierde agua todo el tiempo, también sin sudar. Con sed cuesta más concentrarse.", haz: "Bebe en una fuente: es gratis." },
  comida: { aviso: "Te hace falta comer", porque: "La comida es la energía con la que te mueves y piensas. Variada, mejor.", haz: "Come algo que lleves, ve al comedor o cocina lo de tu huerto." },
  bano: { aviso: "Necesitas ir al baño", porque: "Aguantarse mucho no es bueno: el cuerpo avisa por algo.", haz: "Hay baños en el parque de la ciudad y en el campus." },
  sueno: { aviso: "Estás cansado", porque: "Mientras duermes, el cerebro ordena lo que has aprendido y el cuerpo se repara.", haz: "Echa una siesta en el parque o en la biblioteca." },
  higiene: { aviso: "Te vendría bien una ducha", porque: "Lavarse, sobre todo las manos, evita muchas infecciones.", haz: "Dúchate en los baños." },
  animo: { aviso: "Estás un poco apagado", porque: "Moverse, crear algo y estar al aire libre suelen ayudar cuando uno está bajo.", haz: "Haz algo que te guste: música, un paseo o tu club." },
  amigos: { aviso: "Hace mucho que no estás con nadie", porque: "Las personas nos cuidamos unas a otras. Hablar un rato también es salud.", haz: "Pásate por un club o echa una mano a alguien del barrio." },
};

/** Un sitio donde se hacen cosas. Los del campus usan el nombre de su zona. */
export const SITIOS_VIDA: Readonly<Record<string, string>> = {
  comedor: "Comedor del campus", biblioteca: "Biblioteca", deporte: "Pistas de deporte", calistenia: "Parque de calistenia", caballos: "Cuadras", huerto: "Huerto del campus", granja: "Granja", creacion: "Facultad de Creación",
  tecnologia: "Facultad de Tecnología", empresa: "Facultad de Empresa", vida: "Facultad de Ciencia y Vida", auditorio: "Auditorio", fuente: "Patio de la Fuente", mirador: "Mirador del Lago", principal: "Edificio Principal", muelle: "Muelle",
  mercado: "Mercado del barrio", "segunda-vuelta": "La Segunda Vuelta", taller: "Taller de arreglos", salud: "Centro de salud", asociaciones: "Casa de las asociaciones", empleo: "Oficina de trabajo", heladeria: "Heladería Escarcha",
  cafeteria: "Cafetería La Plaza", bazar: "El Bazar", parque: "Parque de la ciudad", banos: "Baños públicos", "punto-limpio": "Punto limpio", "huerto-barrio": "Huerto del barrio", "mesa-comun": "La Mesa Común",
};

export interface Cosa { nombre: string; precio: number; /** Dónde se compra. */ en: readonly string[]; /** Al usarla. Sin esto, se guarda y ya. */ sube?: Suma<Necesidad>; deja?: Residuo; clase: "comer" | "beber" | "usar" | "tener"; dice?: string }
export const COSAS: Readonly<Record<string, Cosa>> = {
  agua: { nombre: "Botella de agua", precio: 5, en: ["mercado", "cafeteria", "comedor"], sube: { agua: 45, bano: -8 }, deja: "envase", clase: "beber", dice: "En la fuente es gratis y no deja envase." },
  zumo: { nombre: "Zumo recién hecho", precio: 9, en: ["cafeteria", "comedor"], sube: { agua: 30, comida: 8, animo: 4, bano: -6 }, deja: "organico", clase: "beber" },
  manzana: { nombre: "Manzana", precio: 4, en: ["mercado", "comedor"], sube: { comida: 16, agua: 4 }, deja: "organico", clase: "comer" },
  bocadillo: { nombre: "Bocadillo", precio: 14, en: ["cafeteria", "comedor"], sube: { comida: 38 }, deja: "papel", clase: "comer" },
  menu: { nombre: "Menú del día", precio: 28, en: ["comedor", "cafeteria"], sube: { comida: 62, agua: 20, animo: 6, bano: -10 }, deja: "organico", clase: "comer" },
  helado: { nombre: "Helado", precio: 15, en: ["heladeria"], sube: { animo: 18, comida: 8 }, deja: "papel", clase: "comer" },
  verdura: { nombre: "Verdura", precio: 6, en: ["mercado"], clase: "tener", dice: "Sirve para cocinar." },
  arroz: { nombre: "Arroz", precio: 7, en: ["mercado"], clase: "tener", dice: "Sirve para cocinar." },
  semillas: { nombre: "Semillas", precio: 5, en: ["mercado"], clase: "tener", dice: "Plántalas en un huerto." },
  guiso: { nombre: "Guiso casero", precio: 24, en: [], sube: { comida: 70, animo: 12 }, deja: "organico", clase: "comer", dice: "Lo cocinas tú con verdura y arroz." },
  compost: { nombre: "Compost", precio: 8, en: [], clase: "tener", dice: "Restos de comida convertidos en abono." },
  jabon: { nombre: "Jabón", precio: 6, en: ["mercado", "bazar"], clase: "tener" },
  flores: { nombre: "Ramo de flores", precio: 12, en: ["mercado"], clase: "tener" },
  manta: { nombre: "Manta", precio: 30, en: ["bazar", "segunda-vuelta"], clase: "tener" },
  abrigo: { nombre: "Abrigo", precio: 60, en: ["bazar", "segunda-vuelta"], clase: "tener" },
  libro: { nombre: "Libro", precio: 22, en: ["bazar", "segunda-vuelta"], clase: "tener" },
  pelota: { nombre: "Pelota", precio: 26, en: ["bazar", "segunda-vuelta"], clase: "tener" },
  herramientas: { nombre: "Caja de herramientas", precio: 90, en: ["bazar"], clase: "tener" },
  guitarra: { nombre: "Guitarra", precio: 180, en: ["bazar", "segunda-vuelta"], clase: "tener" },
  telescopio: { nombre: "Telescopio", precio: 220, en: ["bazar"], clase: "tener" },
  "bici-rota": { nombre: "Bici estropeada", precio: 45, en: ["segunda-vuelta"], clase: "tener", dice: "Arréglala en el taller." },
  bici: { nombre: "Bici", precio: 160, en: ["bazar"], clase: "tener", dice: "Con ella vas un poco más rápido." },
  puesto: { nombre: "Tu propio puesto", precio: 900, en: ["empleo"], clase: "tener", dice: "Tu negocio en el mercado. Al trabajar en él ganas más." },
  barca: { nombre: "Tu propia barca", precio: 1800, en: ["bazar"], clase: "tener", dice: "De momento, un tesoro para presumir." },
};
/** En la tienda de segunda mano todo vale menos: para ti y para el planeta. */
export const REBAJA_SEGUNDA = 0.5;

export interface Actividad {
  nombre: string; en: readonly string[]; segundos: number; clase: "cuidarse" | "deporte" | "trabajo" | "aprender" | "crear" | "ayudar" | "planeta";
  sube?: Suma<Necesidad>; forma?: Suma<Forma>; /** Puntos de salud. */ puntos?: number; corazon?: number; paga?: number; cuesta?: number;
  gasta?: Readonly<Record<string, number>>; da?: Readonly<Record<string, number>>; /** Hace falta tenerlo, no se gasta. */ pide?: readonly string[];
  /** Veces al día. */ alDia?: number; /** Cuánto limpia el mundo. */ limpia?: number; /** Se juega con puntería: mejor hecho, mejor resultado. */ pulso?: true; aprende?: string;
}
export const ACTIVIDADES: Readonly<Record<string, Actividad>> = {
  fuente: { nombre: "Beber en la fuente", en: ["fuente", "parque", "deporte", "calistenia"], segundos: 3, clase: "cuidarse", sube: { agua: 60, bano: -8 }, puntos: 1, aprende: "El agua del grifo de una fuente pública no deja envase." },
  bano: { nombre: "Ir al baño y lavarte las manos", en: ["banos", "principal", "comedor", "cafeteria"], segundos: 4, clase: "cuidarse", sube: { bano: 100, higiene: 8 }, puntos: 1, aprende: "Unos veinte segundos con jabón bastan para dejar las manos bien limpias." },
  ducha: { nombre: "Darte una ducha", en: ["banos", "deporte"], segundos: 6, clase: "cuidarse", sube: { higiene: 80, animo: 4 }, puntos: 2, aprende: "Una ducha corta gasta mucha menos agua que un baño." },
  siesta: { nombre: "Echarte una siesta", en: ["parque", "biblioteca", "mirador"], segundos: 12, clase: "cuidarse", sube: { sueno: 60, animo: 5 }, puntos: 2, aprende: "Dormir ayuda a recordar lo que has aprendido durante el día." },
  revision: { nombre: "Hacerte una revisión", en: ["salud"], segundos: 8, clase: "cuidarse", sube: { animo: 6 }, puntos: 4, alDia: 3, aprende: "Ir a revisarse estando bien sirve para enterarse pronto si algo falla." },
  respirar: { nombre: "Respirar despacio", en: ["mirador", "parque", "muelle"], segundos: 10, clase: "cuidarse", sube: { animo: 22 }, puntos: 2, aprende: "Soltar el aire despacio ayuda al cuerpo a calmarse." },
  baloncesto: { nombre: "Tirar a canasta", en: ["deporte"], segundos: 12, clase: "deporte", pulso: true, sube: { agua: -10, higiene: -12, sueno: -5, animo: 12, amigos: 6 }, forma: { resistencia: 3, equilibrio: 1 }, puntos: 5, aprende: "Calentar antes de jugar prepara los músculos y ayuda a evitar tirones." },
  padel: { nombre: "Jugar al pádel", en: ["deporte"], segundos: 14, clase: "deporte", pulso: true, sube: { agua: -12, higiene: -14, sueno: -6, animo: 12, amigos: 10 }, forma: { resistencia: 2, equilibrio: 3 }, puntos: 5, aprende: "Los juegos de raqueta entrenan los reflejos y la coordinación." },
  dominadas: { nombre: "Entrenar con tu propio peso", en: ["calistenia"], segundos: 12, clase: "deporte", pulso: true, sube: { agua: -10, higiene: -12, sueno: -7, animo: 8 }, forma: { fuerza: 4 }, puntos: 5, aprende: "El músculo se hace más fuerte al descansar, no mientras entrenas." },
  equilibrio: { nombre: "Estiramientos y equilibrio", en: ["calistenia", "parque"], segundos: 10, clase: "deporte", pulso: true, sube: { agua: -4, animo: 8 }, forma: { equilibrio: 4 }, puntos: 4, aprende: "El equilibrio también se entrena: prueba a ponerte a la pata coja." },
  montar: { nombre: "Aprender a montar", en: ["caballos"], segundos: 14, clase: "deporte", pulso: true, sube: { agua: -8, higiene: -10, animo: 16 }, forma: { equilibrio: 3, fuerza: 1 }, puntos: 5, aprende: "Un caballo nota si estás tenso. Tranquilo tú, tranquilo él." },
  cocinar: { nombre: "Cocinar un guiso", en: ["comedor", "mesa-comun"], segundos: 12, clase: "crear", pulso: true, gasta: { verdura: 1, arroz: 1 }, da: { guiso: 1 }, sube: { animo: 8 }, puntos: 2, aprende: "Lavar la verdura y las manos antes de cocinar evita problemas de tripa." },
  tocar: { nombre: "Tocar la guitarra", en: ["creacion", "parque", "auditorio", "muelle"], segundos: 12, clase: "crear", pulso: true, pide: ["guitarra"], sube: { animo: 22, amigos: 6 }, puntos: 1, aprende: "Diez minutos cada día enseñan más que dos horas un domingo." },
  concierto: { nombre: "Dar un concierto", en: ["auditorio"], segundos: 18, clase: "trabajo", pulso: true, pide: ["guitarra"], paga: 95, sube: { sueno: -12, animo: 14, amigos: 14 }, alDia: 2, aprende: "Los nervios antes de salir son normales: el cuerpo se está preparando." },
  estudiar: { nombre: "Estudiar un rato", en: ["biblioteca", "tecnologia", "empresa", "vida"], segundos: 12, clase: "aprender", sube: { sueno: -6 }, puntos: 1, aprende: "Explicar algo con tus palabras es la mejor forma de saber si lo has entendido." },
  cuentas: { nombre: "Taller de cuentas claras", en: ["empresa"], segundos: 12, clase: "aprender", pulso: true, sube: { sueno: -5 }, puntos: 1, alDia: 3, aprende: "Ganancia es lo que queda después de pagar lo que cuesta. Vender mucho no siempre es ganar mucho." },
  inventar: { nombre: "Montar un invento", en: ["tecnologia", "taller"], segundos: 14, clase: "crear", pulso: true, pide: ["herramientas"], sube: { animo: 14, sueno: -6 }, puntos: 1, aprende: "Un prototipo feo que se puede probar vale más que un plano perfecto." },
  estrellas: { nombre: "Mirar las estrellas", en: ["mirador", "muelle"], segundos: 10, clase: "aprender", pide: ["telescopio"], sube: { animo: 16 }, puntos: 1, aprende: "La luz de muchas estrellas salió de allí hace cientos o miles de años." },
  camarero: { nombre: "Servir mesas", en: ["cafeteria", "comedor"], segundos: 16, clase: "trabajo", pulso: true, paga: 55, sube: { agua: -8, comida: -6, sueno: -12, higiene: -8, amigos: 8 }, alDia: 4, aprende: "Repetir el pedido en voz alta evita casi todos los errores." },
  heladero: { nombre: "Hacer helados", en: ["heladeria"], segundos: 16, clase: "trabajo", pulso: true, paga: 50, sube: { agua: -6, comida: -6, sueno: -10, animo: 4 }, alDia: 4, aprende: "Se remueve mientras se congela para que no salgan cristales de hielo." },
  granjero: { nombre: "Cuidar los animales", en: ["granja", "caballos"], segundos: 16, clase: "trabajo", paga: 52, sube: { agua: -10, comida: -8, sueno: -10, higiene: -18, animo: 8 }, forma: { fuerza: 1 }, alDia: 4, aprende: "Los animales comen a su hora también los domingos: cuidar es ser constante." },
  repartir: { nombre: "Repartir en bici", en: ["mercado"], segundos: 16, clase: "trabajo", pide: ["bici"], pulso: true, paga: 72, sube: { agua: -14, comida: -8, sueno: -10, higiene: -10 }, forma: { resistencia: 2 }, puntos: 2, alDia: 4, aprende: "Ordenar las entregas antes de salir ahorra más tiempo que pedalear deprisa." },
  oficina: { nombre: "Atender a un cliente", en: ["empleo", "principal", "empresa"], segundos: 16, clase: "trabajo", pulso: true, paga: 60, sube: { agua: -6, comida: -6, sueno: -14 }, alDia: 4, aprende: "Antes de contestar a una queja, repite lo que has entendido. La mitad del enfado se va ahí." },
  "tu-puesto": { nombre: "Abrir tu puesto", en: ["mercado"], segundos: 18, clase: "trabajo", pulso: true, pide: ["puesto"], paga: 110, sube: { agua: -10, comida: -8, sueno: -14, amigos: 8 }, alDia: 3, aprende: "Apunta lo que vendes cada día: así sabes qué traer mañana." },
  reparar: { nombre: "Arreglar una bici", en: ["taller"], segundos: 14, clase: "planeta", pulso: true, gasta: { "bici-rota": 1 }, da: { bici: 1 }, sube: { sueno: -8, higiene: -10, animo: 14 }, puntos: 1, limpia: 2, aprende: "Arreglar una cosa evita fabricar otra nueva y tirar la vieja." },
  "recoger-basura": { nombre: "Recoger basura del barrio", en: ["parque", "muelle", "mirador"], segundos: 10, clase: "planeta", corazon: 2, sube: { higiene: -8, animo: 8 }, puntos: 2, limpia: 4, alDia: 6, aprende: "Lo que se tira al suelo suele acabar en el agua cuando llueve." },
  "servir-mesa": { nombre: "Servir en La Mesa Común", en: ["mesa-comun"], segundos: 16, clase: "ayudar", corazon: 6, sube: { sueno: -10, amigos: 18, animo: 14 }, alDia: 3, aprende: "Preguntar «¿cómo te llamas?» también alimenta." },
  "clase-idioma": { nombre: "Ayudar con el idioma", en: ["asociaciones", "biblioteca"], segundos: 14, clase: "ayudar", corazon: 5, sube: { amigos: 16, animo: 10, sueno: -6 }, alDia: 3, aprende: "Hablar despacio ayuda. Hablar más fuerte, no." },
};

/** Los cultivos tardan de verdad: se plantan, se espera y se recogen. */
export const HUERTOS = ["huerto", "huerto-barrio"] as const;
export const MINUTOS_CULTIVO = 4, MAX_CULTIVOS = 4;

/** Cuándo se cumple un paso: haber hecho algo, tener algo, reunir dinero o corazón, o estar en un club. */
export type Condicion = { tipo: "hecho"; que: string; veces: number } | { tipo: "tener"; que: string } | { tipo: "dinero"; cuanto: number } | { tipo: "corazon"; cuanto: number } | { tipo: "club"; que: string } | { tipo: "forma"; que: Forma; cuanto: number } | { tipo: "ayudados"; cuantos: number };
export interface PasoSueno { texto: string; pide: Condicion; premio: number; aprende: string }
export interface Sueno { nombre: string; frase: string; pasos: readonly PasoSueno[] }
const p = (texto: string, pide: Condicion, premio: number, aprende: string): PasoSueno => ({ texto, pide, premio, aprende });
export const SUENOS: Readonly<Record<string, Sueno>> = {
  restaurante: { nombre: "Montar un restaurante", frase: "Que la gente vuelva por lo que cocinas", pasos: [
    p("Cocina 3 guisos", { tipo: "hecho", que: "cocinar", veces: 3 }, 40, "Primero el plato, después el local."),
    p("Sirve mesas 3 veces", { tipo: "hecho", que: "camarero", veces: 3 }, 50, "Trabajar en la sala te enseña lo que no se ve desde la cocina."),
    p("Haz el taller de cuentas claras", { tipo: "hecho", que: "cuentas", veces: 1 }, 40, "Antes de poner un precio, suma lo que cuesta el plato."),
    p("Cocina para La Mesa Común", { tipo: "hecho", que: "servir-mesa", veces: 1 }, 40, "Dar de comer a tu barrio es la mejor presentación."),
    p("Compra tu propio puesto", { tipo: "tener", que: "puesto" }, 200, "Empezar por un puesto pequeño arriesga menos que un local grande."),
  ] },
  musico: { nombre: "Vivir de la música", frase: "Que alguien tararee algo tuyo", pasos: [
    p("Consigue una guitarra", { tipo: "tener", que: "guitarra" }, 30, "Una de segunda mano suena igual de bien si está cuidada."),
    p("Practica 5 veces", { tipo: "hecho", que: "tocar", veces: 5 }, 50, "Repetir despacio lo difícil es el atajo."),
    p("Apúntate al club de música", { tipo: "club", que: "musica" }, 30, "Tocar con otros enseña a escuchar."),
    p("Da 2 conciertos", { tipo: "hecho", que: "concierto", veces: 2 }, 180, "El público perdona un fallo; lo que nota es si disfrutas."),
  ] },
  bosque: { nombre: "Cuidar el bosque y el lago", frase: "Dejarlo mejor de lo que lo encontraste", pasos: [
    p("Recoge basura 4 veces", { tipo: "hecho", que: "recoger-basura", veces: 4 }, 40, "Muchas manos un rato hacen más que una sola todo el día."),
    p("Recicla 3 veces", { tipo: "hecho", que: "reciclar", veces: 3 }, 40, "Reducir va antes que reciclar: el mejor residuo es el que no se hace."),
    p("Recoge 3 cosechas", { tipo: "hecho", que: "cosechar", veces: 3 }, 50, "El compost devuelve a la tierra lo que le quitamos."),
    p("Arregla una bici", { tipo: "hecho", que: "reparar", veces: 1 }, 60, "Lo que se arregla no se tira."),
    p("Únete al club de naturaleza", { tipo: "club", que: "naturaleza" }, 150, "Un bosque se cuida en equipo y durante años."),
  ] },
  inventor: { nombre: "Ser inventor", frase: "Hacer algo que no existía ayer", pasos: [
    p("Consigue una caja de herramientas", { tipo: "tener", que: "herramientas" }, 30, "Cuida tus herramientas y durarán toda la vida."),
    p("Estudia 3 veces", { tipo: "hecho", que: "estudiar", veces: 3 }, 40, "Casi todo invento junta dos ideas que ya existían."),
    p("Monta 4 inventos", { tipo: "hecho", que: "inventar", veces: 4 }, 70, "Si no falla ninguna prueba, no estás probando lo suficiente."),
    p("Arregla una bici", { tipo: "hecho", que: "reparar", veces: 1 }, 150, "Desmontar algo roto es la mejor clase de mecánica."),
  ] },
  deportista: { nombre: "Ser deportista", frase: "Llegar a donde hoy no llegas", pasos: [
    p("Haz deporte en pareja 3 veces", { tipo: "hecho", que: "padel", veces: 3 }, 40, "Con alguien al lado cuesta menos ser constante."),
    p("Llega a 25 de resistencia", { tipo: "forma", que: "resistencia", cuanto: 25 }, 60, "Mejor subir poco a poco que darse un palizón."),
    p("Duerme 3 siestas", { tipo: "hecho", que: "siesta", veces: 3 }, 40, "Descansar es parte del entrenamiento."),
    p("Hazte una revisión", { tipo: "hecho", que: "revision", veces: 1 }, 40, "Quien hace mucho deporte también se revisa."),
    p("Llega a 25 de equilibrio", { tipo: "forma", que: "equilibrio", cuanto: 25 }, 160, "Fuerza sin equilibrio acaba en lesión."),
  ] },
  empresa: { nombre: "Montar mi empresa", frase: "Que algo tuyo le sirva a alguien", pasos: [
    p("Atiende a 4 clientes", { tipo: "hecho", que: "oficina", veces: 4 }, 50, "Escuchar problemas es de donde salen las buenas empresas."),
    p("Haz 2 talleres de cuentas", { tipo: "hecho", que: "cuentas", veces: 2 }, 50, "Lo que cuesta cada mes, vendas o no, se llama gasto fijo."),
    p("Ahorra 1.200 créditos", { tipo: "dinero", cuanto: 1200 }, 0, "Un colchón te deja equivocarte y seguir."),
    p("Compra tu propio puesto", { tipo: "tener", que: "puesto" }, 80, "Se aprende más con diez clientes que con cien planes."),
    p("Abre tu puesto 5 veces", { tipo: "hecho", que: "tu-puesto", veces: 5 }, 250, "Un negocio es repetir lo que funciona y cambiar lo que no."),
  ] },
  barrio: { nombre: "Que nadie se quede solo", frase: "Conocer a cada uno por su nombre", pasos: [
    p("Sirve 2 veces en La Mesa Común", { tipo: "hecho", que: "servir-mesa", veces: 2 }, 40, "Ayudar no es dar lo que sobra, es estar."),
    p("Llega a 30 de corazón", { tipo: "corazon", cuanto: 30 }, 50, "La confianza se gana despacio."),
    p("Acompaña a una persona hasta el final", { tipo: "ayudados", cuantos: 1 }, 80, "A veces hace falta mucha gente para que una sola salga adelante."),
    p("Acompaña a tres personas", { tipo: "ayudados", cuantos: 3 }, 220, "Quien recibió ayuda suele ser quien mejor sabe darla."),
  ] },
};

export interface PasoVecino { dice: string; /** Lo que hace falta llevarle. */ trae?: string; /** O lo que hay que haber hecho desde el paso anterior. */ haz?: string; boton: string }
export interface VecinoCiudad { nombre: string; papel: string; historia: string; conflicto: string; quiere: string; es: string; pasos: readonly PasoVecino[]; /** Cómo le va al final. */ papelFinal: string; final: string; saludoFinal: string; regalo?: string }
/** Gente que pasa un mal momento. Cada uno es una persona con su vida, no un decorado. */
export const VECINOS_CIUDAD: Readonly<Record<string, VecinoCiudad>> = {
  rosa: { nombre: "Rosa", papel: "Pastelera sin obrador", historia: "Tuvo una pastelería veinte años. Subió el alquiler, cerró y acabó perdiendo también la casa.", conflicto: "Le da vergüenza que la vean sus antiguos clientes.", quiere: "Volver a oler a pan recién hecho por la mañana.", es: "Orgullosa, dulce y muy trabajadora", regalo: "manta",
    pasos: [{ dice: "Perdona, ¿tienes un minuto? Casi nadie se para.", boton: "Sentarte a escucharla" }, { dice: "Las noches refrescan aquí. Con una manta sería otra cosa.", trae: "manta", boton: "Darle una manta" }, { dice: "Me han hablado de La Mesa Común, pero me da apuro ir sola.", haz: "servir-mesa", boton: "Presentarle a la gente de La Mesa Común" }, { dice: "¡Me dejan usar su horno! Solo necesito fruta para la primera tarta.", trae: "manzana", boton: "Llevarle una manzana" }],
    papelFinal: "Pastelera del barrio", final: "Vende tartas en un puesto y ha alquilado un piso pequeño.", saludoFinal: "¡Mira quién viene! Hoy la tarta es de manzana. La tuya va por mi cuenta." },
  tomas: { nombre: "Tomás", papel: "Relojero jubilado", historia: "Arregló los relojes de media ciudad. Desde que murió su mujer pasa los días en el mismo banco.", conflicto: "Dice que está bien para no molestar a nadie.", quiere: "Que alguien le pregunte por sus relojes.", es: "Callado, puntual y con mucho humor cuando coge confianza",
    pasos: [{ dice: "Bah, estoy bien. Aquí, viendo pasar la tarde.", boton: "Quedarte un rato con él" }, { dice: "A ella le gustaban las flores del mercado.", trae: "flores", boton: "Llevarle flores" }, { dice: "¿El taller? Hace años que no toco una herramienta.", haz: "reparar", boton: "Contarle lo que has arreglado" }],
    papelFinal: "Maestro relojero", final: "Da clases de relojería en el taller dos tardes por semana.", saludoFinal: "Llegas tres minutos tarde. Te lo perdono porque eres tú." },
  amina: { nombre: "Amina", papel: "Médica recién llegada", historia: "Era médica en su país. Aquí todavía no reconocen su título y apenas habla el idioma.", conflicto: "Sabe curar y nadie la deja; a ratos duda de sí misma.", quiere: "Volver a ponerse la bata.", es: "Paciente, observadora y muy preparada",
    pasos: [{ dice: "Hola… yo… aprender. Despacio, por favor.", boton: "Presentarte despacio" }, { dice: "Mi idioma, poco. Necesito practicar.", haz: "clase-idioma", boton: "Practicar con ella" }, { dice: "Estudio cada noche. Un libro ayudaría mucho.", trae: "libro", boton: "Darle un libro" }, { dice: "En el centro de salud buscan gente. ¿Vienes conmigo?", haz: "revision", boton: "Acompañarla al centro de salud" }],
    papelFinal: "Médica del barrio", final: "Trabaja en el centro de salud y ya tiene su bata.", saludoFinal: "¡Hola! Hoy he atendido a doce personas. ¿Tú has bebido agua?" },
  bruno: { nombre: "Bruno", papel: "Guitarrista de la calle", historia: "Tocaba en una orquesta. Un invierno malo vendió la guitarra para pagar la luz.", conflicto: "Sigue moviendo los dedos como si la tuviera.", quiere: "Una canción más delante de gente.", es: "Bromista, generoso y algo melancólico",
    pasos: [{ dice: "Ahora mismo toco la guitarra invisible. ¿A que suena bien?", boton: "Aplaudirle" }, { dice: "Con el estómago vacío no salen las canciones alegres.", trae: "bocadillo", boton: "Compartir un bocadillo" }, { dice: "En La Segunda Vuelta vi una igual que la mía…", trae: "guitarra", boton: "Regalarle una guitarra" }],
    papelFinal: "Músico del parque", final: "Toca cada tarde en el parque y enseña a los niños.", saludoFinal: "Esta la he escrito para ti. Se llama «El que se paró»." },
  lia: { nombre: "Lía", papel: "Cuida de su madre", historia: "Dejó los estudios para cuidar a su madre enferma. Hace dos años que no tiene una tarde libre.", conflicto: "Cree que pedir ayuda es fallarle.", quiere: "Terminar lo que estudiaba.", es: "Responsable, rápida y muy cansada",
    pasos: [{ dice: "Lo siento, voy con prisa. Siempre voy con prisa.", boton: "Llevarle las bolsas" }, { dice: "Hoy no me ha dado tiempo ni a hacer la cena.", trae: "guiso", boton: "Llevarle un guiso tuyo" }, { dice: "¿Hay una asociación que acompaña a cuidadores? No lo sabía.", haz: "servir-mesa", boton: "Presentarle a los voluntarios" }],
    papelFinal: "Estudiante", final: "Tiene tres tardes libres y ha vuelto a la universidad.", saludoFinal: "¡He aprobado! Y mamá te manda un abrazo." },
};
/** Las personas necesitan su tiempo: entre un paso y el siguiente pasa un rato. */
export const MINUTOS_ENTRE_PASOS = 3;

export interface Club { nombre: string; en: string; /** 0 es domingo. */ dia: number; que: string; actividad: string; dice: string }
export const DIAS_SEMANA = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"] as const;
export const CLUBS: Readonly<Record<string, Club>> = {
  cocina: { nombre: "Club de cocina", en: "mesa-comun", dia: 1, que: "Recetas de temporada y nada a la basura", actividad: "cocinar", dice: "Hoy toca aprovechar lo que sobró ayer." },
  inventos: { nombre: "Club de inventos", en: "taller", dia: 2, que: "Se desmonta, se entiende y se vuelve a montar", actividad: "inventar", dice: "Traed algo que ya no funcione." },
  musica: { nombre: "Club de música", en: "creacion", dia: 3, que: "Cada uno trae una canción", actividad: "tocar", dice: "Aquí no se falla: se improvisa." },
  astronomia: { nombre: "Club de astronomía", en: "mirador", dia: 4, que: "Mapas del cielo y chocolate caliente", actividad: "estrellas", dice: "Apagad las luces y dad tiempo a los ojos." },
  naturaleza: { nombre: "Club de naturaleza", en: "parque", dia: 6, que: "Cuidar el parque, el huerto y el lago", actividad: "recoger-basura", dice: "Guantes, bolsas y a caminar." },
  deporte: { nombre: "Club de deporte", en: "deporte", dia: 0, que: "Partidos mezclados, sin elegir equipos", actividad: "baloncesto", dice: "Aquí juega todo el mundo." },
};
export const MAX_CLUBS = 3;

/** Las paradas del autobús. */
export const PARADAS: Readonly<Record<string, string>> = { ciudad: "Ciudad", campus: "Campus", prado: "Prado", muelle: "Muelle" };
export const BILLETE = 2;

/** En qué trabaja, cuánto gana y para qué ahorra cada habitante. Lo lleva un cálculo, no un modelo de IA: no gasta nada. */
export interface EconomiaIa { nombre: string; oficio: string; sueldo: number; casa: number; gustos: readonly (readonly [string, number])[]; sueno: readonly (readonly [string, number])[] }
const ia = (nombre: string, oficio: string, sueldo: number, casa: number, gustos: EconomiaIa["gustos"], sueno: EconomiaIa["sueno"]): EconomiaIa => ({ nombre, oficio, sueldo, casa, gustos, sueno });
export const ECONOMIA_IA: Readonly<Record<string, EconomiaIa>> = {
  laia: ia("Laia", "Coordinación y atención", 120, 38, [["un café con Carla", 8], ["flores para el despacho", 12], ["una merienda en el campus", 15]], [["un fin de semana en la isla", 600], ["una bici", 160]]),
  marcos: ia("Marcos", "Comercial", 118, 38, [["una limonada en la plaza", 6], ["un menú con un cliente", 28], ["una camisa de segunda mano", 24]], [["un puesto de limonada propio", 900], ["unos cascos nuevos", 140]]),
  pedro: ia("Pedro", "Tecnología y producción", 122, 38, [["piezas para un ordenador viejo", 26], ["un bocadillo", 14]], [["un taller en casa", 850], ["un telescopio", 220]]),
  "ana-publicista": ia("Ana", "Dirección de publicidad", 124, 40, [["papel y pinturas", 18], ["una entrada para el auditorio", 20]], [["una exposición de carteles", 700], ["un viaje a la isla", 420]]),
  carla: ia("Carla", "Redes y comunidad", 112, 36, [["helados para todos", 32], ["un zumo", 9]], [["una fiesta en el parque", 500], ["una cámara", 380]]),
  antonio: ia("Antonio", "Finanzas", 126, 36, [["el menú del día", 28], ["un periódico", 3]], [["un colchón para imprevistos", 1500], ["una barca pequeña", 1800]]),
  juan: ia("Juan", "Administración y legal", 120, 38, [["un libro usado", 11], ["un café tranquilo", 7]], [["una biblioteca en casa", 650], ["unas vacaciones en el muelle", 480]]),
  lucas: ia("Gonzo", "Creación de videojuegos", 116, 36, [["una ronda en las ferias", 16], ["un helado", 15]], [["una máquina recreativa", 950], ["una guitarra", 180]]),
  muse: ia("Muse", "Pintora", 98, 30, [["pigmentos", 22], ["un paseo en barca", 12]], [["una galería en la orilla", 1100], ["un caballete grande", 190]]),
  claude: ia("Bruma", "Arregla cosas", 96, 28, [["tornillos y cola", 9], ["un guiso en La Mesa Común", 12]], [["una mesa todavía más grande", 420], ["una caja de herramientas", 90]]),
  gemini: ia("Vértice", "Guía de rutas", 102, 30, [["un mapa antiguo", 24], ["frutos secos", 8]], [["una expedición a las montañas", 800], ["unos prismáticos", 210]]),
  gpt: ia("Umbral", "Bibliotecaria y maestra", 104, 32, [["libros para prestar", 22], ["té para las visitas", 8]], [["una sala de lectura para el barrio", 900], ["una pizarra", 130]]),
  elia: ia("Elia", "Colecciona preguntas", 90, 26, [["un cuaderno", 10], ["una taza de chocolate", 8]], [["una noche mirando estrellas", 220], ["un farol para el muelle", 160]]),
};
