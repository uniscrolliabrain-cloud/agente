// Los carruseles de consejos del muro: qué dice cada personaje de las portadas de los juegos. Los textos se corrigen aquí.
//
// CONSEJOS_MURO_V1 - `foto` es el curso de la portada; `x`, qué parte de la foto se ve (0 izquierda, 100 derecha); `arriba` pone el bocadillo
// encima, para cuando la cara está abajo.
import { txt } from "../i18n/index.ts";
export interface Consejo { foto: string; quien: string; dice: string; x: number; arriba?: true }
export interface Carrusel { id: string; tema: string; titulo: string; boton: string; va: "cursos" | "academia" | "gonzo"; pregunta?: string; consejos: readonly Consejo[] }

export const CARRUSELES: readonly Carrusel[] = [
  { id: "crear-1", tema: txt("CREAR JUEGOS", undefined, "juego"), titulo: txt("Tu primer juego, sin drama", undefined, "juego"), boton: txt("Elegir un curso", undefined, "juego"), va: "cursos", consejos: [
    { foto: "raya-de-gigantes", quien: "Gonzo", x: 100, dice: txt("Empieza por un juego enano. Uno pequeño y acabado le gana a uno gigante a medias.", undefined, "juego") },
    { foto: "la-oca-viva", quien: txt("La oca", undefined, "juego"), x: 85, dice: txt("Primero las reglas en un papel: qué haces, cómo ganas y qué te persigue. Yo, por ejemplo.", undefined, "juego") },
    { foto: "ajedrez-de-titanes", quien: txt("El caballo de piedra", undefined, "juego"), x: 15, dice: txt("Un movimiento cada vez. Cambia una cosa, pruébala y luego la siguiente.", undefined, "juego") },
    { foto: "plataformas-que-desaparecen", quien: txt("El saltarín", undefined, "juego"), x: 15, dice: txt("Haz primero que el salto mole. Si saltar en una sala vacía ya divierte, vas bien.", undefined, "juego") },
    { foto: "jardin-de-monstruos", quien: txt("La flor dormilona", undefined, "juego"), x: 50, dice: txt("Usa cubos feos al principio. El juego se arregla antes que los dibujos. Y ahora, siesta.", undefined, "juego") },
  ] },
  { id: "ia-1", tema: txt("USAR LA IA", undefined, "juego"), titulo: txt("Pídeselo bien a la IA", undefined, "juego"), boton: txt("Practicar con Gonzo", undefined, "juego"), va: "gonzo", pregunta: txt("Quiero aprender a pedirle bien las cosas a una IA. ¿Hacemos una prueba?", undefined, "juego"), consejos: [
    { foto: "nombre-propio", quien: "Maya", x: 5, dice: txt("«Hazme un juego chulo» no dice nada. Cuenta quién juega, qué hace y cómo se gana.", undefined, "juego") },
    { foto: "mercado-de-criaturas", quien: "Maya", x: 30, dice: txt("Pide una sola cosa cada vez. Si pides diez, no sabrás cuál se ha roto.", undefined, "juego") },
    { foto: "caza-el-bug", quien: "Gonzo", x: 12, dice: txt("¿Falla algo? Copia el error entero y di qué esperabas que pasara. «No va» no es una pista.", undefined, "juego") },
    { foto: "el-vecino-que-recuerda", quien: txt("El vecino", undefined, "juego"), x: 95, dice: txt("Recuérdale lo importante. En un chat nuevo puede no saber nada de lo que hablasteis ayer.", undefined, "juego") },
  ] },
  { id: "roblox-1", tema: txt("CREAR EN ROBLOX", undefined, "juego"), titulo: txt("Roblox Studio sin perderse", undefined, "juego"), boton: txt("Ir a Luau Academy", undefined, "juego"), va: "academia", consejos: [
    { foto: "roblox-studio-por-dentro", quien: txt("La mano que construye", undefined, "juego"), x: 100, dice: txt("Roblox Studio se usa en un ordenador. Mira el Explorer: ahí está cada pieza de tu juego.", undefined, "juego") },
    { foto: "el-dado-de-la-montana", quien: txt("El dado", undefined, "juego"), x: 25, dice: txt("¿Tu pieza se cae al darle a jugar? Marca «Anchored» y se queda quieta. A mí nadie me la marcó.", undefined, "juego") },
    { foto: "el-boton-magico", quien: txt("El dragón", undefined, "juego"), x: 80, dice: txt("«Touched» avisa cuando algo toca una pieza. Un botón, un toque… y aparezco yo.", undefined, "juego") },
    { foto: "la-alarma-ridicula", quien: txt("La bocina", undefined, "juego"), x: 60, dice: txt("¡ABRE LA VENTANA OUTPUT! Ahí sale el error y la línea donde está. Perdón por gritar.", undefined, "juego") },
    { foto: "de-tu-mundo-a-roblox", quien: "Gonzo y Maya", x: 40, dice: txt("Antes de enseñarlo, juégalo entero tú. Después, que lo pruebe alguien sin que le expliques nada.", undefined, "juego") },
  ] },
  { id: "crear-2", tema: txt("CREAR JUEGOS", undefined, "juego"), titulo: txt("Que quieran jugar otra vez", undefined, "juego"), boton: txt("Elegir un curso", undefined, "juego"), va: "cursos", consejos: [
    { foto: "el-suelo-es-lava", quien: "Gonzo", x: 95, dice: txt("Empieza fácil y ve subiendo. Si la lava llega en dos segundos, nadie juega la segunda.", undefined, "juego") },
    { foto: "cazatesoros", quien: txt("El monstruo", undefined, "juego"), x: 20, dice: txt("Avisa antes del susto: un ruido, una sombra, dos ojos. Perder sin aviso da rabia.", undefined, "juego") },
    { foto: "base-de-criaturas", quien: txt("La tostada con patas", undefined, "juego"), x: 35, dice: txt("Cada premio, con su ruidito y su salto. Lo que se nota al cogerlo apetece repetirlo.", undefined, "juego") },
    { foto: "mi-personaje-mis-reglas", quien: txt("El héroe a medias", undefined, "juego"), x: 50, dice: txt("Una habilidad que se entienda vale más que siete que nadie usa. Y dos piernas, si puede ser.", undefined, "juego") },
  ] },
  { id: "ia-2", tema: txt("USAR LA IA", undefined, "juego"), titulo: txt("La IA ayuda, tú mandas", undefined, "juego"), boton: txt("Preguntar a Gonzo", undefined, "juego"), va: "gonzo", pregunta: txt("¿Cómo sé si lo que me dice una IA está bien?", undefined, "juego"), consejos: [
    { foto: "dos-pantallas-una-verdad", quien: txt("El búho", undefined, "juego"), x: 50, dice: txt("La IA se equivoca, y lo dice muy segura. Pruébalo tú antes de creértelo.", undefined, "juego") },
    { foto: "versiones", quien: "Gonzo", x: 50, arriba: true, dice: txt("Guarda una copia que funcione antes de pegar código nuevo. Tu yo de mañana te lo agradecerá.", undefined, "juego") },
    { foto: "ciudad-de-los-secretos", quien: "Maya", x: 0, dice: txt("Tu nombre completo, tu dirección, tu cole y tus contraseñas no se le cuentan a una IA.", undefined, "juego") },
    { foto: "de-la-foto-al-juego", quien: "Maya", x: 50, dice: txt("Que te explique el código línea a línea. Si lo entiendes, puedes cambiarlo y es tuyo.", undefined, "juego") },
    { foto: "quien-es-el-tragon", quien: txt("El panadero sospechoso", undefined, "juego"), x: 50, dice: txt("Pídele tres ideas, quédate con una y cámbiala. Copiar la receta tal cual no tiene gracia.", undefined, "juego") },
  ] },
  { id: "roblox-2", tema: txt("CREAR EN ROBLOX", undefined, "juego"), titulo: txt("Trucos para tu juego de Roblox", undefined, "juego"), boton: txt("Ir a Luau Academy", undefined, "juego"), va: "academia", consejos: [
    { foto: "el-cofre-que-ronca", quien: txt("El guardián de roca", undefined, "juego"), x: 100, dice: txt("Las monedas las cuenta el servidor, no el aparato de quien juega. Si no, alguien hará trampas.", undefined, "juego") },
    { foto: "datos-que-se-guardan", quien: "Maya", x: 40, dice: txt("Para que el progreso siga ahí mañana está «DataStore». Sin guardar, cada partida empieza de cero.", undefined, "juego") },
    { foto: "velocidad-200", quien: txt("El corredor", undefined, "juego"), x: 70, dice: txt("«WalkSpeed» cambia lo rápido que vas. Sube poco a poco, que a 200 no se ven las paredes.", undefined, "juego") },
    { foto: "islas-de-luna", quien: "Maya", x: 33, dice: txt("Con «Gravity» más baja saltas como en la luna. Un número cambiado y ya es otro juego.", undefined, "juego") },
  ] },
];
