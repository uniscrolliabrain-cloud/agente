// Mundo 13 de Luau Academy: proyecto final. Planear, construir, probar, publicar y cuidar tu juego.
import type { Mundo } from "./juego-academia-tipos.ts";

export const MUNDO_13: Mundo = {
  id: "m13", n: 13, titulo: "Proyecto final", lema: "Tu primer juego de Roblox", icono: "rocket", color: "#ffc75a",
  lecciones: [
    {
      id: "m13-l1", mundo: "m13", titulo: "Planear tu juego", objetivo: "Definir objetivo, mecánica y reglas antes de construir.",
      competencia: "luau.plan",
      guion: "Llegaste al final del camino. Ahora toca tu propio juego. Antes de escribir código, decide una cosa: ¿qué hace el jugador y cómo se gana? Un plan pequeño vale más que mil ideas sueltas.",
      ejercicios: [
        { id: "m13-l1-e1", tipo: "opcion", competencia: "luau.plan", pregunta: "¿Cuál es el primer paso para crear tu juego?",
          opciones: ["Elegir una mecánica y un objetivo claro.", "Crear cien piezas sin rumbo.", "Escribir todas las líneas que sepas."], respuesta: "Elegir una mecánica y un objetivo claro.",
          pistas: ["Un juego necesita saber qué se hace y cómo se gana.", "Mejor pequeño y claro que enorme y confuso."],
          explicacion: "Antes de construir se decide qué hace el jugador y cuál es el objetivo.", correcto: "¡Eso es!", incorrecto: "Primero la idea: una mecánica y un objetivo claro." },
        { id: "m13-l1-e2", tipo: "verdad", competencia: "luau.plan", pregunta: "¿Verdadero o falso? Es mejor construir y probar una mecánica pequeña antes de añadir diez a la vez.",
          opciones: ["Verdadero", "Falso"], respuesta: "Verdadero",
          pistas: ["Si algo falla, es más fácil encontrarlo.", "Paso a paso se disfruta más."],
          explicacion: "Una mecánica cada vez deja probar, entender y arreglar antes de seguir.", correcto: "¡Exacto!", incorrecto: "Mejor de una en una: así se prueba bien cada cosa." },
        { id: "m13-l1-e3", tipo: "parejas", competencia: "luau.plan", pregunta: "Une cada palabra del plan con lo que significa.",
          parejas: [["Objetivo", "qué tiene que conseguir quien juega"], ["Mecánica", "qué puede hacer en el juego"], ["Regla", "qué está permitido y qué no"]],
          pistas: ["El objetivo es la meta.", "La mecánica es la acción."],
          explicacion: "Objetivo es la meta, mecánica es lo que se hace y regla es lo permitido.", correcto: "¡Eso es!", incorrecto: "Objetivo es la meta; mecánica lo que haces; regla lo permitido." },
      ],
    },
    {
      id: "m13-l2", mundo: "m13", titulo: "Construir por pasos", objetivo: "Crear una pieza, colocarla en el mundo y comprobar que existe.",
      competencia: "luau.construir",
      guion: "Tu juego empieza con una pieza. La creas, le pones tamaño y posición, la cuelgas del mundo y la pruebas. Después añades la siguiente. Así se construye todo.",
      ejercicios: [
        { id: "m13-l2-e1", tipo: "opcion", competencia: "luau.construir", pregunta: "¿Qué propiedad hace que una pieza no caiga al vacío?",
          opciones: ["Anchored = true", "Transparency = 1", "CanCollide = false"], respuesta: "Anchored = true",
          pistas: ["Anchored significa «anclada».", "Transparency solo la hace invisible."],
          explicacion: "Anchored = true fija la pieza en su sitio para que no caiga.", correcto: "¡Eso es!", incorrecto: "Anchored = true la sujeta y evita que caiga." },
        { id: "m13-l2-e2", tipo: "lineas", competencia: "luau.construir", pregunta: "Ordena las líneas para crear una plataforma, colocarla y verla en el mundo.",
          piezas: ["local plataforma = Instance.new(\"Part\")", "plataforma.Size = Vector3.new(8, 1, 8)", "plataforma.Position = Vector3.new(0, 5, 0)", "plataforma.Anchored = true", "plataforma.Parent = workspace"], respuesta: ["local plataforma = Instance.new(\"Part\")", "plataforma.Size = Vector3.new(8, 1, 8)", "plataforma.Position = Vector3.new(0, 5, 0)", "plataforma.Anchored = true", "plataforma.Parent = workspace"],
          pistas: ["Primero se crea la pieza.", "Las propiedades se cambian antes de darle Parent.", "Parent va al final para que aparezca."],
          explicacion: "Se crea, se le da tamaño, se coloca, se ancla y al final se mete en workspace.", correcto: "¡Eso es!", incorrecto: "Crea, da tamaño, coloca, ancla y al final pon Parent." },
        { id: "m13-l2-e3", tipo: "escribir", competencia: "luau.construir", pregunta: "Escribe una línea que cree una pieza nueva llamada plataforma.",
          respuesta: ["local plataforma = Instance.new(\"Part\")"],
          pistas: ["Usa Instance.new con Part.", "La variable se llama plataforma."],
          explicacion: "local plataforma = Instance.new(\"Part\").", correcto: "¡Perfecto!", incorrecto: "Debe ser local plataforma = Instance.new(\"Part\")." },
      ],
    },
    {
      id: "m13-l3", mundo: "m13", titulo: "Probar y arreglar", objetivo: "Depurar un fallo probando una cosa cada vez y leyendo lo que pasa.",
      competencia: "luau.probar",
      guion: "Algo no funciona. Bien: ahora empieza lo divertido. Mira el error, prueba, cambia una sola cosa y vuelve a probar. Un error es una pista, no un castigo.",
      ejercicios: [
        { id: "m13-l3-e1", tipo: "opcion", competencia: "luau.probar", pregunta: "¿Qué haces cuando algo del juego no funciona como esperabas?",
          opciones: ["Cambiar una sola cosa y volver a probar.", "Cambiar diez líneas a la vez.", "Cerrar y no tocarlo más."], respuesta: "Cambiar una sola cosa y volver a probar.",
          pistas: ["Así sabes qué cambio lo arregló.", "Paso a paso se encuentra el fallo."],
          explicacion: "Cambiar una cosa cada vez permite saber qué causó el problema y qué lo arregla.", correcto: "¡Eso es!", incorrecto: "Una sola cosa cada vez y probar." },
        { id: "m13-l3-e2", tipo: "verdad", competencia: "luau.probar", pregunta: "¿Verdadero o falso? Un error es una pista para encontrar qué línea no hace lo que esperabas.",
          opciones: ["Verdadero", "Falso"], respuesta: "Verdadero",
          pistas: ["El error señala una línea.", "Ayuda a saber dónde mirar."],
          explicacion: "Los errores dicen dónde y qué falla: son pistas para arreglarlo.", correcto: "¡Exacto!", incorrecto: "Un error es una pista que te lleva a la línea del problema." },
        { id: "m13-l3-e3", tipo: "predecir", competencia: "luau.probar", pregunta: "¿Qué se muestra?",
          codigo: `local total = 0
for i = 1, 3 do
  total = total + i
end
print(total)`, opciones: ["6", "3", "9"], respuesta: "6",
          pistas: ["Suma 1, luego 2 y luego 3.", "1 + 2 + 3 son 6."],
          explicacion: "El bucle suma 1, 2 y 3: total acaba en 6.", correcto: "¡Bien!", incorrecto: "1 + 2 + 3 = 6." },
      ],
    },
    {
      id: "m13-l4", mundo: "m13", titulo: "Publicar y cuidar tu juego", objetivo: "Revisar el juego antes de compartirlo y cuidar a quien juega.",
      competencia: "luau.publicar",
      guion: "Antes de enseñar tu juego, pruébalo entero y mira que no queden errores. Y cuida a quien juega: reglas claras, sin trampas y sin datos personales. Ya tienes tu primer juego.",
      ejercicios: [
        { id: "m13-l4-e1", tipo: "opcion", competencia: "luau.publicar", pregunta: "¿Qué conviene hacer antes de publicar tu juego?",
          opciones: ["Probarlo entero y revisar que no haya errores.", "Publicarlo sin probar nada.", "Borrar todos los comentarios del código."], respuesta: "Probarlo entero y revisar que no haya errores.",
          pistas: ["Prueba como si fueras otra persona.", "Mira que no salgan errores rojos."],
          explicacion: "Antes de publicar se prueba el juego completo y se corrigen los errores.", correcto: "¡Eso es!", incorrecto: "Primero se prueba entero y se revisan los errores." },
        { id: "m13-l4-e2", tipo: "verdad", competencia: "luau.publicar", pregunta: "¿Verdadero o falso? Antes de publicar conviene probar el juego entero y leer los errores.",
          opciones: ["Verdadero", "Falso"], respuesta: "Verdadero",
          pistas: ["Probar evita sorpresas a quien juega.", "Los errores se leen y se arreglan."],
          explicacion: "Probar y leer errores antes de publicar mejora el juego para todos.", correcto: "¡Exacto!", incorrecto: "Sí: probar y leer errores antes de publicar es lo correcto." },
        { id: "m13-l4-e3", tipo: "opcion", competencia: "luau.publicar", pregunta: "Si tu juego está inspirado en otro, ¿qué es lo correcto?",
          opciones: ["Crear tu propio nombre, personajes y reglas, y dar crédito si usas algo permitido.", "Copiar el nombre y los personajes originales.", "Decir que lo hiciste tú entero sin mencionar de dónde sale."], respuesta: "Crear tu propio nombre, personajes y reglas, y dar crédito si usas algo permitido.",
          pistas: ["Tu juego debe ser tuyo de verdad.", "Copiar nombre o personajes ajenos no está bien."],
          explicacion: "Un autor de verdad crea con nombre propio, respeta lo ajeno y da crédito cuando corresponde.", correcto: "¡Eso es!", incorrecto: "Nombre propio, respeto y crédito: así se cuida un juego." },
      ],
    },
    {
      id: "m13-l5", mundo: "m13", titulo: "Misión: lanza tu primer juego", objetivo: "Ordenar el plan, seguir la lógica y escribir el código de tu primer juego.",
      competencia: "luau.plan",
      guion: "¡MISIÓN FINAL! Llegaste al final del camino: vas a construir, probar y lanzar tu primer juego de Roblox. Elige el objetivo, suma puntos al recoger monedas, enséñalos en pantalla y prueba hasta que todo funcione. ¡Tu juego, tus reglas!",
      ejercicios: [
        { id: "m13-l5-e1", tipo: "lineas", competencia: "luau.plan", pregunta: "Ordena el plan del juego.",
          piezas: ["Probar y arreglar fallos", "Recoger monedas y sumar puntos", "Elegir el objetivo: llegar a la meta", "Enseñar los puntos en pantalla"],
          respuesta: ["Elegir el objetivo: llegar a la meta", "Recoger monedas y sumar puntos", "Enseñar los puntos en pantalla", "Probar y arreglar fallos"],
          pistas: ["Primero el objetivo.", "Probar y arreglar va al final."],
          explicacion: "Objetivo, recoger monedas, mostrar los puntos y probar hasta que funcione.", correcto: "¡Bien pensado! El plan está claro: meta, monedas, marcador y pruebas.", incorrecto: "El objetivo va primero y probar al final." },
        { id: "m13-l5-e2", tipo: "predecir", competencia: "luau.construir", pregunta: "¿Qué número se muestra?",
          codigo: `local puntos = 0
local meta = 3
while puntos < meta do
  puntos = puntos + 1
end
print(puntos)`, opciones: ["3", "0", "1"], respuesta: "3",
          pistas: ["El bucle suma mientras puntos sea menor que 3.", "Para cuando puntos llega a 3."],
          explicacion: "El bucle suma hasta que puntos vale 3: se muestra 3.", correcto: "¡Eso es! Llegaste a la meta.", incorrecto: "Suma hasta llegar a la meta: 3." },
        { id: "m13-l5-e3", tipo: "escribir", competencia: "luau.construir", pregunta: "Escribe la línea que muestra «¡Has ganado!» con print.",
          respuesta: ["print(\"¡Has ganado!\")", "print('¡Has ganado!')"],
          pistas: ["Usa print con paréntesis.", "El texto va entre comillas."],
          explicacion: "print(\"¡Has ganado!\") muestra el mensaje de victoria.", correcto: "¡Perfecto! El mensaje de victoria suena en todo el mapa.", incorrecto: "Debe ser print(\"¡Has ganado!\")." },
        { id: "m13-l5-e4", tipo: "parejas", competencia: "luau.probar", pregunta: "Une cada problema con lo que haces.",
          parejas: [["Sale un error rojo", "Leer la línea y el mensaje"], ["Algo no funciona", "Cambiar una cosa y volver a probar"], ["El juego ya va bien", "Probarlo con otra persona"]],
          pistas: ["El error dice dónde mirar.", "Una cosa cada vez deja saber qué arregló el fallo."],
          explicacion: "Al error se lee, el fallo se arregla de uno en uno y el juego se prueba con otra persona.", correcto: "¡Bien! Así se prueba un juego como un profesional.", incorrecto: "Al error se lee, el fallo se arregla de uno en uno y el juego se prueba con otra persona." },
        { id: "m13-l5-e5", tipo: "escribir", competencia: "luau.construir", pregunta: "JEFE FINAL: escribe la línea que crea tu pieza estrella, una pieza llamada meta.",
          respuesta: ["local meta = Instance.new(\"Part\")"],
          pistas: ["Usa Instance.new con Part.", "La variable se llama meta."],
          explicacion: "local meta = Instance.new(\"Part\") crea la pieza que marca la meta de tu juego.", correcto: "¡JEFE FINAL SUPERADO! Has planificado, construido y probado tu primer juego. ¡Enhorabuena, creador!", incorrecto: "Debe ser local meta = Instance.new(\"Part\")." },
      ],
    },
  ],
  reto: {
    id: "m13-reto", mundo: "m13", titulo: "Reto final", objetivo: "Juntar todo lo aprendido en un juego pequeño y probado.",
    competencia: "luau.construir",
    guion: "Reto final de Luau Academy: tu juego pequeño, probado y con reglas claras. Si lo sacas, ya sabes leer y escribir código de verdad.",
    ejercicios: [
      { id: "m13-reto-e1", tipo: "predecir", competencia: "luau.probar", pregunta: "¿Cuánto vale monedas al final?",
        codigo: `local monedas = 0
for i = 1, 4 do
  monedas = monedas + 2
end
print(monedas)`, opciones: ["8", "4", "2"], respuesta: "8",
        pistas: ["El bucle da cuatro vueltas.", "En cada vuelta suma 2."],
        explicacion: "Cuatro vueltas sumando 2: 2 + 2 + 2 + 2 = 8.", correcto: "¡Eso es!", incorrecto: "4 vueltas × 2 = 8." },
      { id: "m13-reto-e2", tipo: "parejas", competencia: "luau.plan", pregunta: "Une cada parte del juego con su ejemplo.",
        parejas: [["Objetivo", "llegar a la meta"], ["Mecánica", "saltar entre plataformas"], ["Regla", "si caes, vuelves al checkpoint"]],
        pistas: ["El objetivo es lo que se consigue.", "La regla dice qué pasa si fallas."],
        explicacion: "Objetivo es la meta, mecánica lo que haces y regla lo que ocurre al fallar.", correcto: "¡Bien!", incorrecto: "Objetivo es llegar; mecánica es saltar; regla es volver al checkpoint." },
      { id: "m13-reto-e3", tipo: "escribir", competencia: "luau.construir", pregunta: "Escribe la línea que hace que la pieza llamada meta se vea en el mundo.",
        respuesta: ["meta.Parent = workspace"],
        pistas: ["Usa meta.Parent.", "workspace va sin comillas."],
        explicacion: "meta.Parent = workspace.", correcto: "¡Reto final conseguido! El Mundo 13 es tuyo.", incorrecto: "Debe ser meta.Parent = workspace." },
    ],
  },
};
