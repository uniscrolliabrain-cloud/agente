// Mundo 11 de Luau Academy: código organizado. ModuleScript, require, nombres claros y leer errores.
import type { Mundo } from "./juego-academia-tipos.ts";

export const MUNDO_11: Mundo = {
  id: "m11", n: 11, titulo: "Código organizado", lema: "ModuleScript, require y orden", icono: "folder", color: "#f06b8a",
  lecciones: [
    {
      id: "m11-l1", mundo: "m11", titulo: "ModuleScript: guardar código para reutilizar", objetivo: "Entender qué es un ModuleScript y para qué sirve.",
      competencia: "luau.modulo",
      guion: "Cuando el código crece, no quieres todo en un solo script. Un ModuleScript guarda funciones o datos para que otros scripts los usen. Como una caja de herramientas.",
      ejercicios: [
        { id: "m11-l1-e1", tipo: "opcion", competencia: "luau.modulo", pregunta: "¿Qué es un ModuleScript?",
          opciones: ["Un script que guarda código o datos para que otros lo usen.", "Una pieza que se mueve sola.", "Un tipo de bucle."], respuesta: "Un script que guarda código o datos para que otros lo usen.",
          pistas: ["No se ejecuta solo.", "Se usa desde otros scripts con require."],
          explicacion: "Un ModuleScript es una caja de código reutilizable que otros scripts cargan.", correcto: "¡Eso es!", incorrecto: "Un ModuleScript guarda código para reutilizarlo con require." },
        { id: "m11-l1-e2", tipo: "verdad", competencia: "luau.modulo", pregunta: "¿Verdadero o falso? Un ModuleScript no se ejecuta solo; hay que llamarlo con require.",
          opciones: ["Verdadero", "Falso"], respuesta: "Verdadero",
          pistas: ["No es un Script normal.", "Otro script lo carga con require."],
          explicacion: "ModuleScript no arranca por su cuenta: se carga desde otro script con require.", correcto: "¡Exacto!", incorrecto: "Los ModuleScript necesitan que alguien los cargue con require." },
        { id: "m11-l1-e3", tipo: "opcion", competencia: "luau.modulo", pregunta: "¿Para qué sirve un ModuleScript?",
          opciones: ["Para reutilizar el mismo código en varios scripts y tenerlo ordenado.", "Para hacer que el juego vaya más lento.", "Para cambiar el color del cielo."], respuesta: "Para reutilizar el mismo código en varios scripts y tenerlo ordenado.",
          pistas: ["Una sola función, varios scripts.", "Si cambias el módulo, cambia en todos."],
          explicacion: "Los módulos evitan copiar y pegar código y lo mantienen ordenado.", correcto: "¡Eso es!", incorrecto: "Los módulos sirven para reutilizar y ordenar el código." },
      ],
    },
    {
      id: "m11-l2", mundo: "m11", titulo: "require: usar el módulo", objetivo: "Cargar un ModuleScript con require y usar lo que devuelve.",
      competencia: "luau.require",
      guion: "Para usar un ModuleScript se llama a require. Eso ejecuta el módulo y te da lo que devuelve: una tabla con funciones, un número, lo que sea.",
      ejercicios: [
        { id: "m11-l2-e1", tipo: "opcion", competencia: "luau.require", pregunta: "¿Qué hace require(script.Modulo)?",
          opciones: ["Carga el ModuleScript y devuelve lo que guarda.", "Borra el módulo.", "Crea una pieza."], respuesta: "Carga el ModuleScript y devuelve lo que guarda.",
          pistas: ["require pide el módulo.", "El módulo devuelve algo con return."],
          explicacion: "require carga el ModuleScript y entrega el valor que el módulo devuelve.", correcto: "¡Eso es!", incorrecto: "require carga el módulo y devuelve su contenido." },
        { id: "m11-l2-e2", tipo: "predecir", competencia: "luau.require", pregunta: "¿Qué se muestra?",
          codigo: `-- Modulo devuelve: return { sumar = function(a, b) return a + b end }
local M = require(script.Modulo)
print(M.sumar(2, 3))`, opciones: ["5", "23", "Nada"], respuesta: "5",
          pistas: ["M es la tabla que devuelve el módulo.", "M.sumar(2, 3) suma 2 y 3."],
          explicacion: "require devuelve la tabla; M.sumar(2, 3) devuelve 5.", correcto: "¡Bien!", incorrecto: "La función sumar devuelve 2 + 3 = 5." },
        { id: "m11-l2-e3", tipo: "huecos", competencia: "luau.require", pregunta: "Completa para cargar el módulo Herramientas.",
          codigo: "local herramientas = ____(script.Herramientas)", opciones: ["require", "print", "task.wait"], respuesta: "require",
          pistas: ["Es la palabra que carga módulos.", "Empieza por r."],
          explicacion: "local herramientas = require(script.Herramientas).", correcto: "¡Eso es!", incorrecto: "Para cargar un módulo se usa require." },
      ],
    },
    {
      id: "m11-l3", mundo: "m11", titulo: "Nombres y orden", objetivo: "Elegir nombres claros y dividir el código en funciones pequeñas.",
      competencia: "luau.orden",
      guion: "El código lo vas a leer tú dentro de una semana. Un nombre claro y una función pequeña valen oro. Si tienes que adivinar qué hace una variable, mal asunto.",
      ejercicios: [
        { id: "m11-l3-e1", tipo: "opcion", competencia: "luau.orden", pregunta: "¿Qué nombre es más claro para guardar las vidas de un jugador?",
          opciones: ["vidas", "x", "cosa"], respuesta: "vidas",
          pistas: ["Que se entienda solo al leerlo.", "x no dice nada."],
          explicacion: "vidas dice exactamente qué guarda la variable.", correcto: "¡Eso es!", incorrecto: "vidas se entiende de un vistazo." },
        { id: "m11-l3-e2", tipo: "verdad", competencia: "luau.orden", pregunta: "¿Verdadero o falso? Dividir el código en funciones pequeñas con nombres claros lo hace más fácil de entender.",
          opciones: ["Verdadero", "Falso"], respuesta: "Verdadero",
          pistas: ["Cada función hace una cosa.", "Se lee mejor por partes."],
          explicacion: "Las funciones pequeñas y bien nombradas hacen el código más fácil de leer y cambiar.", correcto: "¡Exacto!", incorrecto: "Dividir en funciones pequeñas ordena y aclara el código." },
        { id: "m11-l3-e3", tipo: "ordenar", competencia: "luau.orden", pregunta: "Ordena los pasos para usar una función: primero se define y luego se llama.",
          piezas: ["Llamar a la función", "Definir la función", "Ver el resultado"], respuesta: ["Definir la función", "Llamar a la función", "Ver el resultado"],
          pistas: ["No puedes llamar a algo que no existe todavía.", "El resultado llega al final."],
          explicacion: "Primero se define la función, después se llama y al final se ve el resultado.", correcto: "¡Eso es!", incorrecto: "Define, llama y luego mira el resultado." },
      ],
    },
    {
      id: "m11-l4", mundo: "m11", titulo: "Leer errores sin miedo", objetivo: "Entender que un error dice dónde está el fallo y usar print para investigar.",
      competencia: "luau.errores",
      guion: "Un error rojo no es un castigo: es una pista. Dice la línea y el problema. Si no lo ves claro, pon un print de detective para mirar qué vale una variable en ese momento.",
      ejercicios: [
        { id: "m11-l4-e1", tipo: "opcion", competencia: "luau.errores", pregunta: "¿Qué haces primero cuando aparece un error rojo?",
          opciones: ["Leer la línea y el mensaje para entender qué falla.", "Borrar todo el juego.", "Ignorarlo y seguir."], respuesta: "Leer la línea y el mensaje para entender qué falla.",
          pistas: ["El error dice dónde se rompió.", "Leer con calma ahorra tiempo."],
          explicacion: "El mensaje de error indica la línea y el problema. Leerlo es el primer paso para arreglarlo.", correcto: "¡Eso es!", incorrecto: "Primero se lee el mensaje: ahí está la pista." },
        { id: "m11-l4-e2", tipo: "verdad", competencia: "luau.errores", pregunta: "¿Verdadero o falso? Un error rojo dice dónde se ha roto el código y ayuda a arreglarlo.",
          opciones: ["Verdadero", "Falso"], respuesta: "Verdadero",
          pistas: ["Es una pista, no un castigo.", "Suele decir la línea."],
          explicacion: "Los errores señalan el lugar y el tipo de problema: son pistas para arreglarlo.", correcto: "¡Exacto!", incorrecto: "Un error es una pista que te dice dónde mirar." },
        { id: "m11-l4-e3", tipo: "opcion", competencia: "luau.errores", pregunta: "¿Qué es un print de detective?",
          opciones: ["Un print para ver qué valor tiene una variable en un momento concreto.", "Un comando que borra el juego.", "Un tipo de parte."], respuesta: "Un print para ver qué valor tiene una variable en un momento concreto.",
          pistas: ["Se pone en medio del código.", "Muestra lo que está pasando por dentro."],
          explicacion: "Un print de detective muestra valores para descubrir dónde está el fallo.", correcto: "¡Eso es!", incorrecto: "Un print de detective sirve para mirar valores por dentro." },
      ],
    },
    {
      id: "m11-l5", mundo: "m11", titulo: "Misión: dos módulos, una aventura", objetivo: "Leer, ordenar y escribir módulos con require, y mirar los errores como pistas.",
      competencia: "luau.modulo",
      guion: "¡Misión! Tu juego ya tiene muchas piezas y repetir código es un lío. Toca ordenar: guarda las funciones en módulos, cárgalos con require y aprende a leer los errores rojos sin asustarte. ¡A construir tu caja de herramientas!",
      ejercicios: [
        { id: "m11-l5-e1", tipo: "predecir", competencia: "luau.require", pregunta: "Si doblar(n) devuelve n * 2, ¿qué se muestra?",
          codigo: `local modulo = require(script.Modulo)
print(modulo.doblar(5))`, opciones: ["10", "5", "2"], respuesta: "10",
          pistas: ["doblar devuelve n * 2.", "5 * 2 son 10."],
          explicacion: "modulo.doblar(5) devuelve 10 y print lo muestra.", correcto: "¡Eso es! El módulo devuelve 10.", incorrecto: "5 por 2 es 10." },
        { id: "m11-l5-e2", tipo: "lineas", competencia: "luau.modulo", pregunta: "Ordena las líneas de un ModuleScript que devuelve una tabla.",
          piezas: ["return modulo", "end", "local modulo = {}", "function modulo.hola()", "  return \"Hola\""],
          respuesta: ["local modulo = {}", "function modulo.hola()", "  return \"Hola\"", "end", "return modulo"],
          pistas: ["Primero se crea la tabla.", "return modulo va al final, fuera de la función."],
          explicacion: "Crear la tabla, añadir la función, cerrarla con end y devolver la tabla.", correcto: "¡Bien pensado! El módulo está listo para usarse.", incorrecto: "Primero la tabla; return modulo al final." },
        { id: "m11-l5-e3", tipo: "escribir", competencia: "luau.require", pregunta: "Escribe la línea que carga el módulo script.Modulo con require.",
          respuesta: ["local modulo = require(script.Modulo)", "require(script.Modulo)"],
          pistas: ["Empieza por local modulo =.", "Usa require con script.Modulo."],
          explicacion: "local modulo = require(script.Modulo) carga el módulo.", correcto: "¡Perfecto! Un módulo cargado y cero copias.", incorrecto: "Debe ser local modulo = require(script.Modulo)." },
        { id: "m11-l5-e4", tipo: "huecos", competencia: "luau.errores", pregunta: "Tu juego no suma bien los puntos y no sabes por qué. Completa el hueco para ver cuánto vale puntos en ese momento.",
          codigo: `local puntos = 0
puntos = puntos + 2
____(puntos)`, opciones: ["print", "require", "return"], respuesta: "print",
          pistas: ["Quieres mirar el valor que hay por dentro.", "Es la orden que muestra datos en la salida."],
          explicacion: "print(puntos) muestra cuánto vale puntos en ese momento: es el print de detective.", correcto: "¡Eso es! Con print de detective ves qué pasa por dentro.", incorrecto: "Para mirar el valor por dentro se usa print." },
        { id: "m11-l5-e5", tipo: "predecir", competencia: "luau.errores", pregunta: "JEFE FINAL: mira el código del módulo, sigue la pista y di qué se muestra.",
          codigo: `-- El módulo devuelve una tabla con doblar(n) = n * 2
local modulo = require(script.Modulo)
local total = modulo.doblar(4) + 1
print(total)`, opciones: ["9", "8", "5"], respuesta: "9",
          pistas: ["doblar(4) devuelve 4 * 2 = 8.", "Después se suma 1 antes de mostrar."],
          explicacion: "doblar(4) devuelve 8. 8 + 1 = 9, así que se muestra 9.", correcto: "¡JEFE SUPERADO! Lees módulos y errores como un profesional.", incorrecto: "doblar(4) es 8 y se suma 1: 9." },
      ],
    },
  ],
  reto: {
    id: "m11-reto", mundo: "m11", titulo: "Reto del Mundo 11", objetivo: "Reutilizar código y leer errores con calma.",
    competencia: "luau.require",
    guion: "Reto del Mundo 11: módulos, nombres y errores. Si lo sacas, el Mundo 11 es tuyo.",
    ejercicios: [
      { id: "m11-reto-e1", tipo: "opcion", competencia: "luau.modulo", pregunta: "¿Qué carga un ModuleScript para poder usarlo?",
        opciones: ["require", "print", "Instance.new"], respuesta: "require",
        pistas: ["Es la función que pide el módulo.", "Empieza por r."],
        explicacion: "require carga el ModuleScript y devuelve su contenido.", correcto: "¡Eso es!", incorrecto: "require es lo que carga el módulo." },
      { id: "m11-reto-e2", tipo: "predecir", competencia: "luau.require", pregunta: "¿Qué se muestra?",
        codigo: `-- Modulo devuelve: return { saludar = function(nombre) return "Hola " .. nombre end }
local M = require(script.Modulo)
print(M.saludar("equipo"))`, opciones: ["Hola equipo", "equipo", "Nada"], respuesta: "Hola equipo",
        pistas: ["La función junta Hola con el nombre.", "Se pasa equipo como nombre."],
        explicacion: "M.saludar(\"equipo\") devuelve Hola equipo.", correcto: "¡Bien!", incorrecto: "La función devuelve Hola seguido del nombre: Hola equipo." },
      { id: "m11-reto-e3", tipo: "verdad", competencia: "luau.errores", pregunta: "¿Verdadero o falso? Si algo falla, conviene cambiar una sola cosa y volver a probar.",
        opciones: ["Verdadero", "Falso"], respuesta: "Verdadero",
        pistas: ["Así sabes qué cambio lo arregló.", "Cambiar diez cosas a la vez confunde."],
        explicacion: "Cambiar una cosa cada vez permite saber qué causó el fallo o lo arregló.", correcto: "¡Reto conseguido! El Mundo 11 es tuyo.", incorrecto: "Una cosa cada vez y probar: así encuentras la causa." },
    ],
  },
};
