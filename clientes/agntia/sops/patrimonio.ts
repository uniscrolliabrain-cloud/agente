// SOP_PATRIMONIO_V1 - recetas del patrimonio: leer carpetas, guardar lo hablado, repasar, juntar expedientes, guardar versiones y encargar trabajo al equipo.
//
// Usan las mismas operaciones que la pantalla y el chat (`patrimonio.*` y `archivos.*`),
// con los permisos del agente que las lleva. Lo que guardan nace como propuesta. Cada
// paso es opcional como en gestoría: si no se puede hacer, la receta sigue y el
// resultado guarda en «no_se_pudo» el motivo. Nunca se da por hecho.
import type { SOP } from "../../../packages/domain/src/sop.ts";
import { guardar, instruccion, receta, type RecetaEntrada, type RecetaSpec } from "./base.ts";

const category = "Patrimonio";
const paso = (id: string, title: string, capabilityId: string, input: Record<string, unknown> = {}, when?: string): Record<string, unknown> => ({ id, title, tool: "capability", required: false, ...(when ? { when } : {}), params: { capabilityId, input } });
const dato = (name: string, description: string, required = true): RecetaEntrada => ({ name, description, ...(required ? {} : { required: false }) });
const entrega = (titulo: string, de: string, decision: string, falta: string, mas: Record<string, unknown> = {}) =>
  guardar("entrega", titulo, "Lo que ha devuelto el patrimonio. Si hay algo en «no se pudo», ese paso no se hizo.", { resultado: `{{${de}}}`, no_se_pudo: `{{${de}.error}}`, falta, decision, ...mas });
const una = (spec: Omit<RecetaSpec, "category" | "alimentaA"> & { alimentaA?: string[] }): SOP => receta({ alimentaA: [], ...spec, category });

const REPASOS = [["documentos", "Revisar los documentos"], ["aprobacion", "Ver qué espera aprobación"], ["consistencia", "Buscar contradicciones"], ["faltan", "Ver qué falta"], ["permisos", "Revisar los permisos"], ["estructura", "Puntuar la estructura"], ["procedencia", "Comprobar las pruebas"]] as const;

export const patrimonioSops: SOP[] = [
  una({
    id: "repasar-proyecto", name: "Repasar un proyecto entero", assignedTo: "laia", alimentaA: ["guardar-version-patrimonio"],
    para: "recorrer un proyecto con los nueve repasos del patrimonio y dejar una lista de lo que hay que arreglar.", cuando: "antes de entregar, de publicar o de cerrar una etapa.",
    inputs: [dato("proyecto", "Dirección del proyecto, mesa o carpeta, como pieza:… o archivo:…"), dato("propuesta", "Una propuesta que evaluar", false), dato("repo", "Conjunto de ramas que comparar", false), dato("antes", "Rama o versión anterior", false), dato("despues", "Rama o versión nueva", false)],
    steps: [
      ...REPASOS.map(([proceso, titulo]) => paso(proceso, titulo, "patrimonio.repasar", { proceso, nudo: "{{input.proyecto}}" })),
      paso("propuesta", "Evaluar la propuesta", "patrimonio.repasar", { proceso: "propuesta", propuesta: "{{input.propuesta}}" }, "{{input.propuesta}}"),
      paso("versiones", "Comparar las versiones", "patrimonio.repasar", { proceso: "versiones", repo: "{{input.repo}}", a: "{{input.antes}}", b: "{{input.despues}}" }, "{{input.repo}}"),
      { id: "resumen", title: "Escribir qué hacer primero", tool: "llm_generate", params: { instruction: instruccion({
        papel: "Eres quien coordina el proyecto.", tarea: "Con los repasos, escribe qué hay que arreglar y en qué orden.", criterios: "Primero lo grave. Cada punto nombra la cosa concreta y el repaso del que sale. Si un repaso no se pudo hacer, dilo.",
        formato: "Lista numerada de diez puntos como mucho y, al final, los repasos que faltan.", limites: "No des por arreglado nada ni añadas problemas que no salgan en los repasos.",
        datos: [...REPASOS.map(([p]) => `${p}: {{${p}}}`), "propuesta: {{propuesta}}", "versiones: {{versiones}}"].join("\n") }) } },
      guardar("entrega", "Repaso del proyecto", "Qué hay que arreglar y en qué orden, con cada repaso entero.", { prioridades: "{{resumen}}", ...Object.fromEntries([...REPASOS.map(([p]) => p), "propuesta", "versiones"].map((p) => [p, `{{${p}}}`])), falta: "Los repasos que salgan como saltados no se han hecho.", decision: "Elegir qué se arregla primero." }),
    ],
  }),
  una({
    id: "guardar-lo-hablado", name: "Guardar lo importante de una conversación", assignedTo: "laia", para: "sacar de un chat o un archivo las ideas y decisiones, con la frase exacta.", cuando: "al acabar una conversación o una reunión importante.",
    inputs: [dato("origen", "Dirección del chat o archivo, como chat:… o archivo:…")],
    steps: [paso("sacar", "Sacar ideas y decisiones con su cita", "patrimonio.sacar_conocimiento", { nudo: "{{input.origen}}" }), entrega("Lo importante de la conversación", "sacar", "Aceptar o rechazar cada idea en Patrimonio, Sala, Conocimiento.", "Lo que no tenía frase exacta no se ha guardado.")],
  }),
  una({
    id: "guardar-idea", name: "Guardar una idea o decisión", assignedTo: "laia", para: "dejar escrita una idea, decisión, palabra o tarea en el patrimonio.", cuando: "cuando se decide o se aprende algo que no debe perderse.",
    inputs: [dato("clase", "idea, decision, concepto, tarea, riesgo, requisito, pregunta o hecho"), dato("nombre", "La idea en una frase"), dato("texto", "El detalle", false)],
    steps: [paso("crear", "Guardarla como propuesta", "patrimonio.crear", { clase: "{{input.clase}}", nombre: "{{input.nombre}}", texto: "{{input.texto}}" }), entrega("Idea guardada", "crear", "Aceptarla o rechazarla en Patrimonio.", "Si sale algo en «no se pudo», no está guardada.")],
  }),
  una({
    id: "leer-carpeta-entera", name: "Leer una carpeta entera", assignedTo: "laia", alimentaA: ["descubrir-en-patrimonio"], para: "leer de golpe los archivos de una carpeta, ver repetidos y proponer fichas e ideas.", cuando: "al traer muchos archivos de otro sitio.",
    inputs: [dato("carpeta", "Dirección de la carpeta, como drive:…"), dato("nombre", "Nombre del trabajo")],
    steps: [paso("lote", "Empezar a leer", "patrimonio.meter_archivos", { nombre: "{{input.nombre}}", carpeta: "{{input.carpeta}}" }), entrega("Carpeta en marcha", "lote", "Mirar los conflictos y aceptar las fichas en Patrimonio, Sala, Leer carpetas.", "La lectura sigue después de esta receta: empezada no es terminada.")],
  }),
  una({
    id: "expediente-de-cliente", name: "Preparar el expediente de un cliente", assignedTo: "marcos", para: "juntar todo lo que hay de un cliente en un expediente y en un mapa, sin copiar archivos.", cuando: "antes de una reunión, una oferta o un traspaso.",
    inputs: [dato("cliente", "Nombre del cliente"), dato("nombre", "Nombre del expediente")],
    steps: [
      paso("busca", "Buscar lo que hay", "patrimonio.buscar", { texto: "{{input.cliente}}", tope: "40" }), paso("expediente", "Montar el expediente", "patrimonio.expediente", { nombre: "{{input.nombre}}", clase: "expediente", forma: "dossier", pedido: "{{input.cliente}}" }), paso("mapa", "Hacer su mapa", "patrimonio.mapa_hacer", { nombre: "Mapa de {{input.cliente}}", pedido: "{{input.cliente}}" }),
      { id: "resumen", title: "Escribir la entrada", tool: "llm_generate", params: { instruction: instruccion({ papel: "Eres quien lleva la relación con el cliente.", tarea: "Resume en qué punto está el cliente {{input.cliente}} con lo encontrado.", criterios: "Cada dato sale de lo encontrado y dice de qué documento o conversación.", formato: "Situación, decisiones tomadas, qué falta y qué preguntar.", limites: "No uses datos de otros clientes ni completes huecos.", datos: "{{busca}}\n{{expediente}}" }) } },
      entrega("Expediente del cliente", "expediente", "Revisar el expediente y decidir quién lo puede ver.", "Lo que el resumen marca con FALTA_DATO.", { resumen: "{{resumen}}", mapa: "{{mapa}}" }),
    ],
  }),
  una({
    id: "guardar-version-patrimonio", name: "Guardar una versión de todo", assignedTo: "laia", para: "guardar juntos documentos, ideas, uniones y procedimientos con un nombre y su nota.", cuando: "cada mes y antes de un cambio grande.",
    inputs: [dato("nombre", "Nombre de la versión, por ejemplo Enero 2027")],
    steps: [paso("foto", "Guardar la versión con su nota", "patrimonio.foto", { nombre: "{{input.nombre}}", con_nota: "true" }), entrega("Versión del patrimonio", "foto", "Compararla con la anterior en Patrimonio, Sala, Versiones.", "Lo que el agente no puede ver no está dentro.")],
  }),
  una({
    id: "descubrir-en-patrimonio", name: "Descubrir repetidos, viejos y huecos", assignedTo: "laia", para: "encontrar lo que se parece, se repite, se contradice, está viejo o falta, sin cambiar nada.", cuando: "una vez por semana o después de meter muchos archivos.",
    steps: [paso("descubre", "Mirar todo el patrimonio", "patrimonio.descubrir"), entrega("Lo que ha descubierto Neo", "descubre", "Aceptar las uniones y ordenar lo repetido.", "Solo mira lo que este agente puede ver.")],
  }),
  una({
    id: "ordenar-archivos", name: "Crear, mover, renombrar o tirar archivos", assignedTo: "laia", para: "hacer en orden los cambios que se le dan en una lista, todos con vuelta atrás.", cuando: "cuando ya está decidido dónde va cada archivo.",
    inputs: [dato("pasos", "Lista de cambios en JSON, con el mismo formato que Drive")],
    steps: [paso("orden", "Hacer los cambios", "archivos.archivos_ordenar", { pasos: "{{input.pasos}}" }), entrega("Archivos ordenados", "orden", "Mirar en Drive que todo está en su sitio.", "Borrar para siempre no se puede desde aquí.")],
  }),
  una({
    id: "cinco-enfoques", name: "Pedir cinco enfoques y elegir", assignedTo: "laia", para: "que varios agentes hagan cada uno su versión entera de un encargo, con nota, para elegir entre las mejores.", cuando: "al empezar un proyecto, una empresa o una campaña.",
    inputs: [dato("pedido", "Qué se quiere, en una o varias frases")],
    steps: [paso("encargo", "Poner a trabajar a los agentes", "patrimonio.encargar", { pedido: "{{input.pedido}}", forma: "enfoques" }), entrega("Encargo de cinco enfoques", "encargo", "Elegir una versión en Patrimonio, Sala, Equipo.", "El equipo sigue después de esta receta: empezado no es terminado.")],
  }),
  una({
    id: "encargo-en-equipo", name: "Hacer un encargo entre varios", assignedTo: "laia", para: "que uno investigue, otros escriban, otro revise y otro lo junte en una sola propuesta.", cuando: "cuando hace falta un solo resultado bien revisado.",
    inputs: [dato("pedido", "Qué se quiere, en una o varias frases")],
    steps: [paso("encargo", "Repartir el trabajo", "patrimonio.encargar", { pedido: "{{input.pedido}}", forma: "equipo" }), entrega("Encargo en equipo", "encargo", "Aprobar o rechazar la propuesta en Patrimonio, Sala, Equipo.", "El equipo sigue después de esta receta: empezado no es terminado.")],
  }),
];
