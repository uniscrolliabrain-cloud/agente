// Mundo 7 de Luau Academy: tablas. Listas, índices, diccionarios, ipairs y pairs.
import type { Mundo } from "./juego-academia-tipos.ts";

export const MUNDO_7: Mundo = {
  id: "m7", n: 7, titulo: "Tablas", lema: "Listas e inventarios", icono: "table", color: "#39c6e8",
  lecciones: [
    {
      id: "m7-l1", mundo: "m7", titulo: "Listas: varias cosas en orden", objetivo: "Crear una tabla lista y guardar varios valores en ella.",
      competencia: "luau.tabla",
      guion: "¿Guardar una mochila entera en una sola variable? Se hace con tablas. Una tabla es como una lista o una mochila donde metes varias cosas en orden.",
      ejercicios: [
        { id: "m7-l1-e1", tipo: "opcion", competencia: "luau.tabla", pregunta: "¿Qué es una tabla lista en Luau?",
          opciones: ["Una colección de valores en orden, como una mochila.", "Un solo número.", "Un tipo de bucle."], respuesta: "Una colección de valores en orden, como una mochila.",
          pistas: ["Dentro puede haber varios valores.", "Se escribe con llaves { }."],
          explicacion: "Una lista guarda varios valores en orden dentro de una sola variable.", correcto: "¡Eso es!", incorrecto: "Una lista es una tabla con varios valores en orden." },
        { id: "m7-l1-e2", tipo: "predecir", competencia: "luau.tabla", pregunta: "¿Qué se muestra?",
          codigo: `local colores = {"rojo", "azul", "verde"}
print(colores[1])`, opciones: ["rojo", "azul", "verde"], respuesta: "rojo",
          pistas: ["En Luau la primera posición es la 1.", "colores[1] es el primer elemento."],
          explicacion: "En Luau las listas empiezan por 1. colores[1] es rojo.", correcto: "¡Bien!", incorrecto: "En Luau el primer índice es 1: rojo." },
        { id: "m7-l1-e3", tipo: "escribir", competencia: "luau.tabla", pregunta: "Escribe una variable local llamada monedas con una tabla vacía.",
          respuesta: ["local monedas = {}"],
          pistas: ["Empieza por local monedas =.", "Una tabla vacía son dos llaves {}."],
          explicacion: "local monedas = {}.", correcto: "¡Perfecto!", incorrecto: "Debe ser local monedas = {}." },
      ],
    },
    {
      id: "m7-l2", mundo: "m7", titulo: "Índices y recorrer con ipairs", objetivo: "Leer elementos por su índice y recorrer listas con ipairs.",
      competencia: "luau.indice",
      guion: "Cada cosa de la lista tiene un número de sitio, su índice. En Luau empieza en 1. Y con ipairs puedes recorrer la lista entera sin escribir cada número a mano.",
      ejercicios: [
        { id: "m7-l2-e1", tipo: "opcion", competencia: "luau.indice", pregunta: "¿Cuál es el primer índice de una lista en Luau?",
          opciones: ["1", "0", "-1"], respuesta: "1",
          pistas: ["Luau no empieza a contar en 0.", "El primer elemento es [1]."],
          explicacion: "En Luau las tablas lista empiezan por el índice 1.", correcto: "¡Eso es!", incorrecto: "En Luau el primer índice es 1." },
        { id: "m7-l2-e2", tipo: "predecir", competencia: "luau.indice", pregunta: "¿Qué pareja se muestra primero?",
          codigo: `local numeros = {10, 20, 30}
for i, valor in ipairs(numeros) do
  print(i, valor)
end`, opciones: ["1 y 10", "0 y 10", "10 y 1"], respuesta: "1 y 10",
          pistas: ["ipairs empieza por el índice 1.", "El primer valor es 10."],
          explicacion: "ipairs recorre en orden desde 1: primero i = 1 y valor = 10.", correcto: "¡Bien!", incorrecto: "ipairs empieza en 1, y el primer valor es 10." },
        { id: "m7-l2-e3", tipo: "huecos", competencia: "luau.indice", pregunta: "Completa para recorrer la lista con sus índices.",
          codigo: "for i, valor in ____(numeros) do\n  print(i, valor)\nend", opciones: ["ipairs", "print", "return"], respuesta: "ipairs",
          pistas: ["Sirve para recorrer listas en orden.", "Empieza por ip."],
          explicacion: "for i, valor in ipairs(numeros) do.", correcto: "¡Eso es!", incorrecto: "Para recorrer listas en orden se usa ipairs." },
      ],
    },
    {
      id: "m7-l3", mundo: "m7", titulo: "Diccionarios: nombre y valor", objetivo: "Crear tablas con claves de texto y acceder a sus valores.",
      competencia: "luau.diccionario",
      guion: "Una tabla también puede guardar cosas por nombre: manzana vale 2, pera vale 3. Eso es un diccionario. Buscas por la clave y te da el valor.",
      ejercicios: [
        { id: "m7-l3-e1", tipo: "opcion", competencia: "luau.diccionario", pregunta: "¿Qué es un diccionario en Luau?",
          opciones: ["Una tabla que guarda valores buscándolos por una clave, como un nombre.", "Una lista que solo tiene números.", "Un bucle que cuenta hasta diez."], respuesta: "Una tabla que guarda valores buscándolos por una clave, como un nombre.",
          pistas: ["Cada valor tiene su nombre o clave.", "Se puede acceder con tabla.clave."],
          explicacion: "Un diccionario relaciona claves con valores.", correcto: "¡Eso es!", incorrecto: "Un diccionario guarda valores con una clave, como un nombre." },
        { id: "m7-l3-e2", tipo: "predecir", competencia: "luau.diccionario", pregunta: "¿Qué se muestra?",
          codigo: `local precio = { manzana = 2, pera = 3 }
print(precio.pera)`, opciones: ["3", "2", "pera"], respuesta: "3",
          pistas: ["Busca la clave pera.", "La clave pera vale 3."],
          explicacion: "precio.pera es 3.", correcto: "¡Bien!", incorrecto: "La clave pera guarda el valor 3." },
        { id: "m7-l3-e3", tipo: "escribir", competencia: "luau.diccionario", pregunta: "Escribe una tabla local llamada puntos con la clave vidas igual a 3.",
          respuesta: ["local puntos = { vidas = 3 }"],
          pistas: ["Empieza por local puntos = {.", "Dentro pon vidas = 3."],
          explicacion: "local puntos = { vidas = 3 }.", correcto: "¡Perfecto!", incorrecto: "Debe ser local puntos = { vidas = 3 }." },
      ],
    },
    {
      id: "m7-l4", mundo: "m7", titulo: "Recorrer un inventario con pairs", objetivo: "Recorrer diccionarios con pairs y usarlos como inventario.",
      competencia: "luau.inventario",
      guion: "Para recorrer un diccionario se usa pairs: te da la clave y el valor de cada cosa. Perfecto para un inventario: cosa y cantidad.",
      ejercicios: [
        { id: "m7-l4-e1", tipo: "opcion", competencia: "luau.inventario", pregunta: "¿Qué recorrido usa pairs?",
          opciones: ["Las claves y valores de una tabla, sean números o nombres.", "Solo las listas que empiezan en 1.", "Solo textos."], respuesta: "Las claves y valores de una tabla, sean números o nombres.",
          pistas: ["pairs no necesita que las claves sean números.", "Funciona con diccionarios."],
          explicacion: "pairs recorre todas las claves y valores, también las de texto.", correcto: "¡Eso es!", incorrecto: "pairs sirve para diccionarios: claves y valores de cualquier tipo." },
        { id: "m7-l4-e2", tipo: "predecir", competencia: "luau.inventario", pregunta: "¿Qué pareja se muestra?",
          codigo: `local inventario = { pan = 2 }
for cosa, cantidad in pairs(inventario) do
  print(cosa, cantidad)
end`, opciones: ["pan y 2", "2 y pan", "Nada"], respuesta: "pan y 2",
          pistas: ["La clave es cosa: pan.", "El valor es cantidad: 2."],
          explicacion: "pairs entrega la clave (pan) y su valor (2).", correcto: "¡Bien!", incorrecto: "pairs da primero la clave (pan) y luego el valor (2)." },
        { id: "m7-l4-e3", tipo: "verdad", competencia: "luau.inventario", pregunta: "¿Verdadero o falso? Con pairs puedes recorrer claves que son texto.",
          opciones: ["Verdadero", "Falso"], respuesta: "Verdadero",
          pistas: ["Los diccionarios usan claves de texto.", "pairs recorre cualquier clave."],
          explicacion: "pairs recorre todas las claves, también las de texto.", correcto: "¡Exacto!", incorrecto: "pairs sí recorre claves de texto." },
      ],
    },
    {
      id: "m7-l5", mundo: "m7", titulo: "Misión: la mochila del aventurero", objetivo: "Leer, cambiar y contar valores de una tabla como un inventario.",
      competencia: "luau.inventario",
      guion: "¡Misión! Entras en una mazmorra y solo llevas una mochila. Dentro hay una tabla con tus cosas: monedas, pociones y un hueco para la antorcha. Aprende a leerla, cambiarla y contarla antes de que se apague la luz.",
      ejercicios: [
        { id: "m7-l5-e1", tipo: "predecir", competencia: "luau.inventario", pregunta: "¿Cuántas monedas muestra la mochila?",
          codigo: `local inventario = { monedas = 5, pociones = 1 }
inventario.monedas = inventario.monedas + 3
print(inventario.monedas)`, opciones: ["8", "5", "3"], respuesta: "8",
          pistas: ["monedas empieza en 5.", "Se le suman 3."],
          explicacion: "5 + 3 = 8: se muestra 8.", correcto: "¡Eso es! 8 monedas en la mochila.", incorrecto: "A 5 se le suman 3: quedan 8." },
        { id: "m7-l5-e2", tipo: "lineas", competencia: "luau.indice", pregunta: "Ordena las líneas para crear la mochila, cambiar la segunda cosa y contar.",
          piezas: ["print(#mochila)", "local mochila = { \"mapa\", \"llave\" }", "mochila[2] = \"antorcha\""],
          respuesta: ["local mochila = { \"mapa\", \"llave\" }", "mochila[2] = \"antorcha\"", "print(#mochila)"],
          pistas: ["Primero se crea la tabla.", "Después se cambia la posición 2 y al final se cuenta."],
          explicacion: "Crear la mochila, cambiar la posición 2 y mostrar cuántos elementos tiene.", correcto: "¡Bien pensado! La mochila ya está organizada.", incorrecto: "Primero se crea la tabla; luego se cambia y al final se cuenta." },
        { id: "m7-l5-e3", tipo: "escribir", competencia: "luau.diccionario", pregunta: "Escribe una línea que cree una tabla llamada equipo con fuerza igual a 5.",
          respuesta: ["local equipo = { fuerza = 5 }", "local equipo = {fuerza = 5}"],
          pistas: ["Empieza por local equipo =.", "Dentro de las llaves: fuerza = 5."],
          explicacion: "local equipo = { fuerza = 5 } crea un diccionario con la clave fuerza.", correcto: "¡Perfecto! El diccionario guarda la fuerza del equipo.", incorrecto: "Debe ser local equipo = { fuerza = 5 }." },
        { id: "m7-l5-e4", tipo: "huecos", competencia: "luau.indice", pregunta: "La mochila guarda tres premios. Completa el hueco para mostrar el segundo.",
          codigo: `local premios = { "oro", "plata", "bronce" }
print(premios[____])`, opciones: ["2", "1", "3"], respuesta: "2",
          pistas: ["En una lista, el primer puesto es el 1.", "El segundo es el siguiente: 2."],
          explicacion: "premios[2] es «plata»: en las listas se empieza a contar en 1.", correcto: "¡Eso es! El índice 2 es «plata».", incorrecto: "Las listas empiezan en 1: el segundo premio es premios[2]." },
        { id: "m7-l5-e5", tipo: "predecir", competencia: "luau.tabla", pregunta: "JEFE FINAL: la mochila crece. ¿Qué número se muestra?",
          codigo: `local mochila = { "espada", "escudo" }
mochila[3] = "poción"
print(#mochila)`, opciones: ["3", "2", "1"], respuesta: "3",
          pistas: ["mochila[3] añade un tercer objeto.", "# cuenta cuántos elementos tiene la tabla."],
          explicacion: "La tabla tiene tres objetos: espada, escudo y poción. #mochila devuelve 3.", correcto: "¡JEFE SUPERADO! La mochila está llena y la mazmorra es tuya.", incorrecto: "Al añadir la poción hay 3 objetos; # cuenta 3." },
      ],
    },
  ],
  reto: {
    id: "m7-reto", mundo: "m7", titulo: "Reto del Mundo 7", objetivo: "Guardar, buscar y recorrer datos en tablas.",
    competencia: "luau.tabla",
    guion: "Reto del Mundo 7: mochilas, listas e inventarios. Si lo sacas, el Mundo 7 es tuyo.",
    ejercicios: [
      { id: "m7-reto-e1", tipo: "predecir", competencia: "luau.indice", pregunta: "¿Qué se muestra?",
        codigo: `local equipo = {"espada", "escudo", "antorcha"}
print(equipo[2])`, opciones: ["escudo", "espada", "antorcha"], respuesta: "escudo",
        pistas: ["El índice 1 es espada.", "El índice 2 es el segundo."],
        explicacion: "equipo[2] es el segundo elemento: escudo.", correcto: "¡Eso es!", incorrecto: "El segundo elemento es escudo." },
      { id: "m7-reto-e2", tipo: "opcion", competencia: "luau.inventario", pregunta: "¿Qué bucle usas para recorrer un diccionario de claves de texto?",
        opciones: ["for clave, valor in pairs(tabla) do", "for i = 1, 10 do", "while true do"], respuesta: "for clave, valor in pairs(tabla) do",
        pistas: ["No sabes cuántas claves hay ni son números.", "pairs está pensado para diccionarios."],
        explicacion: "pairs recorre las claves y valores de un diccionario.", correcto: "¡Bien!", incorrecto: "Para diccionarios se usa pairs." },
      { id: "m7-reto-e3", tipo: "escribir", competencia: "luau.tabla", pregunta: "Escribe una línea que muestre el primer elemento de la lista items.",
        respuesta: ["print(items[1])"],
        pistas: ["Usa print y el índice 1.", "Se escribe items[1]."],
        explicacion: "print(items[1]).", correcto: "¡Reto conseguido! El Mundo 7 es tuyo.", incorrecto: "Debe ser print(items[1])." },
    ],
  },
};
