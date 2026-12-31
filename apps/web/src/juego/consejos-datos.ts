// Los carruseles de consejos del muro: qué dice cada personaje de las portadas de los juegos. Los textos se corrigen aquí.
//
// CONSEJOS_MURO_V1 - `foto` es el curso de la portada; `x`, qué parte de la foto se ve (0 izquierda, 100 derecha); `arriba` pone el bocadillo
// encima, para cuando la cara está abajo.
export interface Consejo { foto: string; quien: string; dice: string; x: number; arriba?: true }
export interface Carrusel { id: string; tema: string; titulo: string; boton: string; va: "cursos" | "academia" | "gonzo"; pregunta?: string; consejos: readonly Consejo[] }

export const CARRUSELES: readonly Carrusel[] = [
  { id: "crear-1", tema: "CREAR JUEGOS", titulo: "Tu primer juego, sin drama", boton: "Elegir un curso", va: "cursos", consejos: [
    { foto: "raya-de-gigantes", quien: "Gonzo", x: 100, dice: "Empieza por un juego enano. Uno pequeño y acabado le gana a uno gigante a medias." },
    { foto: "la-oca-viva", quien: "La oca", x: 85, dice: "Primero las reglas en un papel: qué haces, cómo ganas y qué te persigue. Yo, por ejemplo." },
    { foto: "ajedrez-de-titanes", quien: "El caballo de piedra", x: 15, dice: "Un movimiento cada vez. Cambia una cosa, pruébala y luego la siguiente." },
    { foto: "plataformas-que-desaparecen", quien: "El saltarín", x: 15, dice: "Haz primero que el salto mole. Si saltar en una sala vacía ya divierte, vas bien." },
    { foto: "jardin-de-monstruos", quien: "La flor dormilona", x: 50, dice: "Usa cubos feos al principio. El juego se arregla antes que los dibujos. Y ahora, siesta." },
  ] },
  { id: "ia-1", tema: "USAR LA IA", titulo: "Pídeselo bien a la IA", boton: "Practicar con Gonzo", va: "gonzo", pregunta: "Quiero aprender a pedirle bien las cosas a una IA. ¿Hacemos una prueba?", consejos: [
    { foto: "nombre-propio", quien: "Maya", x: 5, dice: "«Hazme un juego chulo» no dice nada. Cuenta quién juega, qué hace y cómo se gana." },
    { foto: "mercado-de-criaturas", quien: "Maya", x: 30, dice: "Pide una sola cosa cada vez. Si pides diez, no sabrás cuál se ha roto." },
    { foto: "caza-el-bug", quien: "Gonzo", x: 12, dice: "¿Falla algo? Copia el error entero y di qué esperabas que pasara. «No va» no es una pista." },
    { foto: "el-vecino-que-recuerda", quien: "El vecino", x: 95, dice: "Recuérdale lo importante. En un chat nuevo puede no saber nada de lo que hablasteis ayer." },
  ] },
  { id: "roblox-1", tema: "CREAR EN ROBLOX", titulo: "Roblox Studio sin perderse", boton: "Ir a Luau Academy", va: "academia", consejos: [
    { foto: "roblox-studio-por-dentro", quien: "La mano que construye", x: 100, dice: "Roblox Studio se usa en un ordenador. Mira el Explorer: ahí está cada pieza de tu juego." },
    { foto: "el-dado-de-la-montana", quien: "El dado", x: 25, dice: "¿Tu pieza se cae al darle a jugar? Marca «Anchored» y se queda quieta. A mí nadie me la marcó." },
    { foto: "el-boton-magico", quien: "El dragón", x: 80, dice: "«Touched» avisa cuando algo toca una pieza. Un botón, un toque… y aparezco yo." },
    { foto: "la-alarma-ridicula", quien: "La bocina", x: 60, dice: "¡ABRE LA VENTANA OUTPUT! Ahí sale el error y la línea donde está. Perdón por gritar." },
    { foto: "de-tu-mundo-a-roblox", quien: "Gonzo y Maya", x: 40, dice: "Antes de enseñarlo, juégalo entero tú. Después, que lo pruebe alguien sin que le expliques nada." },
  ] },
  { id: "crear-2", tema: "CREAR JUEGOS", titulo: "Que quieran jugar otra vez", boton: "Elegir un curso", va: "cursos", consejos: [
    { foto: "el-suelo-es-lava", quien: "Gonzo", x: 95, dice: "Empieza fácil y ve subiendo. Si la lava llega en dos segundos, nadie juega la segunda." },
    { foto: "cazatesoros", quien: "El monstruo", x: 20, dice: "Avisa antes del susto: un ruido, una sombra, dos ojos. Perder sin aviso da rabia." },
    { foto: "base-de-criaturas", quien: "La tostada con patas", x: 35, dice: "Cada premio, con su ruidito y su salto. Lo que se nota al cogerlo apetece repetirlo." },
    { foto: "mi-personaje-mis-reglas", quien: "El héroe a medias", x: 50, dice: "Una habilidad que se entienda vale más que siete que nadie usa. Y dos piernas, si puede ser." },
  ] },
  { id: "ia-2", tema: "USAR LA IA", titulo: "La IA ayuda, tú mandas", boton: "Preguntar a Gonzo", va: "gonzo", pregunta: "¿Cómo sé si lo que me dice una IA está bien?", consejos: [
    { foto: "dos-pantallas-una-verdad", quien: "El búho", x: 50, dice: "La IA se equivoca, y lo dice muy segura. Pruébalo tú antes de creértelo." },
    { foto: "versiones", quien: "Gonzo", x: 50, arriba: true, dice: "Guarda una copia que funcione antes de pegar código nuevo. Tu yo de mañana te lo agradecerá." },
    { foto: "ciudad-de-los-secretos", quien: "Maya", x: 0, dice: "Tu nombre completo, tu dirección, tu cole y tus contraseñas no se le cuentan a una IA." },
    { foto: "de-la-foto-al-juego", quien: "Maya", x: 50, dice: "Que te explique el código línea a línea. Si lo entiendes, puedes cambiarlo y es tuyo." },
    { foto: "quien-es-el-tragon", quien: "El panadero sospechoso", x: 50, dice: "Pídele tres ideas, quédate con una y cámbiala. Copiar la receta tal cual no tiene gracia." },
  ] },
  { id: "roblox-2", tema: "CREAR EN ROBLOX", titulo: "Trucos para tu juego de Roblox", boton: "Ir a Luau Academy", va: "academia", consejos: [
    { foto: "el-cofre-que-ronca", quien: "El guardián de roca", x: 100, dice: "Las monedas las cuenta el servidor, no el aparato de quien juega. Si no, alguien hará trampas." },
    { foto: "datos-que-se-guardan", quien: "Maya", x: 40, dice: "Para que el progreso siga ahí mañana está «DataStore». Sin guardar, cada partida empieza de cero." },
    { foto: "velocidad-200", quien: "El corredor", x: 70, dice: "«WalkSpeed» cambia lo rápido que vas. Sube poco a poco, que a 200 no se ven las paredes." },
    { foto: "islas-de-luna", quien: "Maya", x: 33, dice: "Con «Gravity» más baja saltas como en la luna. Un número cambiado y ya es otro juego." },
  ] },
];
