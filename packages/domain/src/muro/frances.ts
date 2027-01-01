// El francés del muro: consejos y entradas cortas con Maya. Los textos se corrigen aquí.
import type { Pieza } from "./tipos.ts";

export const FRANCES: readonly Pieza[] = [
  { tipo: "consejos", id: "frances-trucos", tema: "FRANCÉS", titulo: "Trucos que ni los franceses saben", boton: "Practicar con Maya", va: "maya", pregunta: "Ponme tres frases en francés con fallos y a ver si los pillo.", consejos: [
    { foto: "frances/truco-vendre", quien: "Maya", x: 50, dice: "¿-é o -er? Cambia el verbo por «vendre». ¿Cabe? Entonces -er. Medio país falla esto." },
    { foto: "frances/gato-avait", quien: "El gato", x: 50, dice: "«A» o «à»: prueba con «avait». Si la frase sobrevive, sin acento. Yo sobrevivo a todo." },
    { foto: "frances/sombrero", quien: "La ê", x: 50, dice: "Este tejadito tapa una s que se murió: forêt, hôpital, fête. Floresta, hospital, fiesta." },
    { foto: "frances/bocadillo", quien: "Maya", x: 50, dice: "Para decir que no, haz un bocadillo: ne, el verbo en medio y pas. Sin pan no vale." },
  ] },
  { tipo: "entrada", id: "frances-conejo", tema: "FRANCÉS", titulo: "Te han puesto un conejo", gancho: "En Francia no te dan plantón. Es peor.", foto: "frances/conejo", va: "maya", pregunta: "Enséñame tres expresiones francesas raras y úsalas en una historia absurda.",
    parrafos: ["Quedas a las cinco. Son las seis. No viene nadie. En francés: «Il m'a posé un lapin». Me ha puesto un conejo.", "Y si te desmayas del disgusto, «tu tombes dans les pommes»: caes en las manzanas. Si luego cuentas trolas sobre lo que pasó, «tu racontes des salades»: cuentas ensaladas.", "Resumen de la tarde: un conejo, unas manzanas y una ensalada. Casi te sale una merienda."],
    prueba: { pregunta: "«C'est du gâteau» quiere decir…", opciones: ["Hay tarta", "Está chupado", "Es un gato"], buena: 1, porque: "Es pan comido, pero en versión pastel. Gâteau es pastel; gato es chat." } },
  { tipo: "entrada", id: "frances-ochenta", tema: "FRANCÉS", titulo: "Noventa y nueve, o cómo sufrir contando", gancho: "99 en francés es una cuenta de mates.", foto: "frances/noventa", va: "maya", pregunta: "Hazme un concurso de números en francés, del 60 al 99.",
    parrafos: ["Hasta 69, todo bien. 70 es «soixante-dix»: sesenta-diez. Raro, pero vale.", "80 es «quatre-vingts»: cuatro veintes. Y 99, «quatre-vingt-dix-neuf»: cuatro-veinte-diez-nueve. Para decir tu puntuación hay que multiplicar y sumar.", "En Bélgica y Suiza dicen «septante» y «nonante», y miran a los franceses con cariño y pena."],
    prueba: { pregunta: "¿Qué número es «soixante et onze»?", opciones: ["61", "71", "81"], buena: 1, porque: "60 + 11 = 71. Sí, es una suma con traje de número." } },
  { tipo: "entrada", id: "frances-falsos", tema: "FRANCÉS", titulo: "Palabras que te quieren meter en un lío", gancho: "Nunca digas en una farmacia que estás «constipé».", foto: "frances/farmacia", va: "maya", pregunta: "Hazme un examen de falsos amigos en francés, con opciones.",
    parrafos: ["Tienes mocos. Entras en una farmacia francesa y dices «je suis constipé». Te dan algo para ir al baño. «Constipé» es estreñido; resfriado es «enrhumé».", "Más trampas: «gâteau» no maúlla, es un pastel. «Salir» no es salir, es ensuciar. Y «rester» no es restar: es quedarse."],
    prueba: { pregunta: "«Je reste ici» es…", opciones: ["Resto aquí", "Descanso aquí", "Me quedo aquí"], buena: 2, porque: "Rester es quedarse. Con las mates no tiene nada que ver." } },
  { tipo: "entrada", id: "frances-calle", tema: "FRANCÉS", titulo: "El idioma secreto que va al revés", gancho: "Coge una palabra, dale la vuelta y ya hablas verlan.", foto: "frances/verlan", va: "maya", pregunta: "Explícame el verlan y ponme palabras para adivinar.", reserva: true,
    parrafos: ["«L'envers» es «el revés». Cambia las sílabas de sitio y sale «verlan». El nombre ya es un ejemplo de sí mismo.", "«Merci» pasa a «cimer». «Louche», raro, a «chelou». «Fou», loco, a «ouf». Lo usa todo el mundo en la calle.", "En un examen, no. Queda como ir en pijama a una boda."],
    prueba: { pregunta: "«Relou» viene de «lourd» (pesado). ¿Qué es alguien relou?", opciones: ["Alguien fuerte", "Un plasta", "Un pirata"], buena: 1, porque: "Pesado de los que no se callan, no de los de báscula." } },
  { tipo: "consejos", id: "frances-escribir", tema: "ESCRIBIR", titulo: "Que tu historia en francés enganche", boton: "Escribir con Maya", va: "maya", pregunta: "Quiero escribir una historia corta en francés. Dame tres ideas para elegir.", reserva: true, consejos: [
    { foto: "frances/tres-ojos", quien: "Maya", x: 50, dice: "Empieza raro y con calma: «Ce matin-là, mon professeur avait trois yeux.»" },
    { foto: "frances/pum", quien: "El ¡PUM!", x: 50, dice: "El fondo, en imparfait. El ¡PUM!, en passé composé. Je dormais… et le mur a explosé." },
    { foto: "frances/dedos", quien: "El miedoso", x: 50, dice: "No digas «tenía miedo». Di «ses doigts tremblaient». Así me ven temblar. Gracias." },
  ] },
];
