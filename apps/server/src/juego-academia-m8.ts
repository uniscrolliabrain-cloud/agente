// Mundo 8 de Luau Academy: objetos y eventos. Instance.new, propiedades, Parent, Touched y Connect.
import type { Mundo } from "./juego-academia-tipos.ts";

export const MUNDO_8: Mundo = {
  id: "m8", n: 8, titulo: "Objetos y eventos", lema: "Instance, .Touched y Connect en Roblox", icono: "blocks", color: "#5b8cff",
  lecciones: [
    {
      id: "m8-l1", mundo: "m8", titulo: "Instance.new: crear un objeto", objetivo: "Crear una pieza del juego con Instance.new.",
      competencia: "luau.instance",
      guion: "En Roblox todo lo que ves es un objeto: una pieza, una luz, una puerta. Con Instance.new puedes crear uno desde código y darle vida.",
      ejercicios: [
        { id: "m8-l1-e1", tipo: "opcion", competencia: "luau.instance", pregunta: "¿Qué hace Instance.new(\"Part\")?",
          opciones: ["Crea una pieza nueva en la memoria del juego.", "Muestra un mensaje en pantalla.", "Borra el juego entero."], respuesta: "Crea una pieza nueva en la memoria del juego.",
          pistas: ["Part es una pieza de Roblox.", "Instance.new crea objetos."],
          explicacion: "Instance.new(\"Part\") crea una pieza nueva. Más tarde le pones propiedades y Parent.", correcto: "¡Eso es!", incorrecto: "Instance.new crea un objeto del tipo que le pidas." },
        { id: "m8-l1-e2", tipo: "predecir", competencia: "luau.instance", pregunta: "¿Qué tipo de objeto acaba de crear la línea?",
          codigo: "local luz = Instance.new(\"PointLight\")", opciones: ["Una luz (PointLight)", "Un mensaje de texto", "Un jugador"], respuesta: "Una luz (PointLight)",
          pistas: ["Mira el texto entre comillas.", "PointLight es un tipo de luz."],
          explicacion: "Instance.new(\"PointLight\") crea una luz.", correcto: "¡Bien!", incorrecto: "El texto entre comillas dice PointLight: una luz." },
        { id: "m8-l1-e3", tipo: "huecos", competencia: "luau.instance", pregunta: "Completa para crear un objeto nuevo.",
          codigo: "local pieza = Instance.____(\"Part\")", opciones: ["new", "print", "wait"], respuesta: "new",
          pistas: ["Es el método que crea objetos.", "Empieza por n."],
          explicacion: "Instance.new(\"Part\").", correcto: "¡Eso es!", incorrecto: "Para crear un objeto se usa Instance.new." },
      ],
    },
    {
      id: "m8-l2", mundo: "m8", titulo: "Propiedades: cambiar lo que se ve", objetivo: "Cambiar propiedades de una pieza como Size, Position o Anchored.",
      competencia: "luau.propiedades",
      guion: "Cada objeto tiene propiedades: su tamaño, su posición, su color, si se cae o no. Cambias una propiedad con un punto y un igual, como si tocáramos sus subs.",
      ejercicios: [
        { id: "m8-l2-e1", tipo: "opcion", competencia: "luau.propiedades", pregunta: "¿Qué hace pieza.Anchored = true?",
          opciones: ["Hace que la pieza quede fija y no caiga.", "Cambia el color de la pieza.", "Borra la pieza."], respuesta: "Hace que la pieza quede fija y no caiga.",
          pistas: ["Anchored significa «anclada».", "Una pieza normal cae por la gravedad."],
          explicacion: "Con Anchored en true la pieza queda fija en el sitio.", correcto: "¡Eso es!", incorrecto: "Anchored = true la sujeta para que no caiga." },
        { id: "m8-l2-e2", tipo: "predecir", competencia: "luau.propiedades", pregunta: "¿Qué número se muestra?",
          codigo: `local pieza = Instance.new("Part")
pieza.Size = Vector3.new(4, 1, 4)
print(pieza.Size.X)`, opciones: ["4", "1", "0"], respuesta: "4",
          pistas: ["Vector3.new(4, 1, 4) tiene tres valores.", "X es el primero."],
          explicacion: "El tamaño es 4 en X, 1 en Y y 4 en Z. pieza.Size.X es 4.", correcto: "¡Bien!", incorrecto: "El primer número de Vector3 es X: 4." },
        { id: "m8-l2-e3", tipo: "escribir", competencia: "luau.propiedades", pregunta: "Escribe una línea que haga que la pieza llamada suelo no caiga.",
          respuesta: ["suelo.Anchored = true"],
          pistas: ["Usa suelo.Anchored.", "true va sin comillas."],
          explicacion: "suelo.Anchored = true.", correcto: "¡Perfecto!", incorrecto: "Debe ser suelo.Anchored = true." },
      ],
    },
    {
      id: "m8-l3", mundo: "m8", titulo: "Parent: poner el objeto en el mundo", objetivo: "Colgar un objeto del mundo con Parent para que exista en la partida.",
      competencia: "luau.parent",
      guion: "Crear una pieza no basta: hay que colgarla de algún sitio para que se vea. Parent es su padre. Si la cuelgas de workspace, aparece en el mundo.",
      ejercicios: [
        { id: "m8-l3-e1", tipo: "opcion", competencia: "luau.parent", pregunta: "¿Qué hace pieza.Parent = workspace?",
          opciones: ["Mete la pieza en el mundo para que se vea y se pueda tocar.", "Cambia el tamaño de la pieza.", "Crea otra pieza."], respuesta: "Mete la pieza en el mundo para que se vea y se pueda tocar.",
          pistas: ["workspace es el mundo donde se juega.", "Parent es el padre del objeto."],
          explicacion: "Al poner Parent en workspace, la pieza pasa a formar parte del mundo.", correcto: "¡Eso es!", incorrecto: "Parent = workspace la cuelga del mundo." },
        { id: "m8-l3-e2", tipo: "verdad", competencia: "luau.parent", pregunta: "¿Verdadero o falso? Un objeto sin Parent no se ve en el juego.",
          opciones: ["Verdadero", "Falso"], respuesta: "Verdadero",
          pistas: ["Si no cuelga de nada, no entra en la partida.", "Primero se crea y luego se le da Parent."],
          explicacion: "Un objeto sin Parent existe en memoria, pero no aparece en el mundo.", correcto: "¡Exacto!", incorrecto: "Sin Parent no está colgado del mundo y no se ve." },
        { id: "m8-l3-e3", tipo: "lineas", competencia: "luau.parent", pregunta: "Ordena las líneas para crear una pieza y ponerla en el mundo.",
          piezas: ["local pieza = Instance.new(\"Part\")", "pieza.Position = Vector3.new(0, 5, 0)", "pieza.Parent = workspace"], respuesta: ["local pieza = Instance.new(\"Part\")", "pieza.Position = Vector3.new(0, 5, 0)", "pieza.Parent = workspace"],
          pistas: ["Primero se crea.", "Se coloca antes de meterla en el mundo."],
          explicacion: "Se crea, se coloca y por último se le da Parent.", correcto: "¡Eso es!", incorrecto: "Primero se crea, luego se coloca y al final se mete en workspace." },
      ],
    },
    {
      id: "m8-l4", mundo: "m8", titulo: "Eventos: cuando pasa algo", objetivo: "Escuchar eventos con Connect, como Touched al tocar una pieza.",
      competencia: "luau.evento",
      guion: "Los objetos avisan cuando pasa algo: alguien toca una pieza, un jugador entra, se pulsa un botón. Tú escuchas ese aviso con Connect y haces que ocurra algo.",
      ejercicios: [
        { id: "m8-l4-e1", tipo: "opcion", competencia: "luau.evento", pregunta: "¿Qué hace parte.Touched:Connect(function() ... end)?",
          opciones: ["Ejecuta el código cuando algo toca la pieza.", "Crea una pieza nueva.", "Espera un segundo."], respuesta: "Ejecuta el código cuando algo toca la pieza.",
          pistas: ["Touched es el evento de tocar.", "Connect dice qué hacer cuando ocurre."],
          explicacion: "Connect engancha una función al evento Touched.", correcto: "¡Eso es!", incorrecto: "Touched avisa cuando algo toca la pieza; Connect ejecuta lo que le digas." },
        { id: "m8-l4-e2", tipo: "huecos", competencia: "luau.evento", pregunta: "Completa para escuchar el evento Touched.",
          codigo: "puerta.Touched:____(function()\n  print(\"Abierta\")\nend)", opciones: ["Connect", "print", "new"], respuesta: "Connect",
          pistas: ["Es la palabra que engancha la función al evento.", "Empieza por C."],
          explicacion: "puerta.Touched:Connect(function() ... end).", correcto: "¡Eso es!", incorrecto: "Para escuchar un evento se usa Connect." },
        { id: "m8-l4-e3", tipo: "verdad", competencia: "luau.evento", pregunta: "¿Verdadero o falso? Connect sirve para decirle a un evento qué función ejecutar cuando ocurre.",
          opciones: ["Verdadero", "Falso"], respuesta: "Verdadero",
          pistas: ["Connect engancha la función.", "Sin Connect, el evento no llama a nadie."],
          explicacion: "Connect une el evento con la función que quieres ejecutar.", correcto: "¡Exacto!", incorrecto: "Connect sirve justo para eso: escuchar el evento." },
      ],
    },
    {
      id: "m8-l5", mundo: "m8", titulo: "Misión: la puerta que se abre al tocarla", objetivo: "Crear un objeto, configurarlo, colgarlo del mundo y escuchar su evento.",
      competencia: "luau.evento",
      guion: "¡Misión! Tienes que construir una puerta mágica en Roblox: aparece en el mundo, avisa cuando alguien la toca y se abre. Es tu primera mecánica de verdad con objetos y eventos. ¡Manos a la obra!",
      ejercicios: [
        { id: "m8-l5-e1", tipo: "lineas", competencia: "luau.evento", pregunta: "Ordena las líneas para una puerta que avisa al tocarla.",
          piezas: ["puerta.Touched:Connect(abrirPuerta)", "local puerta = Instance.new(\"Part\")", "end", "local function abrirPuerta(hit)", "  print(\"¡Abierta!\")", "puerta.Parent = game.Workspace"],
          respuesta: ["local puerta = Instance.new(\"Part\")", "puerta.Parent = game.Workspace", "local function abrirPuerta(hit)", "  print(\"¡Abierta!\")", "end", "puerta.Touched:Connect(abrirPuerta)"],
          pistas: ["Primero se crea la pieza y se mete en Workspace.", "La función va antes de Connect."],
          explicacion: "Crear la pieza, colocarla, definir la función y conectarla al evento.", correcto: "¡Bien pensado! La puerta está creada, colocada y conectada.", incorrecto: "Primero la pieza, luego la función y al final Connect." },
        { id: "m8-l5-e2", tipo: "predecir", competencia: "luau.propiedades", pregunta: "¿Qué se muestra?",
          codigo: `local pieza = Instance.new("Part")
pieza.Name = "Moneda"
pieza.Parent = game.Workspace
print(pieza.Name)`, opciones: ["Moneda", "Part", "Workspace"], respuesta: "Moneda",
          pistas: ["Name se cambió a Moneda.", "Parent no cambia el nombre."],
          explicacion: "La propiedad Name vale Moneda, así que se muestra Moneda.", correcto: "¡Eso es! La pieza ya se llama Moneda.", incorrecto: "Name se cambió a Moneda." },
        { id: "m8-l5-e3", tipo: "huecos", competencia: "luau.parent", pregunta: "Completa el hueco para colgar la puerta en el mundo.",
          codigo: `local puerta = Instance.new("Part")
puerta.____ = game.Workspace`, opciones: ["Parent", "Name", "Size"], respuesta: "Parent",
          pistas: ["Es la propiedad que dice de quién cuelga el objeto.", "Con workspace como valor, la pieza aparece en el mundo."],
          explicacion: "puerta.Parent = game.Workspace mete la puerta en el mundo para que se vea y se pueda tocar.", correcto: "¡Eso es! La puerta ya existe en el mundo.", incorrecto: "Parent es la propiedad que cuelga el objeto del mundo." },
        { id: "m8-l5-e4", tipo: "verdad", competencia: "luau.parent", pregunta: "¿Verdadero o falso? Un objeto sin Parent se ve en el juego.",
          opciones: ["Verdadero", "Falso"], respuesta: "Falso",
          pistas: ["Piensa en una pieza recién creada con Instance.new.", "Si no está colgada del mundo, no aparece."],
          explicacion: "Falso: un objeto sin Parent existe en memoria, pero no se ve en la partida.", correcto: "¡Cuidado con las trampas! Lo has visto: sin Parent no se ve.", incorrecto: "Es falso: sin Parent la pieza no aparece en el mundo." },
        { id: "m8-l5-e5", tipo: "predecir", competencia: "luau.evento", pregunta: "JEFE FINAL: la puerta guarda si está abierta. ¿Qué se muestra al ejecutar el programa?",
          codigo: `local abierta = false
local puerta = Instance.new("Part")
puerta.Touched:Connect(function(hit)
  abierta = true
  print("¡Entra!")
end)
print(abierta)`, opciones: ["false", "true", "¡Entra!"], respuesta: "false",
          pistas: ["La función de Connect no se ejecuta sola: espera a que alguien toque la puerta.", "print(abierta) está fuera de la función y nadie ha tocado nada todavía."],
          explicacion: "Connect guarda la función para cuando alguien toque la puerta. Al ejecutar el programa nadie la ha tocado, así que abierta sigue en false.", correcto: "¡JEFE SUPERADO! Entiendes cómo funcionan los eventos de verdad.", incorrecto: "El código de dentro de Connect solo corre al tocar la puerta: antes de eso, abierta es false." },
      ],
    },
  ],
  reto: {
    id: "m8-reto", mundo: "m8", titulo: "Reto del Mundo 8", objetivo: "Crear un objeto, configurarlo y escuchar su evento.",
    competencia: "luau.evento",
    guion: "Reto del Mundo 8: objetos que aparecen y reaccionan. Si lo sacas, el Mundo 8 es tuyo.",
    ejercicios: [
      { id: "m8-reto-e1", tipo: "opcion", competencia: "luau.instance", pregunta: "¿Qué línea crea una pieza nueva?",
        opciones: ["local pieza = Instance.new(\"Part\")", "pieza.Parent = workspace", "print(\"Part\")"], respuesta: "local pieza = Instance.new(\"Part\")",
        pistas: ["Instance.new crea objetos.", "Y luego hay que darle Parent para verla."],
        explicacion: "Instance.new(\"Part\") crea la pieza.", correcto: "¡Eso es!", incorrecto: "Para crearla se usa Instance.new(\"Part\")." },
      { id: "m8-reto-e2", tipo: "predecir", competencia: "luau.propiedades", pregunta: "¿Qué se muestra?",
        codigo: `local pieza = Instance.new("Part")
pieza.Transparency = 1
print(pieza.Transparency)`, opciones: ["1", "0", "false"], respuesta: "1",
        pistas: ["Transparency 1 significa transparente.", "Se guarda el número 1."],
        explicacion: "Transparency queda en 1, así que print muestra 1.", correcto: "¡Bien!", incorrecto: "Se guardó 1 en Transparency y print muestra 1." },
      { id: "m8-reto-e3", tipo: "escribir", competencia: "luau.parent", pregunta: "Escribe una línea que meta la pieza llamada puerta en workspace.",
        respuesta: ["puerta.Parent = workspace"],
        pistas: ["Usa puerta.Parent.", "workspace va sin comillas."],
        explicacion: "puerta.Parent = workspace.", correcto: "¡Reto conseguido! El Mundo 8 es tuyo.", incorrecto: "Debe ser puerta.Parent = workspace." },
    ],
  },
};
