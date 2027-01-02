// Francés con Maya: la escuela de francés de la Academia, con sus mundos, competencias e insignias.
//
// FRANCES_MAYA_V1 - se corrige a mano. Los cuatro últimos mundos llevan `desde` y se abren solos, uno por semana.
import { FRANCES_A } from "./juego-frances-mundos-a.ts";
import { FRANCES_B } from "./juego-frances-mundos-b.ts";
import type { Escuela } from "./juego-academia-tipos.ts";

export const FRANCES: Escuela = {
  id: "frances", nombre: "Francés con Maya", lema: "Francés que se escribe bien y se usa. Entra por el mundo que quieras.", profe: "maya", libre: true,
  mundos: [...FRANCES_A, ...FRANCES_B],
  competencias: {
    "fr.presente": "Verbos en presente", "fr.ser": "Être y avoir", "fr.negar": "Decir que no", "fr.articulos": "Artículos y género", "fr.cantidad": "Du, de la, des", "fr.contraidos": "Au, aux, du, des",
    "fr.adjetivos": "Adjetivos que concuerdan", "fr.homofonos": "Palabras que suenan igual", "fr.er": "¿-é o -er?", "fr.compuesto": "Passé composé", "fr.auxiliar": "Être o avoir en pasado", "fr.imparfait": "Imparfait",
    "fr.acentos": "Acentos", "fr.sonidos": "Cómo suena", "fr.apostrofo": "Apóstrofo", "fr.relativos": "Qui, que, où, dont", "fr.pronombres": "Le, lui, y, en", "fr.comparar": "Comparar",
    "fr.futuro": "Futuro", "fr.condicional": "Condicional y si", "fr.subjuntivo": "Il faut que", "fr.escribir": "Escribir historias", "fr.enlazar": "Enlazar ideas", "fr.expresiones": "Expresiones y falsos amigos",
  },
  insignias: [
    { id: "primer-paso", nombre: "Bonjour", como: "Acaba tu primera lección de francés." },
    { id: "sin-pistas", nombre: "Sin chuleta", como: "Acaba una lección sin errores y sin usar pistas." },
    { id: "racha-3", nombre: "Tres días seguidos", como: "Practica tres días seguidos." },
    { id: "diez-lecciones", nombre: "Diez lecciones", como: "Acaba diez lecciones de francés." },
    { id: "cazahomofonos", nombre: "Cazahomófonos", como: "Acaba las lecciones de «Suenan igual, los muy traidores».", mundo: "fr2" },
    { id: "adios-er", nombre: "Adiós, dudas de -er", como: "Domina «¿-é o -er?» en varios formatos.", domina: "fr.er" },
  ],
  reglas: ["Cuando acierte algo, pídele una frase suya con lo mismo: es lo que hace que se quede.", "Los ejemplos van en francés y la explicación, en español."],
};
