// Mundo 9 de Luau Academy: construir mecánicas. Plataformas, monedas, checkpoints y combinaciones.
import type { Mundo } from "./juego-academia-tipos.ts";

export const MUNDO_9: Mundo = {
  id: "m9", n: 9, titulo: "Construir mecánicas", lema: "Plataformas, monedas y checkpoints", icono: "wrench", color: "#9a6bff",
  lecciones: [
    {
      id: "m9-l1", mundo: "m9", titulo: "Plataformas que desaparecen", objetivo: "Hacer que una plataforma desaparezca y vuelva usando propiedades y espera.",
      competencia: "luau.plataforma",
      guion: "Ya sabes crear piezas y escuchar eventos. Ahora construimos una mecánica: una plataforma que avisa, desaparece y vuelve. Con lo que sabes ya puedes hacerlo.",
      ejercicios: [
        { id: "m9-l1-e1", tipo: "opcion", competencia: "luau.plataforma", pregunta: "¿Cómo haces que una plataforma deje de sujetar al jugador un momento?",
          opciones: ["Poniendo CanCollide en false y después en true.", "Cambiando su nombre.", "Borrando la variable."], respuesta: "Poniendo CanCollide en false y después en true.",
          pistas: ["CanCollide decide si se puede chocar con ella.", "false la atraviesa; true vuelve a sostener."],
          explicacion: "Con CanCollide = false se atraviesa; al volver a true se puede pisar otra vez.", correcto: "¡Eso es!", incorrecto: "CanCollide = false la hace atravesable; luego se pone en true." },
        { id: "m9-l1-e2", tipo: "predecir", competencia: "luau.plataforma", pregunta: "¿Qué pasa a los 2 segundos?",
          codigo: `plataforma.Transparency = 1
task.wait(2)
plataforma.Transparency = 0`, opciones: ["Vuelve a verse la plataforma", "Se destruye para siempre", "Se mueve sola"], respuesta: "Vuelve a verse la plataforma",
          pistas: ["Transparency 1 es invisible.", "Transparency 0 se ve normal."],
          explicacion: "Primero se vuelve invisible y, tras esperar 2 segundos, Transparency vuelve a 0 y se ve de nuevo.", correcto: "¡Bien!", incorrecto: "Al volver a 0, la plataforma se ve otra vez." },
        { id: "m9-l1-e3", tipo: "lineas", competencia: "luau.plataforma", pregunta: "Ordena las líneas para que la plataforma desaparezca y vuelva.",
          piezas: ["plataforma.CanCollide = false", "task.wait(2)", "plataforma.CanCollide = true"], respuesta: ["plataforma.CanCollide = false", "task.wait(2)", "plataforma.CanCollide = true"],
          pistas: ["Primero desaparece.", "Espera un poco.", "Después vuelve."],
          explicacion: "Primero se quita el choque, se espera y después se devuelve.", correcto: "¡Eso es!", incorrecto: "Primero se atraviesa, luego se espera y al final vuelve a sostener." },
      ],
    },
    {
      id: "m9-l2", mundo: "m9", titulo: "Recoger monedas", objetivo: "Sumar puntos cuando el jugador toca una moneda y quitarla del mundo.",
      competencia: "luau.moneda",
      guion: "Una moneda tiene que hacer dos cosas al tocarla: sumar un punto y desaparecer. Es el evento Touched más una variable que suma. ¡Mecánica completa!",
      ejercicios: [
        { id: "m9-l2-e1", tipo: "opcion", competencia: "luau.moneda", pregunta: "Cuando el jugador toca una moneda, ¿qué dos cosas deben pasar?",
          opciones: ["Sumar puntos y quitar la moneda del mundo.", "Cambiar el color del cielo y esperar.", "Crear otra moneda igual."], respuesta: "Sumar puntos y quitar la moneda del mundo.",
          pistas: ["Una moneda solo se coge una vez.", "Los puntos se guardan en una variable."],
          explicacion: "Se suma 1 a puntos y se destruye o esconde la moneda para que no se repita.", correcto: "¡Eso es!", incorrecto: "Recoger una moneda suma puntos y la quita del mundo." },
        { id: "m9-l2-e2", tipo: "predecir", competencia: "luau.moneda", pregunta: "¿Cuánto vale puntos al final?",
          codigo: `local puntos = 0
puntos = puntos + 1
puntos = puntos + 2
print(puntos)`, opciones: ["3", "2", "1"], respuesta: "3",
          pistas: ["Empieza en 0.", "Primero suma 1 y después 2."],
          explicacion: "0 + 1 = 1 y 1 + 2 = 3.", correcto: "¡Bien!", incorrecto: "0 + 1 + 2 = 3." },
        { id: "m9-l2-e3", tipo: "escribir", competencia: "luau.moneda", pregunta: "Escribe una línea que sume 1 a puntos y guarde el resultado en puntos.",
          respuesta: ["puntos = puntos + 1"],
          pistas: ["Usa puntos a los dos lados del igual.", "El signo + suma."],
          explicacion: "puntos = puntos + 1.", correcto: "¡Perfecto!", incorrecto: "Debe ser puntos = puntos + 1." },
      ],
    },
    {
      id: "m9-l3", mundo: "m9", titulo: "Checkpoints: volver al último sitio", objetivo: "Entender qué guarda un checkpoint y cómo se usa en un recorrido.",
      competencia: "luau.checkpoint",
      guion: "En un obby largo no quieres empezar de cero cada vez. Un checkpoint guarda el último sitio seguro. Si caes, vuelves ahí en vez de al principio.",
      ejercicios: [
        { id: "m9-l3-e1", tipo: "opcion", competencia: "luau.checkpoint", pregunta: "¿Qué hace un checkpoint en un recorrido?",
          opciones: ["Guarda el último punto seguro para volver a él si caes.", "Aumenta la velocidad del jugador.", "Borra el recorrido."], respuesta: "Guarda el último punto seguro para volver a él si caes.",
          pistas: ["Checkpoint es «punto de control».", "Sirve para no repetir todo desde el principio."],
          explicacion: "Un checkpoint guarda el lugar al que vuelves después de caer.", correcto: "¡Eso es!", incorrecto: "El checkpoint guarda el último punto seguro." },
        { id: "m9-l3-e2", tipo: "verdad", competencia: "luau.checkpoint", pregunta: "¿Verdadero o falso? Al tocar un checkpoint se actualiza el último punto seguro.",
          opciones: ["Verdadero", "Falso"], respuesta: "Verdadero",
          pistas: ["Se activa con Touched.", "Al pasar por él, ese pasa a ser tu sitio seguro."],
          explicacion: "Al tocar un checkpoint, el juego recuerda ese lugar para el respawn.", correcto: "¡Exacto!", incorrecto: "Tocar el checkpoint actualiza el punto al que vuelves." },
        { id: "m9-l3-e3", tipo: "parejas", competencia: "luau.checkpoint", pregunta: "Une cada palabra con lo que significa.",
          parejas: [["checkpoint", "último punto seguro"], ["respawn", "volver al último punto"], ["plataforma", "suelo que se puede pisar"]],
          pistas: ["Checkpoint es donde vuelves.", "Respawn es aparecer de nuevo."],
          explicacion: "checkpoint guarda el sitio; respawn te devuelve a él; la plataforma es donde pisas.", correcto: "¡Eso es!", incorrecto: "checkpoint es el punto seguro y respawn es volver a él." },
      ],
    },
    {
      id: "m9-l4", mundo: "m9", titulo: "Combinar una mecánica", objetivo: "Juntar evento, condición, bucle y espera para construir una mecánica completa.",
      competencia: "luau.mecanica",
      guion: "Las mecánicas buenas juntan piezas: un evento que avisa, una condición que decide, un bucle que cuenta y una espera que da tiempo. Prueba una pieza cada vez y luego las unes.",
      ejercicios: [
        { id: "m9-l4-e1", tipo: "opcion", competencia: "luau.mecanica", pregunta: "¿Cuál es la mejor forma de construir una mecánica nueva?",
          opciones: ["Hacer una pieza pequeña, probarla y después añadir la siguiente.", "Escribir todo de golpe sin probar nada.", "Copiar cien líneas sin leerlas."], respuesta: "Hacer una pieza pequeña, probarla y después añadir la siguiente.",
          pistas: ["Si algo falla, es más fácil encontrar el fallo.", "Paso a paso se entiende todo."],
          explicacion: "Probar cada pieza por separado hace mucho más fácil encontrar un fallo.", correcto: "¡Eso es!", incorrecto: "Una pieza cada vez y probar: así sabes qué falla." },
        { id: "m9-l4-e2", tipo: "predecir", competencia: "luau.mecanica", pregunta: "¿Qué se muestra?",
          codigo: `local monedas = 0
for i = 1, 3 do
  monedas = monedas + 1
end
if monedas == 3 then
  print("Meta")
end`, opciones: ["Meta", "3", "Nada"], respuesta: "Meta",
          pistas: ["El bucle suma tres veces 1.", "monedas acaba en 3 y la condición se cumple."],
          explicacion: "monedas llega a 3 y el if imprime Meta.", correcto: "¡Bien!", incorrecto: "Tras tres sumas monedas es 3 y se cumple el if." },
        { id: "m9-l4-e3", tipo: "escribir", competencia: "luau.mecanica", pregunta: "Escribe una condición que compruebe si monedas es igual a 3.",
          respuesta: ["if monedas == 3 then"],
          pistas: ["Empieza por if y usa ==.", "Termina con then."],
          explicacion: "if monedas == 3 then.", correcto: "¡Perfecto!", incorrecto: "Debe ser if monedas == 3 then." },
      ],
    },
    {
      id: "m9-l5", mundo: "m9", titulo: "Misión: la moneda que da un punto", objetivo: "Juntar evento, función, puntos y Destroy en una mecánica completa.",
      competencia: "luau.mecanica",
      guion: "¡Misión! En tu obby hay monedas brillantes, plataformas que desaparecen y checkpoints. Cada moneda que tocas vale un punto. Construye la mecánica completa: aviso, suma y moneda fuera. ¡A recolectar!",
      ejercicios: [
        { id: "m9-l5-e1", tipo: "predecir", competencia: "luau.mecanica", pregunta: "¿Qué números se muestran?",
          codigo: `local puntos = 0
local function recoger(hit)
  puntos = puntos + 1
  print(puntos)
end
recoger()
recoger()
recoger()`, opciones: ["1, 2 y 3", "3", "0"], respuesta: "1, 2 y 3",
          pistas: ["Cada llamada suma 1 y muestra puntos.", "Hay tres llamadas."],
          explicacion: "Cada llamada suma 1 y muestra el total: 1, 2 y 3.", correcto: "¡Eso es! Tres monedas, tres puntos.", incorrecto: "Se muestra puntos después de cada suma: 1, 2 y 3." },
        { id: "m9-l5-e2", tipo: "lineas", competencia: "luau.mecanica", pregunta: "Ordena las líneas para recoger monedas y sumar puntos.",
          piezas: ["moneda.Touched:Connect(recoger)", "end", "  moneda:Destroy()", "local function recoger(hit)", "  puntos = puntos + 1", "local moneda = Instance.new(\"Part\")"],
          respuesta: ["local moneda = Instance.new(\"Part\")", "local function recoger(hit)", "  puntos = puntos + 1", "  moneda:Destroy()", "end", "moneda.Touched:Connect(recoger)"],
          pistas: ["Primero se crea la moneda.", "Connect va al final, fuera de la función."],
          explicacion: "Crear la moneda, definir la función que suma y destruye, y conectarla al evento.", correcto: "¡Bien pensado! La moneda suma y desaparece.", incorrecto: "La moneda primero y Connect al final." },
        { id: "m9-l5-e3", tipo: "escribir", competencia: "luau.moneda", pregunta: "Escribe una línea que sume 1 a la variable puntos.",
          respuesta: ["puntos = puntos + 1"],
          pistas: ["Usa puntos a los dos lados del igual.", "Suma 1 con + 1."],
          explicacion: "puntos = puntos + 1 suma un punto.", correcto: "¡Perfecto! Un punto más en el marcador.", incorrecto: "Debe ser puntos = puntos + 1." },
        { id: "m9-l5-e4", tipo: "huecos", competencia: "luau.plataforma", pregunta: "La plataforma tiene que desaparecer un momento. Completa el hueco para poder atravesarla.",
          codigo: `plataforma.____ = false
task.wait(2)
plataforma.CanCollide = true`, opciones: ["CanCollide", "Transparency", "Parent"], respuesta: "CanCollide",
          pistas: ["Es la propiedad que decide si chocas con la plataforma.", "Con false se puede atravesar; con true se vuelve a pisar."],
          explicacion: "CanCollide = false quita el choque y la plataforma se puede atravesar. Después de esperar, vuelve a true.", correcto: "¡Eso es! Con CanCollide en false te cuelas por el hueco.", incorrecto: "CanCollide = false quita el choque; Transparency solo la hace invisible." },
        { id: "m9-l5-e5", tipo: "predecir", competencia: "luau.mecanica", pregunta: "JEFE FINAL: ¿Cuántas veces se muestra «¡Meta!»?",
          codigo: `local puntos = 0
local meta = 3
local function recoger(hit)
  puntos = puntos + 1
  if puntos >= meta then
    print("¡Meta!")
  end
end
recoger()
recoger()
recoger()`, opciones: ["1", "3", "2"], respuesta: "1",
          pistas: ["recoger() se llama tres veces.", "El if solo imprime cuando puntos llega a 3 o más: eso pasa en la última llamada."],
          explicacion: "En las dos primeras llamadas puntos es 1 y 2, y el if no imprime. En la tercera puntos es 3 y se muestra «¡Meta!» una sola vez.", correcto: "¡JEFE SUPERADO! Tu mecánica de monedas funciona: la meta salta al tercer punto.", incorrecto: "Solo la tercera llamada llega a 3: «¡Meta!» se muestra una vez." },
      ],
    },
  ],
  reto: {
    id: "m9-reto", mundo: "m9", titulo: "Reto del Mundo 9", objetivo: "Construir una mecánica con piezas que ya conoces.",
    competencia: "luau.mecanica",
    guion: "Reto del Mundo 9: plataformas, monedas y checkpoints. Si lo sacas, el Mundo 9 es tuyo.",
    ejercicios: [
      { id: "m9-reto-e1", tipo: "predecir", competencia: "luau.moneda", pregunta: "¿Cuánto vale monedas al final?",
        codigo: `local monedas = 5
monedas = monedas + 3
monedas = monedas - 2
print(monedas)`, opciones: ["6", "8", "10"], respuesta: "6",
        pistas: ["Empieza en 5.", "Suma 3 y después resta 2."],
        explicacion: "5 + 3 = 8 y 8 - 2 = 6.", correcto: "¡Eso es!", incorrecto: "5 + 3 = 8; 8 - 2 = 6." },
      { id: "m9-reto-e2", tipo: "opcion", competencia: "luau.plataforma", pregunta: "¿Qué propiedad quita el choque para atravesar una plataforma?",
        opciones: ["CanCollide = false", "Transparency = 0", "Anchored = false"], respuesta: "CanCollide = false",
        pistas: ["CanCollide decide si chocas con ella.", "Transparency solo cambia si se ve."],
        explicacion: "Con CanCollide = false se puede atravesar.", correcto: "¡Bien!", incorrecto: "CanCollide = false la hace atravesable." },
      { id: "m9-reto-e3", tipo: "escribir", competencia: "luau.mecanica", pregunta: "Escribe una línea que espere un segundo.",
        respuesta: ["task.wait(1)"],
        pistas: ["Usa task.wait.", "Pon el número 1 entre paréntesis."],
        explicacion: "task.wait(1).", correcto: "¡Reto conseguido! El Mundo 9 es tuyo.", incorrecto: "Debe ser task.wait(1)." },
    ],
  },
};
