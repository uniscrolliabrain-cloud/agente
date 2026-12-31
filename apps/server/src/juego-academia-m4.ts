// Mundo 4 de Luau Academy: decisiones. if, else, elseif y condiciones compuestas.
import type { Mundo } from "./juego-academia-tipos.ts";

export const MUNDO_4: Mundo = {
  id: "m4", n: 4, titulo: "Decisiones", lema: "if, else y puertas con llave", icono: "split", color: "#ff8a4c",
  lecciones: [
    {
      id: "m4-l1", mundo: "m4", titulo: "Si pasa esto, haz esto", objetivo: "Usar if y then para ejecutar código solo cuando se cumple una condición.",
      competencia: "luau.if",
      guion: "¡Hora de que el juego decida! Si tienes la llave, la puerta se abre. Si no, no pasa nada. En Luau eso se escribe con if, una condición y then.",
      ejercicios: [
        { id: "m4-l1-e1", tipo: "opcion", competencia: "luau.if", pregunta: "¿Qué hace if en Luau?",
          opciones: ["Comprueba una condición y hace lo que va dentro solo si se cumple.", "Repite una instrucción para siempre.", "Crea una parte nueva en el mundo."], respuesta: "Comprueba una condición y hace lo que va dentro solo si se cumple.",
          pistas: ["Piensa en una puerta con llave: solo se abre si llevas la llave.", "if va seguido de una condición y de then."],
          explicacion: "if comprueba una condición. Si es verdadera, ejecuta las líneas que van hasta end.", correcto: "¡Eso es! El juego decide con if.", incorrecto: "if es una pregunta: si la condición se cumple, entra." },
        { id: "m4-l1-e2", tipo: "predecir", competencia: "luau.if", pregunta: "¿Qué se muestra en la salida?",
          codigo: `local monedas = 10
if monedas > 5 then
  print("Tienes muchas")
end`, opciones: ["Tienes muchas", "Nada", "10"], respuesta: "Tienes muchas",
          pistas: ["10 es mayor que 5.", "La condición es verdadera."],
          explicacion: "monedas vale 10, y 10 > 5 es verdadero. Por eso se ejecuta el print.", correcto: "¡Bien! La condición se cumplió.", incorrecto: "10 sí es mayor que 5, así que el print se ejecuta." },
        { id: "m4-l1-e3", tipo: "escribir", competencia: "luau.if", pregunta: "Escribe el comienzo de un if que compruebe si vidas es mayor que 0.",
          respuesta: ["if vidas > 0 then"],
          pistas: ["Empieza por if.", "Termina la línea con then."],
          explicacion: "if vidas > 0 then.", correcto: "¡Perfecto!", incorrecto: "Debe ser if vidas > 0 then." },
      ],
    },
    {
      id: "m4-l2", mundo: "m4", titulo: "Dos caminos: else", objetivo: "Usar else para indicar qué pasa cuando la condición no se cumple.",
      competencia: "luau.else",
      guion: "¿Y si la condición no se cumple? Para eso está else. Si llevas la llave, se abre; si no, se queda cerrada. Dos caminos, uno para cada caso.",
      ejercicios: [
        { id: "m4-l2-e1", tipo: "opcion", competencia: "luau.else", pregunta: "¿Qué hace else?",
          opciones: ["Ejecuta otro bloque cuando la condición del if es falsa.", "Vuelve a preguntar la misma condición.", "Fin del programa."], respuesta: "Ejecuta otro bloque cuando la condición del if es falsa.",
          pistas: ["else significa «si no».", "Va después del bloque del if y antes de end."],
          explicacion: "else es el camino alternativo cuando la condición no se cumple.", correcto: "¡Eso es!", incorrecto: "else se ejecuta cuando la condición del if es falsa." },
        { id: "m4-l2-e2", tipo: "predecir", competencia: "luau.else", pregunta: "¿Qué se muestra en la salida?",
          codigo: `local llave = false
if llave then
  print("Abierta")
else
  print("Cerrada")
end`, opciones: ["Cerrada", "Abierta", "Nada"], respuesta: "Cerrada",
          pistas: ["llave vale false.", "Como la condición es falsa, entra el else."],
          explicacion: "llave es false. La condición no se cumple y se ejecuta el else: Cerrada.", correcto: "¡Bien! El segundo camino funciona.", incorrecto: "Si llave es false, toca el else: Cerrada." },
        { id: "m4-l2-e3", tipo: "huecos", competencia: "luau.else", pregunta: "Completa el comienzo de la condición.",
          codigo: "if puntos >= 10 ____\n  print(\"Ganaste\")\nend", opciones: ["then", "else", "end"], respuesta: "then",
          pistas: ["La condición se cierra con then.", "else va después del primer bloque."],
          explicacion: "if puntos >= 10 then.", correcto: "¡Eso es!", incorrecto: "Después de la condición va then." },
      ],
    },
    {
      id: "m4-l3", mundo: "m4", titulo: "Más de dos caminos: elseif", objetivo: "Elegir entre varias opciones con elseif.",
      competencia: "luau.elseif",
      guion: "A veces hay más de dos caminos. Si tienes tres vidas, una cosa; si tienes dos, otra; y si no, otra. Con elseif puedes poner varias preguntas seguidas.",
      ejercicios: [
        { id: "m4-l3-e1", tipo: "opcion", competencia: "luau.elseif", pregunta: "¿Para qué sirve elseif?",
          opciones: ["Para comprobar otra condición si la anterior no se cumplió.", "Para repetir un bucle.", "Para crear una variable nueva."], respuesta: "Para comprobar otra condición si la anterior no se cumplió.",
          pistas: ["Es como un else que además pregunta.", "Puedes encadenar varios elseif."],
          explicacion: "elseif comprueba una segunda condición cuando la primera fue falsa.", correcto: "¡Eso es!", incorrecto: "elseif es otra pregunta, solo se mira si la anterior falló." },
        { id: "m4-l3-e2", tipo: "predecir", competencia: "luau.elseif", pregunta: "¿Qué se muestra en la salida?",
          codigo: `local vidas = 2
if vidas == 3 then
  print("Tres")
elseif vidas == 2 then
  print("Dos")
else
  print("Otra")
end`, opciones: ["Dos", "Tres", "Otra"], respuesta: "Dos",
          pistas: ["La primera condición es falsa: 2 no es 3.", "La segunda condición sí se cumple."],
          explicacion: "vidas vale 2. La primera condición falla, la segunda acierta y se muestra Dos.", correcto: "¡Bien!", incorrecto: "2 no es 3, pero sí es 2: se muestra Dos." },
        { id: "m4-l3-e3", tipo: "ordenar", competencia: "luau.elseif", pregunta: "Ordena las piezas de una decisión con dos caminos.",
          piezas: ["else", "if vidas > 0 then", "elseif vidas == 0 then", "end"], respuesta: ["if vidas > 0 then", "elseif vidas == 0 then", "else", "end"],
          pistas: ["Empieza por if.", "elseif va entre if y else.", "end cierra todo."],
          explicacion: "Primero if, luego elseif, luego else y al final end.", correcto: "¡Eso es!", incorrecto: "El orden es if, elseif, else y end." },
      ],
    },
    {
      id: "m4-l4", mundo: "m4", titulo: "Combinar condiciones", objetivo: "Usar and, or y not para unir o cambiar condiciones.",
      competencia: "luau.logica",
      guion: "Puedes pedir dos cosas a la vez con and: llave y monedas. O que baste una con or. Y con not cambiar el sentido. Las condiciones también se combinan.",
      ejercicios: [
        { id: "m4-l4-e1", tipo: "opcion", competencia: "luau.logica", pregunta: "¿Cuándo es verdadera la condición a and b?",
          opciones: ["Cuando a y b son verdaderas a la vez.", "Cuando basta con que una sea verdadera.", "Nunca."], respuesta: "Cuando a y b son verdaderas a la vez.",
          pistas: ["and es muy exigente.", "Pide las dos cosas."],
          explicacion: "and exige que las dos condiciones sean verdaderas.", correcto: "¡Eso es!", incorrecto: "and pide las dos; si una falla, falla todo." },
        { id: "m4-l4-e2", tipo: "predecir", competencia: "luau.logica", pregunta: "¿Qué muestra print?",
          codigo: "print(5 > 3 and 2 > 4)", opciones: ["false", "true", "5"], respuesta: "false",
          pistas: ["5 > 3 es verdadero.", "2 > 4 es falso.", "Verdadero and falso es..."],
          explicacion: "5 > 3 es true, pero 2 > 4 es false. true and false da false.", correcto: "¡Bien!", incorrecto: "Una de las dos es falsa, así que el and da false." },
        { id: "m4-l4-e3", tipo: "huecos", competencia: "luau.logica", pregunta: "Completa para pedir llave y monedas a la vez.",
          codigo: "if tieneLlave ____ monedas >= 10 then\n  print(\"Puedes pasar\")\nend", opciones: ["and", "or", "not"], respuesta: "and",
          pistas: ["Quiere las dos condiciones.", "and une dos condiciones exigiendo las dos."],
          explicacion: "if tieneLlave and monedas >= 10 then.", correcto: "¡Eso es!", incorrecto: "Para pedir las dos a la vez se usa and." },
      ],
    },
    {
      id: "m4-l5", mundo: "m4", titulo: "Misión: la puerta del castillo", objetivo: "Abrir la puerta del castillo combinando if, else y elseif.",
      competencia: "luau.logica",
      guion: "¡Misión! La puerta del castillo solo se abre si llevas la llave y tienes al menos 10 monedas. Un guardián robot vigila. Con if, else y elseif vas a colarte. ¿Listo para el asalto?",
      ejercicios: [
        { id: "m4-l5-e1", tipo: "predecir", competencia: "luau.logica", pregunta: "¿Qué grita el guardián?",
          codigo: `local llave = true
local monedas = 8
if llave and monedas >= 10 then
  print("Puerta abierta")
else
  print("Necesitas más monedas")
end`, opciones: ["Necesitas más monedas", "Puerta abierta", "Nada"], respuesta: "Necesitas más monedas",
          pistas: ["Tiene la llave, pero 8 no llega a 10.", "and pide las dos cosas a la vez."],
          explicacion: "Como monedas >= 10 es falso, la condición entera es falsa y entra el else. El guardián dice «Necesitas más monedas».", correcto: "¡Bien! El guardián no se deja engañar.", incorrecto: "Con 8 monedas no basta: and exige las dos condiciones y entra el else." },
        { id: "m4-l5-e2", tipo: "escribir", competencia: "luau.logica", pregunta: "Escribe la línea que abre la puerta si la variable llave es verdadera (empieza por if y termina en then).",
          respuesta: ["if llave then", "if llave == true then"],
          pistas: ["Empieza por if y acaba en then.", "La condición es la variable llave."],
          explicacion: "if llave then (o if llave == true then) comprueba si llave es verdadera.", correcto: "¡Código limpio! La puerta ya sabe cuándo abrirse.", incorrecto: "Debe ser if llave then." },
        { id: "m4-l5-e3", tipo: "parejas", competencia: "luau.else", pregunta: "Une cada palabra con su trabajo en la puerta.",
          parejas: [["if", "Empieza una condición"], ["else", "Lo que pasa si no se cumple"], ["elseif", "Otra condición más"], ["end", "Cierra el bloque"]],
          pistas: ["elseif es como un if de repuesto.", "end siempre va al final del bloque."],
          explicacion: "if empieza, else es el otro camino, elseif prueba otra condición y end cierra.", correcto: "¡Eso es! Ya controlas los cuatro mandos de la puerta.", incorrecto: "elseif prueba otra condición y else es el otro camino." },
        { id: "m4-l5-e4", tipo: "huecos", competencia: "luau.elseif", pregunta: "El guardián tiene tres niveles. Completa el hueco para probar la segunda condición.",
          codigo: `if vidas == 3 then
  print("Nivel dios")
____ vidas == 2 then
  print("Nivel pro")
else
  print("Sigue entrenando")
end`, opciones: ["elseif", "else", "if"], respuesta: "elseif",
          pistas: ["Es una pregunta nueva que solo se hace si la anterior falló.", "Se escribe todo junto y lleva su propia condición."],
          explicacion: "elseif comprueba otra condición. Si vidas es 2, se muestra «Nivel pro».", correcto: "¡Nivel pro! elseif es el if de repuesto.", incorrecto: "elseif prueba otra condición; else no pregunta nada." },
        { id: "m4-l5-e5", tipo: "predecir", competencia: "luau.elseif", pregunta: "JEFE FINAL: el guardián escondido. ¿Qué se muestra?",
          codigo: `local vidas = 1
local escudo = true
if vidas > 1 then
  print("Con fuerzas")
elseif escudo then
  print("Escudo mágico")
else
  print("Sin nada")
end`, opciones: ["Escudo mágico", "Con fuerzas", "Sin nada"], respuesta: "Escudo mágico",
          pistas: ["1 no es mayor que 1, así que el primer if falla.", "escudo vale true: el elseif se cumple."],
          explicacion: "vidas > 1 es falso. Después se mira elseif escudo: como escudo es true, se muestra «Escudo mágico» y no se llega al else.", correcto: "¡JEFE SUPERADO! La puerta se abre y el castillo es tuyo.", incorrecto: "El primer if falla, pero escudo es true: entra el elseif y sale «Escudo mágico»." },
      ],
    },
  ],
  reto: {
    id: "m4-reto", mundo: "m4", titulo: "Reto del Mundo 4", objetivo: "Decidir entre caminos y combinar condiciones.",
    competencia: "luau.if",
    guion: "Reto del Mundo 4: puertas, llaves y decisiones. Si lo sacas, el Mundo 4 es tuyo.",
    ejercicios: [
      { id: "m4-reto-e1", tipo: "predecir", competencia: "luau.if", pregunta: "¿Qué se muestra?",
        codigo: `local monedas = 7
if monedas >= 10 then
  print("Sí")
else
  print("No")
end`, opciones: ["No", "Sí", "7"], respuesta: "No",
        pistas: ["7 no es mayor ni igual que 10.", "La condición es falsa."],
        explicacion: "7 >= 10 es falso, así que se muestra No.", correcto: "¡Eso es!", incorrecto: "7 es menor que 10: la condición falla y sale No." },
      { id: "m4-reto-e2", tipo: "opcion", competencia: "luau.elseif", pregunta: "¿Cuál es la diferencia entre else y elseif?",
        opciones: ["else no pregunta nada; elseif comprueba otra condición.", "Son exactamente lo mismo.", "elseif solo sirve con números."], respuesta: "else no pregunta nada; elseif comprueba otra condición.",
        pistas: ["else es el último camino posible.", "elseif lleva su propia condición."],
        explicacion: "else atrapa todo lo demás; elseif hace otra pregunta.", correcto: "¡Bien!", incorrecto: "else no pregunta; elseif sí." },
      { id: "m4-reto-e3", tipo: "escribir", competencia: "luau.logica", pregunta: "Escribe una condición que compruebe si monedas es mayor o igual que 10.",
        respuesta: ["if monedas >= 10 then"],
        pistas: ["Empieza por if y termina en then.", "Mayor o igual se escribe >=."],
        explicacion: "if monedas >= 10 then.", correcto: "¡Reto conseguido! El Mundo 4 es tuyo.", incorrecto: "Debe ser if monedas >= 10 then." },
    ],
  },
};
