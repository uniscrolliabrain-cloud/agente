// El manga en el muro: trucos de Maya y de los personajes del taller, y entradas cortas. Los textos se corrigen aquí.
import type { Pieza } from "./tipos.ts";

export const MANGA: readonly Pieza[] = [
  { tipo: "consejos", id: "manga-historias", tema: "MANGA", titulo: "Seis personajes, seis trucos", boton: "Inventar uno con Maya", va: "maya", pregunta: "Quiero inventar un personaje de manga. ¿Me das tres ideas raras?", consejos: [
    { foto: "manga/repartidora", quien: "La repartidora", x: 14, dice: "Tres cosas que se vean y ya me reconoces: casco rojo, flequillo y cara de haber liado algo." },
    { foto: "manga/inventor", quien: "El inventor", x: 50, dice: "Dame algo que quiero muchísimo y un defecto que lo estropea. El lío se escribe solo. Y arde." },
    { foto: "manga/portera", quien: "La portera", x: 86, dice: "No pongas «está enfadada». Dibuja las cejas. ¿Ves? Nadie me ha preguntado cómo estoy." },
    { foto: "manga/dormilon", quien: "El gato", x: 14, dice: "Cinco viñetas de carreras cansan. Mete una en silencio. O una siesta. Yo voto siesta." },
    { foto: "manga/robot", quien: "La robot novata", x: 50, dice: "Bocadillos de ocho palabras como mucho. Error: llevo doce. Error: ahora más. Ayuda." },
    { foto: "manga/cocinero", quien: "El cocinero", x: 86, dice: "Una página es como una sopa: si echas de todo, no sabe a nada. Una idea por viñeta." },
  ] },
  { tipo: "entrada", id: "manga-al-reves", tema: "MANGA", titulo: "¿Por qué el manga se lee «al revés»?", gancho: "Spoiler: para ellos, el que va al revés eres tú.", foto: "manga/azoteas", parrafos: [
    "En Japón el texto se escribe muchas veces de arriba abajo, en columnas, y las columnas van de derecha a izquierda. Así que el libro se abre por lo que para nosotros es el final.",
    "Las viñetas van igual: empiezas arriba a la derecha y acabas abajo a la izquierda. Hace años, aquí se daba la vuelta a los dibujos como en un espejo. Resultado: de pronto todo el mundo era zurdo.",
    "Si haces tu página, coloca primero a la derecha a quien habla primero. Si no, tu personaje contestará antes de que le pregunten.",
  ], prueba: { pregunta: "En una página de manga, ¿qué viñeta lees primero?", opciones: ["La de arriba a la derecha", "La de arriba a la izquierda", "La más grande"], buena: 0, porque: "Arriba a la derecha, y de ahí hacia la izquierda. La grande grita más, pero no se cuela." }, va: "maya", pregunta: "¿Me ayudas a ordenar las viñetas de una página de manga?" },
  { tipo: "consejos", id: "manga-ia", tema: "MANGA CON IA", titulo: "Que la IA dibuje lo tuyo", boton: "Probar con Maya", va: "maya", pregunta: "Quiero pedir un dibujo de manga. Ayúdame a mejorar mi prompt antes de gastarlo.", consejos: [
    { foto: "manga/portada", quien: "Maya", x: 12, dice: "«Dibuja algo chulo» no vale. Di quién, dónde, qué pasa justo ahora y desde dónde lo miras." },
    { foto: "manga/azoteas", quien: "El del chubasquero", x: 5, dice: "Un detalle raro vale más que diez normales. ¿A que ya has mirado la ventana?" },
    { foto: "manga/instituto", quien: "El de la taquilla", x: 62, dice: "Pide los dibujos sin letras y pon tú el texto. La IA escribe PELIRGO y se queda tan ancha." },
  ] },
  { tipo: "entrada", id: "manga-cuatro-golpes", tema: "MANGA", titulo: "Cuatro viñetas y una historia entera", gancho: "El truco tiene siglos y sigue funcionando en un móvil.", foto: "manga/instituto", parrafos: [
    "Se llama kishotenketsu. Suena a estornudo, pero son cuatro partes: empieza, sigue, giro y final. Viene de la poesía china antigua y el manga corto lo usa muchísimo.",
    "Prueba: 1, un chico espera el autobús. 2, el autobús no llega. 3, giro: lo conduce su abuela. 4, final: «Sube, que te has dejado el bocadillo».",
    "Fíjate en que nadie se ha peleado con nadie. Para que haya historia no hace falta un malo. Basta con algo que no te esperabas.",
  ], prueba: { pregunta: "¿Dónde va la sorpresa?", opciones: ["En la primera viñeta", "En la tercera", "Da igual"], buena: 1, porque: "Las dos primeras te hacen esperar una cosa. La tercera te la cambia. Sin esa espera no hay sorpresa." }, va: "maya", pregunta: "Vamos a hacer una historia de manga en cuatro viñetas. Empieza tú con tres ideas." },
  { tipo: "consejos", id: "manga-tinta", tema: "DIBUJAR A MANO", titulo: "Lo que separa un garabato de una viñeta", boton: "Ir al taller de manga", va: "cursos", consejos: [
    { foto: "manga/villana", quien: "La villana", x: 42, dice: "Media cara en negro del todo. Sin sombrear, sin pedir perdón. Da el doble de respeto." },
    { foto: "manga/corre", quien: "El que llega tarde", x: 45, dice: "No corren las piernas: corre la espalda. Inclina el cuerpo y el resto va detrás." },
    { foto: "manga/ojo", quien: "El ojo", x: 52, dice: "La ceja es la que actúa. Yo solo pongo el brillo y me llevo el mérito." },
    { foto: "manga/capa", quien: "El gato", x: 50, dice: "Una capa negra, una luna blanca y nada en medio. El contraste trabaja; yo poso." },
  ] },
];
