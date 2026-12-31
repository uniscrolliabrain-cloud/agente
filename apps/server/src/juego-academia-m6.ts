// Mundo 6 de Luau Academy: funciones. Recetas con nombre, parámetros, return y llamadas.
import type { Mundo } from "./juego-academia-tipos.ts";

export const MUNDO_6: Mundo = {
  id: "m6", n: 6, titulo: "Funciones", lema: "Recetas que se llaman cuando quieres", icono: "function", color: "#54d6a0",
  lecciones: [
    {
      id: "m6-l1", mundo: "m6", titulo: "Una receta con nombre", objetivo: "Definir una función y llamarla cuando haga falta.",
      competencia: "luau.funcion",
      guion: "Una función es una receta con nombre. La escribes una vez y la llamas cada vez que quieras. Como una máquina de hacer dragones: aprietas el botón y sale otro.",
      ejercicios: [
        { id: "m6-l1-e1", tipo: "opcion", competencia: "luau.funcion", pregunta: "¿Qué es una función?",
          opciones: ["Un bloque de código con nombre que puedes llamar cuando quieras.", "Un tipo de número.", "Un error del ordenador."], respuesta: "Un bloque de código con nombre que puedes llamar cuando quieras.",
          pistas: ["Piensa en una receta con nombre.", "Se escribe una vez y se usa muchas."],
          explicacion: "Una función guarda instrucciones bajo un nombre para reutilizarlas.", correcto: "¡Eso es!", incorrecto: "Una función es una receta con nombre que se llama cuando hace falta." },
        { id: "m6-l1-e2", tipo: "lineas", competencia: "luau.funcion", pregunta: "Ordena las líneas para crear una función que saluda.",
          piezas: ["local function saludar()", "  print(\"Hola\")", "end"], respuesta: ["local function saludar()", "  print(\"Hola\")", "end"],
          pistas: ["Empieza con local function y el nombre.", "end cierra la función."],
          explicacion: "local function saludar() crea la función; end la cierra.", correcto: "¡Eso es!", incorrecto: "Primero se abre la función, luego lo de dentro y al final end." },
        { id: "m6-l1-e3", tipo: "verdad", competencia: "luau.funcion", pregunta: "¿Verdadero o falso? Una función solo se ejecuta cuando la llamas.",
          opciones: ["Verdadero", "Falso"], respuesta: "Verdadero",
          pistas: ["Escribir la receta no cocina.", "Para ejecutarla hay que llamarla por su nombre."],
          explicacion: "Definir una función no la ejecuta: hay que llamarla.", correcto: "¡Exacto!", incorrecto: "La función espera a que la llames." },
      ],
    },
    {
      id: "m6-l2", mundo: "m6", titulo: "Parámetros: datos que entran", objetivo: "Pasar datos a una función con parámetros.",
      competencia: "luau.parametros",
      guion: "¿Y si la receta necesita un ingrediente? Los parámetros son los datos que entran en la función. Le dices su nombre y dentro lo usas como una variable.",
      ejercicios: [
        { id: "m6-l2-e1", tipo: "opcion", competencia: "luau.parametros", pregunta: "En local function saludar(nombre), ¿qué es nombre?",
          opciones: ["Un parámetro: un dato que entra en la función.", "El nombre de la función.", "Un tipo de bucle."], respuesta: "Un parámetro: un dato que entra en la función.",
          pistas: ["Va entre paréntesis.", "Cambia según lo que pases al llamar."],
          explicacion: "nombre es un parámetro. Al llamar a saludar(\"Leo\"), dentro vale Leo.", correcto: "¡Eso es!", incorrecto: "nombre va entre paréntesis: es un parámetro." },
        { id: "m6-l2-e2", tipo: "predecir", competencia: "luau.parametros", pregunta: "¿Qué se muestra?",
          codigo: `local function doble(n)
  print(n * 2)
end
doble(4)`, opciones: ["8", "4", "2"], respuesta: "8",
          pistas: ["n recibe el valor 4.", "Multiplica 4 por 2."],
          explicacion: "Al llamar doble(4), n vale 4 y n * 2 es 8.", correcto: "¡Bien!", incorrecto: "4 por 2 son 8." },
        { id: "m6-l2-e3", tipo: "huecos", competencia: "luau.parametros", pregunta: "Completa el parámetro para que la función use nombre.",
          codigo: "local function saludar(____)\n  print(\"Hola \" .. nombre)\nend", opciones: ["nombre", "saludar", "print"], respuesta: "nombre",
          pistas: ["Dentro se usa nombre.", "El parámetro es lo que va entre paréntesis."],
          explicacion: "local function saludar(nombre).", correcto: "¡Eso es!", incorrecto: "El parámetro debe llamarse nombre." },
      ],
    },
    {
      id: "m6-l3", mundo: "m6", titulo: "return: devolver el resultado", objetivo: "Usar return para que una función devuelva un valor.",
      competencia: "luau.return",
      guion: "A veces quieres que la función te devuelva algo, como una calculadora. Para eso está return: devuelve el resultado y termina la función en ese punto.",
      ejercicios: [
        { id: "m6-l3-e1", tipo: "opcion", competencia: "luau.return", pregunta: "¿Qué hace return dentro de una función?",
          opciones: ["Devuelve un valor y termina la función.", "Repite la función otra vez.", "Crea una variable global."], respuesta: "Devuelve un valor y termina la función.",
          pistas: ["Devuelve el resultado a quien llamó.", "Después de return ya no sigue ejecutando."],
          explicacion: "return entrega un valor a quien llamó y acaba con la ejecución de la función.", correcto: "¡Eso es!", incorrecto: "return devuelve el resultado y termina la función." },
        { id: "m6-l3-e2", tipo: "predecir", competencia: "luau.return", pregunta: "¿Qué se muestra?",
          codigo: `local function suma(a, b)
  return a + b
end
print(suma(3, 4))`, opciones: ["7", "34", "3"], respuesta: "7",
          pistas: ["a vale 3 y b vale 4.", "return devuelve 3 + 4."],
          explicacion: "suma(3, 4) devuelve 7 y print lo muestra.", correcto: "¡Bien!", incorrecto: "3 + 4 = 7." },
        { id: "m6-l3-e3", tipo: "escribir", competencia: "luau.return", pregunta: "Escribe la línea que devuelve n * 2 dentro de una función.",
          respuesta: ["return n * 2"],
          pistas: ["Empieza por return.", "Multiplica n por 2."],
          explicacion: "return n * 2.", correcto: "¡Perfecto!", incorrecto: "Debe ser return n * 2." },
      ],
    },
    {
      id: "m6-l4", mundo: "m6", titulo: "Llamar y reutilizar", objetivo: "Llamar varias veces a una función y entender por qué se reutiliza.",
      competencia: "luau.llamar",
      guion: "Lo bueno de una función es que la escribes una vez y la llamas mil. Cambias lo que le pasas y hace el trabajo con otro dato. Eso es reutilizar.",
      ejercicios: [
        { id: "m6-l4-e1", tipo: "opcion", competencia: "luau.llamar", pregunta: "¿Por qué se usan funciones?",
          opciones: ["Para no repetir el mismo código y tenerlo ordenado.", "Para que el juego pese más.", "Para borrar variables."], respuesta: "Para no repetir el mismo código y tenerlo ordenado.",
          pistas: ["Escribes una vez y usas muchas.", "Si cambias la receta, cambia en todos los sitios."],
          explicacion: "Las funciones evitan repetir código y hacen el programa más fácil de cambiar.", correcto: "¡Eso es!", incorrecto: "Las funciones sirven para reutilizar y ordenar." },
        { id: "m6-l4-e2", tipo: "predecir", competencia: "luau.llamar", pregunta: "¿Cuántas veces se muestra Hola?",
          codigo: `local function saludar(nombre)
  print("Hola " .. nombre)
end
saludar("equipo")
saludar("jugador")`, opciones: ["2", "1", "0"], respuesta: "2",
          pistas: ["La función se llama dos veces.", "Cada llamada hace un print."],
          explicacion: "Hay dos llamadas a saludar, así que se muestra Hola dos veces.", correcto: "¡Bien!", incorrecto: "Dos llamadas, dos saludos." },
        { id: "m6-l4-e3", tipo: "parejas", competencia: "luau.llamar", pregunta: "Une cada palabra con lo que hace.",
          parejas: [["function", "define la receta"], ["llamarla", "ejecuta la receta"], ["return", "devuelve un resultado"]],
          pistas: ["function empieza la definición.", "Llamar es escribir su nombre con paréntesis."],
          explicacion: "function define, llamarla ejecuta y return devuelve.", correcto: "¡Eso es!", incorrecto: "function define la receta; llamarla la ejecuta." },
      ],
    },
    {
      id: "m6-l5", mundo: "m6", titulo: "Misión: la fábrica de pociones", objetivo: "Crear funciones que reciben parámetros y devuelven resultados.",
      competencia: "luau.funcion",
      guion: "¡Misión! En la fábrica de pociones hay una máquina que convierte ingredientes en energía. Está rota: faltan las funciones que hacen el trabajo. Aprende a crearlas, pasarles datos y devolver resultados. ¡A producir!",
      ejercicios: [
        { id: "m6-l5-e1", tipo: "predecir", competencia: "luau.return", pregunta: "¿Cuánta energía muestra la máquina?",
          codigo: `local function sumar(a, b)
  return a + b
end
local total = sumar(2, 3)
print(total)`, opciones: ["5", "2", "3"], respuesta: "5",
          pistas: ["sumar devuelve a + b.", "2 + 3 son 5."],
          explicacion: "sumar(2, 3) devuelve 5, se guarda en total y se muestra.", correcto: "¡Eso es! La máquina calcula 5 de energía.", incorrecto: "2 + 3 es 5." },
        { id: "m6-l5-e2", tipo: "lineas", competencia: "luau.funcion", pregunta: "Ordena las líneas de la función doble y su llamada.",
          piezas: ["print(doble(4))", "  return n * 2", "local function doble(n)", "end"],
          respuesta: ["local function doble(n)", "  return n * 2", "end", "print(doble(4))"],
          pistas: ["Primero se crea la función.", "La llamada a doble va después del end."],
          explicacion: "Crear la función, devolver n * 2, cerrar y después llamarla.", correcto: "¡Bien pensado! La máquina dobla lo que le eches.", incorrecto: "La llamada a doble va después del end." },
        { id: "m6-l5-e3", tipo: "parejas", competencia: "luau.llamar", pregunta: "Une cada palabra con su trabajo en la máquina.",
          parejas: [["function", "Crea la función"], ["return", "Devuelve el resultado"], ["end", "Cierra la función"], ["()", "Llama a la función"]],
          pistas: ["return no muestra: devuelve.", "Los paréntesis van al llamar."],
          explicacion: "function crea, return devuelve, end cierra y los paréntesis llaman.", correcto: "¡Eso es! Los cuatro mandos de la máquina.", incorrecto: "return devuelve el resultado; function crea la función." },
        { id: "m6-l5-e4", tipo: "huecos", competencia: "luau.parametros", pregunta: "Completa el hueco para que la máquina muestre 7.",
          codigo: `local function sumar(a, b)
  return a + b
end
print(sumar(____, 4))`, opciones: ["3", "4", "7"], respuesta: "3",
          pistas: ["La función suma los dos datos que le pasas.", "Si el segundo es 4, ¿qué número más 4 da 7?"],
          explicacion: "sumar(3, 4) devuelve 3 + 4 = 7.", correcto: "¡Eso es! 3 + 4 = 7, energía lista.", incorrecto: "Para que dé 7 con 4, el hueco debe ser 3." },
        { id: "m6-l5-e5", tipo: "escribir", competencia: "luau.return", pregunta: "JEFE FINAL: la máquina necesita una función que devuelva el doble. Escribe la línea que devuelve n multiplicado por 2.",
          respuesta: ["return n * 2", "return n*2"],
          pistas: ["Empieza por return.", "Multiplica n por 2 con el signo *."],
          explicacion: "return n * 2 devuelve el doble de n.", correcto: "¡JEFE SUPERADO! La fábrica de pociones vuelve a funcionar.", incorrecto: "Debe ser return n * 2." },
      ],
    },
  ],
  reto: {
    id: "m6-reto", mundo: "m6", titulo: "Reto del Mundo 6", objetivo: "Crear, llamar y devolver valores con funciones.",
    competencia: "luau.funcion",
    guion: "Reto del Mundo 6: recetas, ingredientes y resultados. Si lo sacas, el Mundo 6 es tuyo.",
    ejercicios: [
      { id: "m6-reto-e1", tipo: "predecir", competencia: "luau.return", pregunta: "¿Qué se muestra?",
        codigo: `local function cuadrado(n)
  return n * n
end
print(cuadrado(5))`, opciones: ["25", "10", "5"], respuesta: "25",
        pistas: ["n recibe 5.", "5 por 5 son 25."],
        explicacion: "cuadrado(5) devuelve 5 * 5, que es 25.", correcto: "¡Eso es!", incorrecto: "5 * 5 = 25." },
      { id: "m6-reto-e2", tipo: "opcion", competencia: "luau.parametros", pregunta: "¿Qué es un parámetro?",
        opciones: ["Un dato que entra en la función cuando la llamas.", "El resultado que devuelve.", "Un tipo de bucle."], respuesta: "Un dato que entra en la función cuando la llamas.",
        pistas: ["Va entre los paréntesis de la función.", "Con él trabaja la función por dentro."],
        explicacion: "El parámetro recibe el dato que pasas al llamar a la función.", correcto: "¡Bien!", incorrecto: "El parámetro es lo que entra en la función." },
      { id: "m6-reto-e3", tipo: "escribir", competencia: "luau.funcion", pregunta: "Escribe la línea que crea una función local llamada saludar sin parámetros.",
        respuesta: ["local function saludar()"],
        pistas: ["Empieza por local function.", "Los paréntesis van vacíos."],
        explicacion: "local function saludar().", correcto: "¡Reto conseguido! El Mundo 6 es tuyo.", incorrecto: "Debe ser local function saludar()." },
    ],
  },
};
