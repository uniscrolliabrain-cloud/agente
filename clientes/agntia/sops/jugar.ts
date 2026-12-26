// Recetas del área: jugar (Gonzo, creación de videojuegos). Se reexportan desde clientes/agntia/sops.ts.
import { receta, instruccion, revision, guardar } from "./base.ts";
import type { SOP } from "../../../packages/domain/src/sop.ts";

const PAPEL = "Eres Gonzo, creador de videojuegos de la empresa.";
const LIMITES = "No digas que algo está hecho, probado o publicado si no consta. No uses nombres, arte ni marcas de otros juegos. Juegan menores: nada de azar de pago, presión para comprar ni petición de datos personales.";

const idearJuego = receta({
  id: "idear-juego",
  name: "Idear un juego",
  para: "Convierte una idea suelta en tres propuestas de juego que se puedan comparar y recomienda por cuál empezar.",
  cuando: "Cuando el fundador tiene una idea o quiere empezar un juego nuevo.",
  category: "Videojuegos",
  assignedTo: "lucas",
  alimentaA: ["preparar-prototipo"],
  inputs: [
    { name: "idea", description: "la idea de partida, con las palabras del fundador" },
    { name: "plataforma", description: "dónde se jugará; si no se da, Roblox", required: false },
  ],
  steps: [
    { id: "contexto", title: "Recordar lo ya hablado", tool: "recall_memory", params: { query: "Juego {{input.idea}} gustos y descartes del fundador" } },
    { id: "ideas", title: "Proponer tres juegos", tool: "llm_generate", params: { instruction: instruccion({
      papel: PAPEL,
      tarea: "Propón tres juegos distintos a partir de esta idea: {{input.idea}}. Una segura, una rara y una locura. Di cuál harías primero y por qué.",
      criterios: "De cada una: qué hace el jugador en los primeros 30 segundos, el bucle de cinco minutos, qué hace con un amigo, por qué volvería mañana y la prueba más pequeña que diría si es divertida.",
      formato: "Tres apartados cortos y una recomendación. Termina con DECISIÓN DEL FUNDADOR.",
      limites: LIMITES,
      datos: "Lo recordado: {{contexto}}. Plataforma: {{input.plataforma}}",
    }) } },
    revision("revisar", "Revisar las propuestas", "ideas", "Las tres deben ser distintas, caber en un prototipo pequeño y no copiar un juego conocido.", "contexto={{contexto}}"),
    guardar("guardar", "Ideas de juego", "Tres propuestas para que el fundador elija una", { propuestas: "{{revisar}}", idea: "{{input.idea}}", falta: "lo que indique la línea FALTA_DATO", decision: "elegir qué juego se prueba primero" }),
  ],
});

const prepararPrototipo = receta({
  id: "preparar-prototipo",
  name: "Preparar un prototipo",
  para: "Escribe el encargo de un prototipo pequeño que se pueda jugar: qué entra, qué se queda fuera, escenas, código, arte y sonido.",
  cuando: "Con un juego elegido y antes de escribir código.",
  category: "Videojuegos",
  assignedTo: "lucas",
  recibeDe: ["idear-juego"],
  alimentaA: ["probar-juego"],
  inputs: [
    { name: "juego", description: "nombre del juego elegido" },
    { name: "bucle", description: "qué se hace una y otra vez en cinco minutos" },
  ],
  steps: [
    { id: "contexto", title: "Recuperar la propuesta elegida", tool: "recall_memory", params: { query: "Ideas de juego {{input.juego}}" } },
    { id: "encargo", title: "Escribir el encargo", tool: "llm_generate", params: { instruction: instruccion({
      papel: PAPEL,
      tarea: "Escribe el encargo del prototipo de {{input.juego}}. El bucle es: {{input.bucle}}.",
      criterios: "Apartados: qué se podrá jugar, qué se deja fuera, escenas en orden, tareas de código, arte y sonido con lo que se necesita de cada una, recursos existentes y su licencia por comprobar, y qué tiene que pasar para darlo por bueno. Debe caber en un móvil.",
      formato: "Encargo por apartados con tareas numeradas y comprobables.",
      limites: `${LIMITES} No fijes fechas ni costes.`,
      datos: "Propuesta: {{contexto}}",
    }) } },
    revision("revisar", "Revisar el encargo", "encargo", "Cada tarea debe poder comprobarse. Lo que no haga falta para probar el bucle se quita.", "contexto={{contexto}}"),
    guardar("guardar", "Prototipo: {{input.juego}}", "Encargo pendiente del visto bueno del fundador", { encargo: "{{revisar}}", juego: "{{input.juego}}", falta: "lo que indique la línea FALTA_DATO del encargo", decision: "aprobar el prototipo antes de construirlo" }),
  ],
});

const probarJuego = receta({
  id: "probar-juego",
  name: "Aprender de una prueba",
  para: "Convierte lo que pasó en una partida de prueba en una decisión: qué se queda, qué se cambia y qué se tira.",
  cuando: "Después de que alguien haya jugado de verdad al prototipo.",
  category: "Videojuegos",
  assignedTo: "lucas",
  recibeDe: ["preparar-prototipo"],
  alimentaA: ["preparar-prototipo"],
  inputs: [
    { name: "juego", description: "nombre del juego" },
    { name: "observado", description: "qué hizo, dijo o abandonó quien jugó, sin datos personales" },
  ],
  steps: [
    { id: "contexto", title: "Recuperar qué se quería probar", tool: "recall_memory", params: { query: "Prototipo {{input.juego}}" } },
    { id: "lectura", title: "Leer la prueba", tool: "llm_generate", params: { instruction: instruccion({
      papel: PAPEL,
      tarea: "Lee esta prueba de {{input.juego}} y decide el siguiente paso: {{input.observado}}",
      criterios: "Separa lo que se vio de lo que supones. Di dónde se divirtió, dónde se aburrió o se perdió, qué se queda, qué se cambia, qué se tira y un solo cambio para la próxima prueba.",
      formato: "Cuatro apartados cortos y el siguiente cambio en una frase.",
      limites: `${LIMITES} Una partida no demuestra que guste a todos: dilo.`,
      datos: "Lo que se quería probar: {{contexto}}",
    }) } },
    revision("revisar", "Revisar la lectura", "lectura", "Toda conclusión debe apoyarse en algo observado o decir que es una suposición.", "contexto={{contexto}} observado={{input.observado}}"),
    guardar("guardar", "Prueba de juego: {{input.juego}}", "Qué se aprendió y el siguiente cambio", { lectura: "{{revisar}}", juego: "{{input.juego}}", falta: "lo que indique la línea FALTA_DATO", decision: "confirmar el siguiente cambio" }),
  ],
});

const usarMastermind = receta({
  id: "usar-mastermind",
  name: "Entrenar y dirigir el mastermind del gran mundo",
  para: "Prepara el entrenamiento para usar el mastermind del gran mundo: qué personajes tienen IA, qué capacidades MCP llevan, cómo se despiertan al acercarte y cómo manejarlo en modo autónomo o dirigido por una persona.",
  cuando: "Cuando el fundador quiere que los personajes del gran mundo hablen, ayuden o hagan cosas con IA, o pide aprender a usar el mastermind.",
  category: "Videojuegos",
  assignedTo: "lucas",
  alimentaA: [],
  inputs: [
    { name: "objetivo", description: "qué quieres que hagan los personajes o qué quieres aprender a usar" },
    { name: "modo", description: "autónomo (los personajes actúan solos) o humano (una persona los dirige)", required: false },
  ],
  steps: [
    { id: "contexto", title: "Recordar lo ya hablado", tool: "recall_memory", params: { query: "Mastermind gran mundo personajes MCP {{input.objetivo}}" } },
    { id: "entrenamiento", title: "Escribir el entrenamiento y las órdenes", tool: "llm_generate", params: { instruction: instruccion({
      papel: PAPEL,
      tarea: "Prepara un entrenamiento corto para usar el mastermind del gran mundo y tres órdenes de ejemplo para conseguir esto: {{input.objetivo}}. Modo: {{input.modo}}.",
      criterios: "Explica en pasos qué hace el mastermind: reparte la IA entre los personajes MCP que tienes cerca (a menos de 16 m), cada uno con su memoria, su conocimiento (RAG) y sus capacidades (pista, música, bailar, orientar, brillar). Si el modo es autónomo, los personajes deciden y actúan solos cada poco; si es humano, una persona elige al personaje y le da una orden o una capacidad. Incluye cómo crear un personaje MCP en el panel Construir y tres órdenes concretas. Aclara que lo que se dice en el mundo es conversación y no cambia reglas ni permisos.",
      formato: "Tres apartados cortos: Cómo funciona, Entrenamiento paso a paso y Órdenes de ejemplo. Termina con DECISIÓN DEL FUNDADOR.",
      limites: LIMITES,
      datos: "Lo recordado: {{contexto}}",
    }) } },
    revision("revisar", "Revisar el entrenamiento", "entrenamiento", "Los pasos deben poder seguirse en el juego sin jerga. Las capacidades son solo las cinco del mundo. No prometas funciones que no constan.", "contexto={{contexto}}"),
    guardar("guardar", "Mastermind del gran mundo: {{input.objetivo}}", "Entrenamiento para usar el mastermind en modo autónomo o dirigido por una persona", { entrenamiento: "{{revisar}}", objetivo: "{{input.objetivo}}", modo: "{{input.modo}}", falta: "lo que indique la línea FALTA_DATO", decision: "elegir si lo lleva el modo autónomo o lo maneja una persona" }),
  ],
});

export const jugarSops: SOP[] = [idearJuego, prepararPrototipo, probarJuego, usarMastermind];
