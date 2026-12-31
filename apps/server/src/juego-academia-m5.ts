// Mundo 5 de Luau Academy: repetir tareas. while, for, break, continue y task.wait.
import type { Mundo } from "./juego-academia-tipos.ts";

export const MUNDO_5: Mundo = {
  id: "m5", n: 5, titulo: "Repetir tareas", lema: "while, for y cuenta atrás", icono: "repeat", color: "#f2c94c",
  lecciones: [
    {
      id: "m5-l1", mundo: "m5", titulo: "while: repetir mientras", objetivo: "Repetir instrucciones mientras se cumpla una condición.",
      competencia: "luau.while",
      guion: "¿Cien monedas a mano? Ni de broma. Los bucles repiten por ti. while significa «mientras»: mientras se cumpla la condición, vuelve a hacer lo de dentro.",
      ejercicios: [
        { id: "m5-l1-e1", tipo: "opcion", competencia: "luau.while", pregunta: "¿Qué hace un bucle while?",
          opciones: ["Repite lo que hay dentro mientras la condición sea verdadera.", "Ejecuta el código una sola vez.", "Crea una variable."], respuesta: "Repite lo que hay dentro mientras la condición sea verdadera.",
          pistas: ["while significa «mientras».", "Comprueba la condición antes de cada vuelta."],
          explicacion: "while repite su bloque mientras la condición siga siendo verdadera.", correcto: "¡Eso es!", incorrecto: "while repite mientras la condición se cumpla." },
        { id: "m5-l1-e2", tipo: "predecir", competencia: "luau.while", pregunta: "¿Cuánto vale n al final?",
          codigo: `local n = 1
while n <= 3 do
  n = n + 1
end
print(n)`, opciones: ["4", "3", "1"], respuesta: "4",
          pistas: ["Empieza en 1.", "Suma 1 mientras sea menor o igual que 3."],
          explicacion: "n pasa por 1, 2 y 3; al llegar a 3 se suma uno y queda 4. Entonces la condición falla.", correcto: "¡Bien!", incorrecto: "Cuenta las vueltas: 1 a 2, 2 a 3, 3 a 4." },
        { id: "m5-l1-e3", tipo: "escribir", competencia: "luau.while", pregunta: "Escribe el comienzo de un while que se repita mientras vidas sea mayor que 0.",
          respuesta: ["while vidas > 0 do"],
          pistas: ["Empieza por while.", "Termina la línea con do."],
          explicacion: "while vidas > 0 do.", correcto: "¡Perfecto!", incorrecto: "Debe ser while vidas > 0 do." },
      ],
    },
    {
      id: "m5-l2", mundo: "m5", titulo: "for: contar con un número", objetivo: "Repetir un bloque un número conocido de veces con for.",
      competencia: "luau.for",
      guion: "Si sabes cuántas veces quieres repetir, for es tu amigo. for i = 1, 5 do repite cinco veces, y la variable i va diciendo por qué número vas.",
      ejercicios: [
        { id: "m5-l2-e1", tipo: "opcion", competencia: "luau.for", pregunta: "¿Cuántas veces repite el bloque for i = 1, 4 do?",
          opciones: ["4 veces", "3 veces", "1 vez"], respuesta: "4 veces",
          pistas: ["Empieza en 1 y termina en 4, contando los dos.", "1, 2, 3 y 4."],
          explicacion: "for i = 1, 4 do repite cuatro veces: con i igual a 1, 2, 3 y 4.", correcto: "¡Eso es!", incorrecto: "Cuenta desde 1 hasta 4: son cuatro vueltas." },
        { id: "m5-l2-e2", tipo: "predecir", competencia: "luau.for", pregunta: "¿Qué números se muestran?",
          codigo: `for i = 1, 3 do
  print(i)
end`, opciones: ["1, 2 y 3", "3, 2 y 1", "Solo 1"], respuesta: "1, 2 y 3",
          pistas: ["i empieza en 1.", "Sube de uno en uno hasta 3."],
          explicacion: "El bucle recorre 1, 2 y 3 y muestra cada número.", correcto: "¡Bien!", incorrecto: "i empieza en 1 y sube hasta 3." },
        { id: "m5-l2-e3", tipo: "huecos", competencia: "luau.for", pregunta: "Completa para repetir cinco veces.",
          codigo: "for i = 1, ____ do\n  print(\"Vuelta\")\nend", opciones: ["5", "1", "0"], respuesta: "5",
          pistas: ["El segundo número es el final.", "Quieres cinco vueltas."],
          explicacion: "for i = 1, 5 do repite cinco veces.", correcto: "¡Eso es!", incorrecto: "Para cinco vueltas, el final es 5." },
      ],
    },
    {
      id: "m5-l3", mundo: "m5", titulo: "Romper y saltar", objetivo: "Usar break y continue para controlar un bucle.",
      competencia: "luau.bucles",
      guion: "A veces encontramos lo que buscamos y queremos salir del bucle. Para eso está break. Y continue salta esa vuelta y pasa a la siguiente, sin terminar el bucle.",
      ejercicios: [
        { id: "m5-l3-e1", tipo: "opcion", competencia: "luau.bucles", pregunta: "¿Qué hace break dentro de un bucle?",
          opciones: ["Sale del bucle y sigue con el código de después.", "Saltar a la siguiente vuelta.", "Borra la variable del bucle."], respuesta: "Sale del bucle y sigue con el código de después.",
          pistas: ["break significa «romper».", "Termina el bucle en ese momento."],
          explicacion: "break corta el bucle y continúa con la línea siguiente al end.", correcto: "¡Eso es!", incorrecto: "break sale del bucle; continue salta solo una vuelta." },
        { id: "m5-l3-e2", tipo: "predecir", competencia: "luau.bucles", pregunta: "¿Cuánto vale ultimo al final?",
          codigo: `local ultimo = 0
for i = 1, 5 do
  if i == 3 then break end
  ultimo = i
end
print(ultimo)`, opciones: ["2", "3", "5"], respuesta: "2",
          pistas: ["Cuando i llega a 3, sale antes de guardar.", "Las vueltas 1 y 2 sí guardan su número."],
          explicacion: "En i = 3 se ejecuta break antes de actualizar ultimo. Se queda con el 2 de la vuelta anterior.", correcto: "¡Bien!", incorrecto: "break corta en 3 antes de guardar, así que ultimo es 2." },
        { id: "m5-l3-e3", tipo: "verdad", competencia: "luau.bucles", pregunta: "¿Verdadero o falso? continue salta el resto de esa vuelta y sigue con la siguiente.",
          opciones: ["Verdadero", "Falso"], respuesta: "Verdadero",
          pistas: ["continue no termina el bucle.", "Solo se salta lo que queda de esa vuelta."],
          explicacion: "continue pasa directamente a la siguiente vuelta del bucle.", correcto: "¡Exacto!", incorrecto: "continue salta una vuelta, pero el bucle sigue." },
      ],
    },
    {
      id: "m5-l4", mundo: "m5", titulo: "Esperar con task.wait", objetivo: "Usar task.wait para esperar y dejar que el juego siga funcionando.",
      competencia: "luau.espera",
      guion: "Si quieres una cuenta atrás de verdad, necesitas esperar entre vueltas. task.wait(1) espera un segundo sin congelar el juego. Y cuidado con los while que no paran nunca.",
      ejercicios: [
        { id: "m5-l4-e1", tipo: "opcion", competencia: "luau.espera", pregunta: "¿Qué hace task.wait(2)?",
          opciones: ["Espera dos segundos y deja que el juego siga funcionando mientras tanto.", "Cierra el juego durante dos segundos.", "Repite dos veces el código."], respuesta: "Espera dos segundos y deja que el juego siga funcionando mientras tanto.",
          pistas: ["El juego no se congela.", "El número son segundos."],
          explicacion: "task.wait(2) espera dos segundos cediendo el turno para que el juego siga vivo.", correcto: "¡Eso es!", incorrecto: "task.wait espera sin congelar el juego." },
        { id: "m5-l4-e2", tipo: "predecir", competencia: "luau.espera", pregunta: "¿Cuántas veces se muestra Vuelta?",
          codigo: `for i = 1, 2 do
  print("Vuelta")
  task.wait(1)
end`, opciones: ["2", "1", "0"], respuesta: "2",
          pistas: ["El bucle va de 1 a 2.", "task.wait espera, no cuenta como vuelta."],
          explicacion: "El bucle da dos vueltas y en cada una imprime Vuelta. task.wait solo espera entre ellas.", correcto: "¡Bien!", incorrecto: "Dos vueltas, dos mensajes." },
        { id: "m5-l4-e3", tipo: "opcion", competencia: "luau.espera", pregunta: "¿Por qué es peligroso un while true do sin espera ni salida?",
          opciones: ["Porque el juego puede quedarse colgado repitiendo para siempre.", "Porque gasta todos los números.", "Porque no se puede escribir."], respuesta: "Porque el juego puede quedarse colgado repitiendo para siempre.",
          pistas: ["true siempre es verdadero.", "Sin task.wait, el bucle no suelta el turno."],
          explicacion: "while true do se repite sin parar. Si no espera ni tiene break, puede colgar el juego.", correcto: "¡Eso es!", incorrecto: "Un bucle infinito sin espera ni salida puede colgar el juego." },
      ],
    },
    {
      id: "m5-l5", mundo: "m5", titulo: "Misión: la cuenta atrás del cohete", objetivo: "Seguir, ordenar y arreglar una cuenta atrás con while, for y break.",
      competencia: "luau.while",
      guion: "¡Misión! El cohete despega en 3 segundos y el ordenador de a bordo se ha vuelto loco. Arregla la cuenta atrás con bucles while, for y break. 3… 2… 1… ¡y a la luna!",
      ejercicios: [
        { id: "m5-l5-e1", tipo: "predecir", competencia: "luau.while", pregunta: "¿Qué sale por la consola del cohete?",
          codigo: `local n = 3
while n > 0 do
  print(n)
  n = n - 1
end
print("¡Despegue!")`, opciones: ["3, 2 y 1 y luego ¡Despegue!", "1, 2 y 3 y luego ¡Despegue!", "3, 2 y 1"], respuesta: "3, 2 y 1 y luego ¡Despegue!",
          pistas: ["n empieza en 3 y baja.", "El último print está fuera del bucle."],
          explicacion: "Se muestra 3, 2 y 1; al salir del bucle se muestra ¡Despegue!.", correcto: "¡Cuenta atrás perfecta! El cohete despega.", incorrecto: "Empieza en 3 y baja hasta 1; después sale el despegue." },
        { id: "m5-l5-e2", tipo: "lineas", competencia: "luau.while", pregunta: "Ordena las líneas de la cuenta atrás.",
          piezas: ["n = n - 1", "local n = 3", "end", "print(n)", "while n > 0 do"],
          respuesta: ["local n = 3", "while n > 0 do", "print(n)", "n = n - 1", "end"],
          pistas: ["Primero se crea n con local.", "Restar funciona después de mostrar el número y antes de end."],
          explicacion: "Crear, repetir mientras n > 0, mostrar, restar y cerrar.", correcto: "¡Orden conseguido! El cohete ya sabe contar.", incorrecto: "Primero local n = 3; el end del while va al final." },
        { id: "m5-l5-e3", tipo: "escribir", competencia: "luau.for", pregunta: "El cohete tiene 3 motores. Escribe la línea que empieza un for con i del 1 al 3.",
          respuesta: ["for i = 1, 3 do"],
          pistas: ["Empieza por for.", "No olvides do al final."],
          explicacion: "for i = 1, 3 do repite el bloque para i igual a 1, 2 y 3.", correcto: "¡Perfecto! Tres motores, tres vueltas.", incorrecto: "Debe ser for i = 1, 3 do." },
        { id: "m5-l5-e4", tipo: "huecos", competencia: "luau.bucles", pregunta: "El motor 3 está averiado. Completa el hueco para saltarse solo esa vuelta.",
          codigo: `for i = 1, 5 do
  if i == 3 then ____ end
  print(i)
end`, opciones: ["continue", "break", "return"], respuesta: "continue",
          pistas: ["Quieres saltarte el motor 3 y seguir con el 4 y el 5.", "break apagaría también todos los motores siguientes."],
          explicacion: "continue salta la vuelta del 3 y el bucle sigue con el 4 y el 5. Se muestran 1, 2, 4 y 5.", correcto: "¡Eso es! El motor 3 se queda apagado y los demás encienden.", incorrecto: "continue salta solo esa vuelta; con break se apagarían también el 4 y el 5." },
        { id: "m5-l5-e5", tipo: "predecir", competencia: "luau.bucles", pregunta: "JEFE FINAL: el contador de cofres. ¿Cuánto vale cofres al final?",
          codigo: `local cofres = 0
for i = 1, 4 do
  if i == 3 then break end
  cofres = cofres + 1
end
print(cofres)`, opciones: ["2", "3", "4"], respuesta: "2",
          pistas: ["break corta el bucle entero cuando i llega a 3.", "Antes de cortar, solo ha sumado en i = 1 y en i = 2."],
          explicacion: "En i = 1 suma 1; en i = 2 suma otra; en i = 3 se ejecuta break antes de sumar. cofres vale 2.", correcto: "¡JEFE SUPERADO! Cuenta atrás limpia y cohete en órbita.", incorrecto: "break corta el bucle en i = 3 antes de sumar: solo hay 2 cofres." },
      ],
    },
  ],
  reto: {
    id: "m5-reto", mundo: "m5", titulo: "Reto del Mundo 5", objetivo: "Repetir, contar y salir de un bucle a tiempo.",
    competencia: "luau.for",
    guion: "Reto del Mundo 5: vueltas, cuentas y frenos. Si lo sacas, el Mundo 5 es tuyo.",
    ejercicios: [
      { id: "m5-reto-e1", tipo: "predecir", competencia: "luau.for", pregunta: "¿Qué se muestra?",
        codigo: `local total = 0
for i = 1, 3 do
  total = total + i
end
print(total)`, opciones: ["6", "3", "9"], respuesta: "6",
        pistas: ["Suma 1, luego 2 y luego 3.", "1 + 2 + 3 son 6."],
        explicacion: "El bucle suma 1, 2 y 3: total acaba en 6.", correcto: "¡Eso es!", incorrecto: "1 + 2 + 3 = 6." },
      { id: "m5-reto-e2", tipo: "opcion", competencia: "luau.bucles", pregunta: "¿Qué diferencia hay entre break y continue?",
        opciones: ["break sale del bucle; continue salta una vuelta y sigue.", "Son lo mismo.", "break solo funciona en while."], respuesta: "break sale del bucle; continue salta una vuelta y sigue.",
        pistas: ["Uno termina el bucle.", "El otro solo se salta esa vuelta."],
        explicacion: "break termina el bucle; continue pasa a la siguiente vuelta.", correcto: "¡Bien!", incorrecto: "break corta el bucle; continue salta una vuelta." },
      { id: "m5-reto-e3", tipo: "escribir", competencia: "luau.while", pregunta: "Escribe una línea que espere dos segundos.",
        respuesta: ["task.wait(2)"],
        pistas: ["Empieza por task.wait.", "Pon el número 2 entre paréntesis."],
        explicacion: "task.wait(2).", correcto: "¡Reto conseguido! El Mundo 5 es tuyo.", incorrecto: "Debe ser task.wait(2)." },
    ],
  },
};
