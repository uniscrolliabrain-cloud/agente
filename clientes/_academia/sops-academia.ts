// ACADEMY_SOPS_V1 - SOPs comunes de las academias agenticas del fundador
// (agntia-sevende y agntia-iadev). Cada academia las instancia con su marca,
// su profesion y sus profesionales; las propias van en su sops.ts.
//
// Mismas reglas que clientes/agntia/sops.ts:
//   - Solo herramientas del despliegue de fase 1 (sin computer ni skills).
//   - query_business con source "csv": lee los business-records del tenant.
//   - Nada sale hacia un tercero sin aprobacion: prepare_email / prepare_event
//     son propuestas; lo demas queda como borrador en la cola del equipo.
//   - Formacion, simulacion y encargo real se distinguen siempre. No se promete
//     empleo ni ingresos, no se condiciona la formacion al trabajo y no se usan
//     evaluaciones para decisiones laborales automaticas.

import { sopSchema, type SOP } from "../../packages/domain/src/sop.ts";

export interface AcademyConfig {
  /** Nombre visible: "Agntia SeVende". */
  brand: string;
  /** Como se llama a quien estudia en esta academia: "miembro" o "alumno". */
  learner: "miembro" | "alumno";
  /** Profesion que se ensena, en una frase. */
  profession: string;
  /** Profesionales que firman cada familia de SOPs. */
  owners: {
    coordination: string;
    community: string;
    teacher: string;
    operations: string;
    finance: string;
  };
}

const ACADEMY_RULES =
  "Distingue siempre formacion, simulacion y encargo real. No prometas empleo, ingresos ni " +
  "resultados. No inventes datos del alumno: si falta algo, dilo.";

export function academySops(config: AcademyConfig): SOP[] {
  const { brand, learner, profession, owners } = config;
  const Learner = learner === "miembro" ? "Miembro" : "Alumno";

  const welcome = sopSchema.parse({
    id: `bienvenida-${learner}`,
    name: `Bienvenida a un ${learner} nuevo`,
    description: `Prepara el email de bienvenida de ${brand} con el primer paso concreto segun su perfil.`,
    category: "Atencion",
    trigger: { type: "api", value: "" },
    allowedTools: ["recall_memory", "llm_generate", "prepare_email"],
    assignedTo: owners.coordination,
    steps: [
      {
        id: "contexto",
        title: "Recuperar lo que sabemos de la academia",
        tool: "recall_memory",
        params: { query: `${brand} membresia primer curso comunidad` },
      },
      {
        id: "email",
        title: "Escribir la bienvenida",
        tool: "llm_generate",
        params: {
          instruction:
            `Escribe la bienvenida de ${brand} a {{input.nombre}}, que viene con este objetivo: ` +
            "{{input.objetivo}} y este nivel: {{input.nivel}}. Maximo 150 palabras. Explica como " +
            "funciona cada leccion (video corto con una parte personalizada, practica interactiva y " +
            "entrevista breve con su profesor IA), recomienda UN primer curso y como entrar en la " +
            `comunidad. ${ACADEMY_RULES} Contexto: {{contexto}}`,
        },
      },
      {
        id: "enviar",
        title: "Preparar el envio",
        tool: "prepare_email",
        params: { to: ["{{input.email}}"], subject: `Bienvenido a ${brand}`, body: "{{email}}" },
      },
    ],
  });

  const answerLearner = sopSchema.parse({
    id: `responder-consulta-${learner}`,
    name: `Responder la consulta de un ${learner}`,
    description: "Prepara la respuesta a una duda de cuenta, curso o comunidad y marca si hay que escalarla.",
    category: "Atencion",
    trigger: { type: "api", value: "" },
    allowedTools: ["recall_memory", "llm_generate", "prepare_email"],
    assignedTo: owners.coordination,
    steps: [
      {
        id: "contexto",
        title: "Buscar la respuesta en el conocimiento de la academia",
        tool: "recall_memory",
        params: { query: "{{input.consulta}}" },
      },
      {
        id: "respuesta",
        title: "Redactar la respuesta",
        tool: "llm_generate",
        params: {
          instruction:
            `Consulta de {{input.nombre}} en ${brand}: {{input.consulta}}. Responde en maximo 120 ` +
            "palabras usando solo el contexto. Si la respuesta depende de dinero, condiciones de " +
            "trabajo, datos personales o algo que el contexto no cubre, no lo resuelvas: escribe " +
            `ESCALAR y por que. ${ACADEMY_RULES} Contexto: {{contexto}}`,
        },
      },
      {
        id: "enviar",
        title: "Preparar la respuesta",
        tool: "prepare_email",
        params: { to: ["{{input.email}}"], subject: "Sobre tu consulta", body: "{{respuesta}}" },
      },
    ],
  });

  const summary = sopSchema.parse({
    id: "resumen-academia",
    name: "Resumen semanal de la academia",
    description: "Cada lunes resume miembros, progreso, encargos y cuotas para el equipo, sin rellenar huecos.",
    category: "Direccion",
    trigger: { type: "cron", value: "weekly:mon:08:30" },
    allowedTools: ["query_business", "llm_generate", "save_artifact"],
    assignedTo: owners.coordination,
    steps: [
      {
        id: "datos",
        title: "Leer los registros de la academia",
        tool: "query_business",
        params: { source: "csv", query: "SELECT * FROM records" },
      },
      {
        id: "informe",
        title: "Redactar el resumen",
        tool: "llm_generate",
        params: {
          instruction:
            `Resume la semana de ${brand} con estos registros: altas y bajas de ${learner}s, ` +
            "cuotas cobradas y pendientes (separando cobrado de facturado), progreso por curso, " +
            "encargos reales abiertos y entregados, interesados nuevos. Si falta un dato, di que " +
            "falta; nunca lo pongas a cero. Termina con tres decisiones para el equipo. " +
            "Registros: {{datos}}",
        },
      },
      {
        id: "guardar",
        title: "Guardar el resumen",
        tool: "save_artifact",
        params: { kind: "report", title: `Resumen semanal ${brand}`, summary: "Para la reunion del lunes", data: { informe: "{{informe}}" } },
      },
    ],
  });

  const answerProspect = sopSchema.parse({
    id: "responder-interesado",
    name: "Responder a un interesado",
    description:
      "Prepara la respuesta a alguien que ha pedido informacion por un canal propio. No es prospeccion en frio.",
    category: "Captacion",
    trigger: { type: "api", value: "" },
    allowedTools: ["recall_memory", "llm_generate", "prepare_email"],
    assignedTo: owners.community,
    steps: [
      {
        id: "contexto",
        title: "Recuperar oferta y cursos",
        tool: "recall_memory",
        params: { query: `${brand} oferta precio cursos comunidad {{input.interes}}` },
      },
      {
        id: "email",
        title: "Redactar la respuesta",
        tool: "llm_generate",
        params: {
          instruction:
            `{{input.nombre}} ha pedido informacion sobre ${brand} por {{input.canal}} y le interesa ` +
            `{{input.interes}}. Explica en maximo 140 palabras que es aprender ${profession} aqui, ` +
            "como es una leccion y que incluye la membresia, con el precio del contexto. Una sola " +
            `pregunta al final. ${ACADEMY_RULES} Contexto: {{contexto}}`,
        },
      },
      {
        id: "enviar",
        title: "Preparar el envio",
        tool: "prepare_email",
        params: { to: ["{{input.email}}"], subject: `Lo que nos preguntaste sobre ${brand}`, body: "{{email}}" },
      },
    ],
  });

  const community = sopSchema.parse({
    id: "resumen-comunidad-semanal",
    name: "Resumen semanal de la comunidad",
    description: "Prepara la publicacion semanal de la comunidad: logros reales, retos y proxima sesion.",
    category: "Comunidad",
    trigger: { type: "cron", value: "weekly:fri:12:00" },
    allowedTools: ["query_business", "llm_generate", "save_artifact"],
    assignedTo: owners.community,
    steps: [
      {
        id: "datos",
        title: "Leer progreso y actividad",
        tool: "query_business",
        params: { source: "csv", query: "SELECT * FROM records WHERE type = 'progreso'" },
      },
      {
        id: "post",
        title: "Redactar la publicacion",
        tool: "llm_generate",
        params: {
          instruction:
            `Escribe la publicacion semanal de la comunidad de ${brand}: logros reales de la semana ` +
            "(sin nombres si no hay permiso), el reto de la semana que viene y una pregunta para " +
            "abrir conversacion. Maximo 180 palabras. No inventes logros. Datos: {{datos}}",
        },
      },
      {
        id: "guardar",
        title: "Dejar la publicacion lista para revisar",
        tool: "save_artifact",
        params: { kind: "report", title: "Publicacion semanal de la comunidad", summary: "Para revisar y publicar a mano", data: { post: "{{post}}" } },
      },
    ],
  });

  const lesson = sopSchema.parse({
    id: "preparar-leccion-personalizada",
    name: "Preparar la parte personalizada de una leccion",
    description:
      "Para una leccion y un alumno concretos, prepara el 5% personalizado del video, la practica " +
      "interactiva y el guion de la entrevista de dos minutos con el profesor IA.",
    category: "Formacion",
    trigger: { type: "api", value: "" },
    allowedTools: ["recall_memory", "llm_generate", "save_artifact"],
    assignedTo: owners.teacher,
    steps: [
      {
        id: "contexto",
        title: "Recuperar la leccion y el perfil del alumno",
        tool: "recall_memory",
        params: { query: "leccion {{input.leccion}} {{input.nombre}} {{input.objetivo}}" },
      },
      {
        id: "material",
        title: "Preparar las tres partes",
        tool: "llm_generate",
        params: {
          instruction:
            `Leccion de ${profession}: {{input.leccion}}. ${Learner}: {{input.nombre}}, objetivo ` +
            "{{input.objetivo}}, nivel {{input.nivel}}, sector o proyecto {{input.contexto}}.\n" +
            "1. Guion de 20-30 segundos para el final del video (la parte personalizada): conecta " +
            "la leccion con su objetivo y presenta la practica.\n" +
            "2. Practica interactiva: enunciado, que entrega, criterio de exito y una pista. Que sea " +
            "una simulacion, no un encargo real.\n" +
            "3. Guion de la entrevista de dos minutos: cuatro preguntas que comprueben comprension " +
            `y aplicacion, de menos a mas dificil. ${ACADEMY_RULES} Contexto: {{contexto}}`,
        },
      },
      {
        id: "guardar",
        title: "Guardar el material",
        tool: "save_artifact",
        params: {
          kind: "report",
          title: "Leccion {{input.leccion}} para {{input.nombre}}",
          summary: "Parte personalizada, practica y entrevista",
          data: { material: "{{material}}" },
        },
      },
    ],
  });

  const interview = sopSchema.parse({
    id: "feedback-entrevista-practica",
    name: "Feedback de practica y entrevista",
    description:
      "Con la entrega de la practica y la transcripcion de la entrevista, prepara un feedback con " +
      "evidencias. Sirve para aprender, no para decidir contrataciones.",
    category: "Formacion",
    trigger: { type: "api", value: "" },
    allowedTools: ["llm_generate", "save_artifact"],
    assignedTo: owners.teacher,
    steps: [
      {
        id: "feedback",
        title: "Redactar el feedback",
        tool: "llm_generate",
        params: {
          instruction:
            `Leccion {{input.leccion}} de ${profession}. Entrega de la practica: {{input.entrega}}. ` +
            "Transcripcion de la entrevista: {{input.transcripcion}}. Escribe al alumno: que ha " +
            "hecho bien (citando su entrega o sus palabras), uno o dos puntos a mejorar con un " +
            "ejemplo concreto, y el siguiente paso recomendado. Tono de profesor exigente y " +
            "carinoso. No pongas nota numerica ni compares con otros alumnos.",
        },
      },
      {
        id: "guardar",
        title: "Guardar el feedback",
        tool: "save_artifact",
        params: {
          kind: "report",
          title: "Feedback {{input.leccion}}: {{input.nombre}}",
          summary: "Para revisar antes de enviarlo",
          data: { feedback: "{{feedback}}" },
        },
      },
    ],
  });

  const assignment = sopSchema.parse({
    id: "proponer-encargo-supervisado",
    name: "Proponer un encargo real supervisado",
    description:
      "Con un encargo real ya aprobado por la direccion y la evidencia de trabajos supervisados, " +
      "propone quien podria hacerlo, con que supervision y en que condiciones. Decide una persona.",
    category: "Operaciones",
    trigger: { type: "api", value: "" },
    allowedTools: ["recall_memory", "llm_generate", "save_artifact"],
    assignedTo: owners.operations,
    steps: [
      {
        id: "contexto",
        title: "Recuperar encargo y evidencias",
        tool: "recall_memory",
        params: { query: "encargo {{input.encargo}} evidencias trabajos supervisados {{input.competencia}}" },
      },
      {
        id: "propuesta",
        title: "Preparar la propuesta",
        tool: "llm_generate",
        params: {
          instruction:
            "Encargo real: {{input.encargo}} (competencia {{input.competencia}}). Con las evidencias " +
            "del contexto, propone hasta tres profesionales posibles, cada uno con la evidencia " +
            "concreta que lo respalda y lo que falta comprobar. Para el encargo: alcance, permisos " +
            "minimos, quien supervisa, criterio de calidad, entrega y que condiciones economicas y " +
            "juridicas hay que acordar (no las inventes). Recuerda que participar es voluntario y " +
            "que la decision la toma una persona del equipo. Contexto: {{contexto}}",
        },
      },
      {
        id: "guardar",
        title: "Guardar la propuesta",
        tool: "save_artifact",
        params: {
          kind: "report",
          title: "Propuesta de encargo: {{input.encargo}}",
          summary: "Pendiente de decision de la direccion",
          data: { propuesta: "{{propuesta}}" },
        },
      },
    ],
  });

  const dues = sopSchema.parse({
    id: "recordar-cuota-pendiente",
    name: "Recordar cuota pendiente",
    description: "Prepara un aviso amable de cuota pendiente con la cifra exacta y como pagar o darse de baja.",
    category: "Cobros",
    trigger: { type: "api", value: "" },
    allowedTools: ["query_business", "llm_generate", "prepare_email"],
    assignedTo: owners.finance,
    steps: [
      {
        id: "pendientes",
        title: "Cuotas pendientes",
        tool: "query_business",
        params: { source: "csv", query: "SELECT * FROM records WHERE type = 'cuota'" },
      },
      {
        id: "mensaje",
        title: "Redactar el aviso",
        tool: "llm_generate",
        params: {
          instruction:
            `De la lista, toma solo la cuota de {{input.nombre}} con status 'pendiente'. Escribe un ` +
            "aviso de maximo 80 palabras con el importe y el mes exactos de la lista, como pagar y " +
            "como darse de baja si ya no quiere seguir. Sin presion ni amenazas. Si no hay cuota " +
            "pendiente, dilo. Lista: {{pendientes}}",
        },
      },
      {
        id: "enviar",
        title: "Preparar el email",
        tool: "prepare_email",
        params: { to: ["{{input.email}}"], subject: `Tu cuota de ${brand}`, body: "{{mensaje}}" },
      },
    ],
  });

  const monthly = sopSchema.parse({
    id: "cuadre-mensual-academia",
    name: "Cuadre mensual de cuotas y encargos",
    description: "El dia 1 cuadra cuotas cobradas y pendientes y lo pagado o por pagar a profesionales.",
    category: "Finanzas",
    trigger: { type: "cron", value: "monthly:1:08:00" },
    allowedTools: ["query_business", "llm_generate", "save_artifact"],
    assignedTo: owners.finance,
    steps: [
      {
        id: "datos",
        title: "Leer cuotas y encargos",
        tool: "query_business",
        params: { source: "csv", query: "SELECT * FROM records" },
      },
      {
        id: "cuadre",
        title: "Cuadrar el mes",
        tool: "llm_generate",
        params: {
          instruction:
            "Con los registros de type 'cuota' y 'encargo': cobrado, pendiente y vencido de cuotas; " +
            "importe pagado y por pagar a profesionales por encargos entregados; diferencias que " +
            "haya que revisar. Una moneda por linea, sin sumar monedas distintas. Si falta un dato, " +
            "dilo. Registros: {{datos}}",
        },
      },
      {
        id: "guardar",
        title: "Guardar el cuadre",
        tool: "save_artifact",
        params: { kind: "report", title: `Cuadre mensual ${brand}`, summary: "Cuotas y encargos", data: { cuadre: "{{cuadre}}" } },
      },
    ],
  });

  return [welcome, answerLearner, summary, answerProspect, community, lesson, interview, assignment, dues, monthly];
}

/** Schema de negocio comun de las academias: lo leen las SOPs y los workspaces. */
export function academySchema(learnerLabel: string) {
  return {
    entities: [
      {
        type: "interesado",
        label: "Interesado",
        fields: [
          { name: "name", label: "Nombre", type: "string", required: true },
          { name: "email", label: "Email", type: "string", required: false },
          { name: "channel", label: "Canal", type: "string", required: false },
          { name: "interest", label: "Interes", type: "string", required: false },
          { name: "contact_basis", label: "Base legal del contacto", type: "string", required: false },
          { name: "status", label: "Estado", type: "string", required: false },
        ],
      },
      {
        type: "alumno",
        label: learnerLabel,
        fields: [
          { name: "name", label: "Nombre", type: "string", required: true },
          { name: "email", label: "Email", type: "string", required: false },
          { name: "goal", label: "Objetivo", type: "string", required: false },
          { name: "level", label: "Nivel", type: "string", required: false },
          { name: "status", label: "Estado", type: "string", required: false },
          { name: "since", label: "Desde", type: "string", required: false },
        ],
      },
      {
        type: "curso",
        label: "Curso",
        fields: [
          { name: "name", label: "Curso", type: "string", required: true },
          { name: "teacher", label: "Profesor IA", type: "string", required: false },
          { name: "lessons", label: "Lecciones", type: "number", required: false },
          { name: "status", label: "Estado", type: "string", required: false },
        ],
      },
      {
        type: "progreso",
        label: "Progreso",
        fields: [
          { name: "alumno_id", label: learnerLabel, type: "string", required: true },
          { name: "curso_id", label: "Curso", type: "string", required: true },
          { name: "lesson", label: "Leccion", type: "string", required: false },
          { name: "stage", label: "Parte (video, practica, entrevista)", type: "string", required: false },
          { name: "status", label: "Estado", type: "string", required: false },
        ],
      },
      {
        type: "encargo",
        label: "Encargo real",
        fields: [
          { name: "name", label: "Encargo", type: "string", required: true },
          { name: "client", label: "Cliente", type: "string", required: false },
          { name: "competence", label: "Competencia", type: "string", required: false },
          { name: "assignee", label: "Profesional", type: "string", required: false },
          { name: "supervisor", label: "Supervisa", type: "string", required: false },
          { name: "amount", label: "Importe", type: "number", required: false },
          { name: "status", label: "Estado", type: "string", required: false },
        ],
      },
      {
        type: "cuota",
        label: "Cuota",
        fields: [
          { name: "alumno_id", label: learnerLabel, type: "string", required: true },
          { name: "amount", label: "Importe", type: "number", required: true },
          { name: "month", label: "Mes", type: "string", required: false },
          { name: "status", label: "Estado", type: "string", required: false },
        ],
      },
    ],
    relations: [
      { type: "se_convierte_en", label: "Se convierte en", fromType: "interesado", toType: "alumno", cardinality: "one-to-one" },
      { type: "cursa", label: "Cursa", fromType: "alumno", toType: "progreso", cardinality: "one-to-many" },
      { type: "de_curso", label: "De curso", fromType: "curso", toType: "progreso", cardinality: "one-to-many" },
      { type: "paga", label: "Paga", fromType: "alumno", toType: "cuota", cardinality: "one-to-many" },
      { type: "realiza", label: "Realiza", fromType: "alumno", toType: "encargo", cardinality: "one-to-many" },
    ],
  };
}
