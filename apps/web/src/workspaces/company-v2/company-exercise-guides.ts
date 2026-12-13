// Editorial starter content. Questions are editable suggestions, never business facts.
export type ExerciseGuide = { intro:string; questions:readonly string[] };
export const exerciseGuides: Readonly<Record<string,ExerciseGuide>> = {
  "informacion-01": {
    "intro": "Localiza dónde está la información que ya utiliza tu empresa. Empieza por lo que existe, no por comprar herramientas.",
    "questions": [
      "¿Qué aplicaciones, archivos, correos, reuniones y papeles contienen información?",
      "¿Quién conoce cada fuente y quién puede consultarla?",
      "Anota enlace o ubicación, fecha y qué información falta."
    ]
  },
  "informacion-02": {
    "intro": "Haz un inventario de las aplicaciones que utilizáis y de los datos que conviene reunir.",
    "questions": [
      "¿Qué cuenta, titular, función y datos tiene cada aplicación?",
      "¿Está conectada y autorizada, se puede conectar o requiere trabajo manual?",
      "Utiliza el chat para preparar conexiones mediante OAuth, Composio, API, SDK o MCP cuando estén disponibles. No pegues contraseñas ni claves."
    ]
  },
  "informacion-03": {
    "intro": "Reúne los documentos que explican cómo funciona la empresa y dónde encontrar sus originales.",
    "questions": [
      "¿Dónde están los contratos, hojas, presupuestos, facturas, manuales y presentaciones?",
      "¿Cuál es la versión vigente y quién la revisa?",
      "Anota enlaces o referencias; si hay contradicciones, indica qué queda por confirmar."
    ]
  },
  "informacion-04": {
    "intro": "Recoge lo que las personas saben y todavía no está escrito. Puedes pedir a LAIA que te ayude a preparar una entrevista.",
    "questions": [
      "¿Qué saben el propietario, empleados y accionistas sobre la empresa?",
      "¿Qué hacen realmente, qué problemas encuentran y qué mejorarían?",
      "Con permiso, conserva la referencia de la entrevista y revisa el resumen con la persona."
    ]
  },
  "informacion-05": {
    "intro": "Reúne las fotografías, escaneados, vídeos y grabaciones de pantalla tipo Loom que explican el negocio.",
    "questions": [
      "¿Qué documentos físicos, instalaciones o tareas conviene fotografiar o grabar?",
      "¿Quién puede explicar el proceso y autorizar la grabación?",
      "Anota la ubicación del original, qué muestra, qué se ha entendido y qué queda por revisar."
    ]
  },
  "informacion-06": {
    "intro": "Cuenta cómo ha evolucionado la empresa desde su inicio hasta hoy.",
    "questions": [
      "¿Cuándo nació, por qué y qué hitos cambiaron su rumbo?",
      "¿Qué productos, personas, clientes o decisiones marcaron etapas?",
      "Ordena los hechos por fecha y enlaza evidencias cuando existan."
    ]
  },
  "informacion-07": {
    "intro": "Conserva las decisiones importantes para aprender de ellas y no empezar de cero cada vez.",
    "questions": [
      "¿Qué decidimos, cuándo, quién y por qué?",
      "¿Qué alternativas había y qué ocurrió después?",
      "Distingue lo que sabemos de lo que suponemos y anota el aprendizaje."
    ]
  },
  "informacion-08": {
    "intro": "Identifica lo que aún no sabemos y cómo conseguirlo sin duplicar trabajo.",
    "questions": [
      "¿Qué información está ausente, anticuada o en conflicto?",
      "¿Quién puede aclararla y qué fuente ayudaría?",
      "Ordena los pendientes por importancia y próxima revisión."
    ]
  },
  "identidad-01": {
    "intro": "Resume tu empresa en una página que cualquiera pueda entender.",
    "questions": [
      "¿Quiénes somos, qué hacemos, para quién y qué problema resolvemos?",
      "¿Qué productos o servicios ofrecemos y qué nos distingue?",
      "Añade cómo contactarnos y una prueba real de nuestro valor si existe."
    ]
  },
  "identidad-02": {
    "intro": "Explica por qué existe tu empresa, más allá de vender.",
    "questions": [
      "¿A quién ayudamos y qué mejora queremos aportar?",
      "¿Qué necesidad nos mueve a trabajar cada día?",
      "Redacta una frase clara que el equipo pueda recordar."
    ]
  },
  "identidad-03": {
    "intro": "Describe la empresa que quieres llegar a ser.",
    "questions": [
      "¿Cómo quieres que sea dentro de unos años?",
      "¿Qué impacto, tipo de clientes y manera de trabajar te gustaría alcanzar?",
      "Separa la aspiración de los resultados que ya has conseguido."
    ]
  },
  "identidad-04": {
    "intro": "Elige los principios que orientan las decisiones de tu empresa.",
    "questions": [
      "¿Qué comportamientos queremos repetir y cuáles no aceptamos?",
      "¿Qué hacemos cuando dos valores entran en conflicto?",
      "Explica cada valor con un comportamiento observable."
    ]
  },
  "identidad-05": {
    "intro": "Describe cómo es trabajar aquí y cómo quieres que sea.",
    "questions": [
      "¿Cómo nos comunicamos, aprendemos, resolvemos errores y tratamos a clientes?",
      "¿Qué costumbres actuales merece la pena conservar o cambiar?",
      "Anota ejemplos cotidianos, no solo palabras bonitas."
    ]
  },
  "identidad-06": {
    "intro": "Construye la guía y el manual de marca que el equipo podrá consultar y aplicar.",
    "questions": [
      "¿Qué logo, colores, tipografías, fotografías, tono y mensajes utilizamos?",
      "¿Cómo se aplican en web, redes, documentos, uniformes o material comercial?",
      "Incluye referencias a activos originales, usos correctos e incorrectos y decisiones pendientes."
    ]
  },
  "identidad-07": {
    "intro": "Haz el mapa de tu presencia digital y decide qué necesita actualizarse.",
    "questions": [
      "¿Qué web, correo profesional, Google Maps, directorios, redes y plataformas sectoriales tenemos?",
      "¿Son coherentes nombre, dirección, teléfono, horarios, servicios, fotos y enlaces?",
      "Anota URL, titular, estado, reseñas, SEO, relevancia y última revisión; distingue presencia de conexión técnica."
    ]
  },
  "identidad-08": {
    "intro": "Prepara la puesta a punto de tu identidad y presencia digital, con mantenimiento continuo.",
    "questions": [
      "Revisa imagen de marca, web, Google Maps, directorios, redes, fotografías, reputación, correo, contenido comercial y mantenimiento.",
      "Ordena correcciones, altas y verificaciones por prioridad; prepara textos, imágenes, campos y enlaces para cada cuenta pertinente.",
      "Planifica dos informes semanales y una sesión humana semanal con tareas listas si no hay API. No publiques, abras cuentas ni contrates planes sin autorización."
    ]
  },
  "objetivos-01": {
    "intro": "Recoge las ideas y decide hacia dónde merece la pena orientar la empresa.",
    "questions": [
      "¿Qué oportunidades, problemas e hipótesis queremos explorar?",
      "¿Qué encaja con nuestra misión y qué podemos comprobar primero?",
      "Distingue una idea de una decisión y anota el siguiente experimento."
    ]
  },
  "objetivos-02": {
    "intro": "Escribe un plan de negocio vivo que puedas revisar cuando aprendas algo nuevo.",
    "questions": [
      "¿Qué vendemos, a quién, por qué nos eligen y cómo llegan los clientes?",
      "¿Cómo ingresamos dinero, qué costes tenemos y qué recursos necesitamos?",
      "Describe mercado, competencia, estrategia comercial, presupuesto, riesgos, proyectos y escenarios; distingue datos de hipótesis."
    ]
  },
  "objetivos-03": {
    "intro": "Decide qué merece realmente la pena conseguir esta semana.",
    "questions": [
      "¿Qué entregables o resultados acercan al objetivo mensual?",
      "¿Quién se ocupa, para qué día y cómo sabremos que terminó?",
      "Anota prioridades, tiempo disponible y bloqueos."
    ]
  },
  "objetivos-04": {
    "intro": "Define los resultados del próximo mes y cómo vas a comprobarlos.",
    "questions": [
      "¿Qué objetivo trimestral queremos avanzar?",
      "¿Qué acciones, responsables, fechas y recursos necesitamos?",
      "Revisa al final del mes lo conseguido y lo que cambia."
    ]
  },
  "objetivos-05": {
    "intro": "Organiza el próximo trimestre sin perder flexibilidad.",
    "questions": [
      "¿Qué queremos conseguir en tres meses y qué proyectos lo hacen posible?",
      "¿Qué indicadores, responsables y presupuesto usaremos?",
      "Divide el avance en hitos mensuales y fija una revisión trimestral."
    ]
  },
  "objetivos-06": {
    "intro": "Define los principales resultados que buscas durante el próximo año.",
    "questions": [
      "¿Qué cambio esperamos en clientes, oferta, equipo, ingresos o impacto?",
      "¿Qué prioridades trimestrales, recursos y riesgos condicionan el plan?",
      "Especifica criterios de éxito sin convertir previsiones en hechos."
    ]
  },
  "objetivos-07": {
    "intro": "Dibuja una dirección empresarial a cinco años, sin exigir precisión falsa.",
    "questions": [
      "¿Qué tamaño, mercados, capacidades y posición queremos alcanzar?",
      "¿Qué inversiones, aprendizajes o alianzas podrían hacerlo posible?",
      "Anota escenarios y señales que harían revisar la dirección."
    ]
  },
  "objetivos-08": {
    "intro": "Imagina qué empresa quieres haber construido dentro de diez años.",
    "questions": [
      "¿Qué legado, impacto y forma de trabajar nos gustaría tener?",
      "¿Qué principios no queremos perder aunque cambie la tecnología o el mercado?",
      "Escribe una orientación abierta que pueda evolucionar."
    ]
  },
  "relaciones-01": {
    "intro": "Reúne una lista útil de clientes actuales, con referencias a su información real.",
    "questions": [
      "¿Quién es el cliente, qué compra y quién es su contacto autorizado?",
      "¿Qué conversaciones, contratos, servicios y compromisos tenemos?",
      "Anota fuente y responsable; evita duplicar fichas y no confundas contacto con permiso comercial."
    ]
  },
  "relaciones-02": {
    "intro": "Conoce las oportunidades nuevas y las relaciones que se han enfriado.",
    "questions": [
      "¿Qué clientes potenciales y antiguos tenemos y de dónde proceden?",
      "¿Qué necesitan, por qué no compraron o dejaron de hacerlo?",
      "Indica última conversación, siguiente paso y si existe autorización para contactar."
    ]
  },
  "relaciones-03": {
    "intro": "Identifica quién nos suministra materiales, servicios o tecnología.",
    "questions": [
      "¿Qué aporta cada proveedor, a qué coste y con qué condiciones?",
      "¿Quién es el contacto, qué plazos y dependencias existen?",
      "Anota alternativas, incidencias, contratos y revisiones pendientes."
    ]
  },
  "relaciones-04": {
    "intro": "Documenta las personas y organizaciones que participan en la propiedad o dirección.",
    "questions": [
      "¿Quiénes son los socios y accionistas y cuál es su relación con la empresa?",
      "¿Qué aportaciones, acuerdos, responsabilidades o decisiones les corresponden?",
      "Remite a documentos autorizados; no publiques datos privados ni inventes porcentajes."
    ]
  },
  "relaciones-05": {
    "intro": "Describe las colaboraciones que ayudan a que el negocio funcione y crezca.",
    "questions": [
      "¿Qué colaboradores, distribuidores, agencias o partners tenemos?",
      "¿Qué aporta cada parte, cómo se remunera y qué compromisos existen?",
      "Anota canales, acuerdos, oportunidades y quién mantiene la relación."
    ]
  },
  "relaciones-06": {
    "intro": "Entiende las alternativas que tienen tus clientes, sin copiar ni inventar información.",
    "questions": [
      "¿Con quién competimos y qué otras soluciones existen?",
      "¿Qué ofrecen, a qué público y qué podemos aprender de fuentes públicas?",
      "Anota evidencias, diferencias y oportunidades de posicionamiento."
    ]
  },
  "relaciones-07": {
    "intro": "Haz visibles las relaciones con el entorno de la empresa.",
    "questions": [
      "¿Con qué administraciones, bancos, asociaciones, instituciones o comunidades tratamos?",
      "¿Qué servicios, obligaciones, oportunidades o contactos existen?",
      "Anota fuentes oficiales, responsables y fechas relevantes."
    ]
  },
  "relaciones-08": {
    "intro": "Conserva el contexto de cada relación para que el equipo no pierda compromisos.",
    "questions": [
      "¿Qué se acordó, cuándo, con quién y qué queda pendiente?",
      "¿Qué documentos, reuniones, facturas o propuestas respaldan el acuerdo?",
      "Registra responsable, fecha y siguiente revisión; distingue compromiso de intención."
    ]
  },
  "equipo-01": {
    "intro": "Conoce quién forma parte del equipo y qué aporta.",
    "questions": [
      "¿Quién trabaja aquí, en qué puesto y con quién colabora?",
      "¿Qué experiencia, funciones, horario y necesidades de formación tiene?",
      "Mantén solo datos profesionales necesarios y respeta los permisos de acceso."
    ]
  },
  "equipo-02": {
    "intro": "Dibuja cómo se organiza realmente la empresa.",
    "questions": [
      "¿Qué áreas existen y quién responde por cada una?",
      "¿A quién reporta cada puesto y cómo colaboran los departamentos?",
      "Describe vacantes, funciones compartidas y diferencias entre organización actual y deseada."
    ]
  },
  "equipo-03": {
    "intro": "Define los puestos de trabajo, independientemente de quién los ocupe hoy.",
    "questions": [
      "¿Para qué existe cada puesto y qué resultados se esperan?",
      "¿Qué tareas, herramientas, habilidades y procedimientos necesita?",
      "Anota responsable directo, límites y criterios de buen trabajo."
    ]
  },
  "equipo-04": {
    "intro": "Aclara quién se encarga de cada cosa y qué puede decidir.",
    "questions": [
      "¿Quién realiza, revisa y aprueba cada actividad importante?",
      "¿Qué permisos necesita y cuándo debe consultar a otra persona?",
      "Anota sustituciones y escalado; describir un permiso no lo concede."
    ]
  },
  "equipo-05": {
    "intro": "Describe qué agentes digitales ayudarían al equipo y con qué límites.",
    "questions": [
      "¿Qué trabajo puede preparar o asistir cada agente?",
      "¿Con qué personas, fuentes y procedimientos colaboraría?",
      "Separa función propuesta de capacidad instalada, autorización y ejecución real."
    ]
  },
  "equipo-06": {
    "intro": "Prepara una bienvenida útil para alguien que empieza a trabajar aquí.",
    "questions": [
      "¿Qué debe conocer sobre cultura, equipo, puesto, herramientas y seguridad?",
      "¿Qué documentos, prácticas y personas de referencia necesita?",
      "Ordena los primeros pasos y define cómo comprobar comprensión sin exponer datos innecesarios."
    ]
  },
  "equipo-07": {
    "intro": "Prepara formación práctica sobre las herramientas, SOPs e IA que utiliza cada puesto.",
    "questions": [
      "¿Qué necesita aprender cada persona y qué ejemplos reales podemos enseñar?",
      "¿Qué vídeos, demostraciones, procedimientos y ejercicios sirven de apoyo?",
      "Anota práctica, dudas, revisión humana y actualización cuando cambia el procedimiento."
    ]
  },
  "equipo-08": {
    "intro": "Enseña al equipo qué indicadores usa la empresa y cómo interpretarlos.",
    "questions": [
      "¿Qué KPIs corresponden a cada puesto, cómo se calculan y de dónde salen?",
      "¿Qué significa un resultado bueno o malo y qué acciones son apropiadas?",
      "Prepara ejercicios con ejemplos identificados y comprueba comprensión."
    ]
  },
  "procesos-01": {
    "intro": "Describe cómo se trabaja de verdad, antes de intentar automatizar nada.",
    "questions": [
      "¿Qué tareas se repiten y cómo empiezan y terminan?",
      "¿Quién participa, qué herramientas usa y qué excepciones encuentra?",
      "Recoge ejemplos, entrevistas y vídeos; separa práctica actual de mejora deseada."
    ]
  },
  "procesos-02": {
    "intro": "Diseña una manera respetuosa y repetible de encontrar nuevos clientes.",
    "questions": [
      "¿Qué perfil buscamos y qué necesidades podemos resolver?",
      "¿Qué canales, fuentes públicas, auditorías y mensajes utilizamos?",
      "Describe selección, propuesta, seguimiento, autorización de contacto y revisión de resultados."
    ]
  },
  "procesos-03": {
    "intro": "Escribe nuestra estrategia de marketing y cómo la llevamos a la práctica.",
    "questions": [
      "¿A qué público nos dirigimos, qué mensaje y oferta queremos transmitir?",
      "¿Qué canales, contenidos, campañas, presupuesto y calendario usamos?",
      "Define responsables, indicadores, pruebas y revisión; no confundas publicar mucho con generar demanda."
    ]
  },
  "procesos-04": {
    "intro": "Documenta el proceso comercial y los guiones que ayudan a conversar con clientes.",
    "questions": [
      "¿Cómo pasamos de una oportunidad a una reunión, propuesta y venta?",
      "¿Qué preguntas, objeciones, respuestas y seguimientos son habituales?",
      "Escribe scripts y plantillas revisables, condiciones y límites; nunca prometas resultados sin respaldo."
    ]
  },
  "procesos-05": {
    "intro": "Describe cómo atendemos a clientes antes, durante y después de la compra.",
    "questions": [
      "¿Por qué canales llegan consultas, reservas, incidencias o reclamaciones?",
      "¿Quién responde, en qué plazo y cuándo se deriva?",
      "Define resolución, confirmación, seguimiento y ejemplos de trato adecuado."
    ]
  },
  "procesos-06": {
    "intro": "Explica cómo entregamos nuestros productos o prestamos servicios.",
    "questions": [
      "¿Qué entradas, recursos, responsables y pasos requiere cada entrega?",
      "¿Cómo comprobamos calidad, plazos y conformidad con lo acordado?",
      "Anota excepciones, evidencias, devoluciones y mejoras."
    ]
  },
  "procesos-07": {
    "intro": "Recoge las tareas administrativas que sostienen el negocio.",
    "questions": [
      "¿Cómo gestionamos compras, facturas, cobros, pagos, archivos y obligaciones?",
      "¿Quién revisa, qué fechas importan y qué herramientas se utilizan?",
      "Describe cómo se resuelven errores, qué se guarda y cuándo hay que consultar."
    ]
  },
  "procesos-08": {
    "intro": "Escribe los procedimientos estándar (SOPs) y protocolos que permiten trabajar bien y con seguridad.",
    "questions": [
      "Para cada SOP: propósito, cuándo se usa, responsable, entradas, herramientas, pasos, resultado esperado y excepciones.",
      "Incluye comprobaciones de calidad, seguridad, privacidad, continuidad y evidencias; revisa con quien realiza el trabajo.",
      "Distingue procedimiento actual, mejora y propuesta de automatización. Este documento no activa operaciones."
    ]
  },
  "recursos-01": {
    "intro": "Describe los productos que ofrece la empresa.",
    "questions": [
      "¿Qué producto vendemos, a quién, con qué características, precio y coste?",
      "¿Qué variantes, disponibilidad, proveedor y condiciones aplican?",
      "Anota referencias, garantías y cambios pendientes."
    ]
  },
  "recursos-02": {
    "intro": "Describe los servicios que prestamos y lo que incluye cada uno.",
    "questions": [
      "¿Qué necesidad resuelve, qué entregamos y a qué cliente?",
      "¿Qué precio, alcance, duración, recursos y límites tiene?",
      "Añade condiciones, ejemplos de entregables y responsable."
    ]
  },
  "recursos-03": {
    "intro": "Ordena la información financiera que necesitas para entender el negocio.",
    "questions": [
      "¿Cuáles son las fuentes de facturación, ingresos, gastos, cobros y pagos?",
      "¿Cómo conocemos tesorería, deudas, márgenes y rentabilidad?",
      "Distingue previsto y real, periodo y moneda; enlaza fuentes autorizadas en vez de copiar datos sensibles sin necesidad."
    ]
  },
  "recursos-04": {
    "intro": "Registra los materiales y existencias que necesita la empresa.",
    "questions": [
      "¿Qué tenemos, en qué cantidad, unidad y ubicación?",
      "¿Qué cuesta, quién lo suministra y cuándo hay que reponer?",
      "Anota inventario mínimo, estado, pérdidas y última comprobación."
    ]
  },
  "recursos-05": {
    "intro": "Describe los espacios, maquinaria y equipos físicos disponibles.",
    "questions": [
      "¿Qué instalaciones y equipos tenemos, para qué sirven y quién los usa?",
      "¿Qué capacidad, coste, riesgos y mantenimiento tienen?",
      "Registra ubicación, permisos, revisiones y alternativas si fallan."
    ]
  },
  "recursos-06": {
    "intro": "Organiza el inventario de tecnología y cuentas de la empresa.",
    "questions": [
      "¿Qué herramientas, licencias, dominios, dispositivos, servicios de IA y cuentas utilizamos?",
      "¿Quién es titular, cuánto cuesta, qué acceso y conexión autorizada existe?",
      "Anota renovaciones, copias, mantenimiento y alternativas manuales; nunca incluyas contraseñas o claves."
    ]
  },
  "recursos-07": {
    "intro": "Reúne los contratos y obligaciones relevantes del negocio.",
    "questions": [
      "¿Qué acuerdos, licencias, seguros, obligaciones fiscales o laborales debemos revisar?",
      "¿Quién responde por cada uno, dónde está el original y cuándo vence?",
      "Anota riesgos y consulta profesional cuando corresponda; protege información confidencial."
    ]
  },
  "recursos-08": {
    "intro": "Planifica cómo mantener los recursos disponibles sin gastar más de lo necesario.",
    "questions": [
      "¿Qué presupuesto, costes fijos, renovaciones y mantenimiento necesitamos?",
      "¿Qué prioridades, reservas, copias y alternativas protegen la continuidad?",
      "Anota responsables, fechas y criterios para revisar inversiones."
    ]
  },
  "resultados-01": {
    "intro": "Define cómo sabrás si la empresa está avanzando.",
    "questions": [
      "¿Qué KPIs importan, qué significan y qué objetivo tiene cada uno?",
      "Anota fórmula, unidad, fuente, periodo, responsable, valor observado y fecha.",
      "Si falta información, escribe desconocido; no inventes un cero ni un porcentaje."
    ]
  },
  "resultados-02": {
    "intro": "Revisa si la actividad comercial está produciendo resultados.",
    "questions": [
      "¿Cuántas oportunidades, propuestas, ventas y clientes se registraron en el periodo?",
      "¿Cuál es la conversión y qué ingresos generan, según fuentes verificables?",
      "Compara con objetivo y periodo anterior; anota causas posibles y acciones."
    ]
  },
  "resultados-03": {
    "intro": "Comprueba qué marketing atrae oportunidades útiles.",
    "questions": [
      "¿Qué alcance, visitas, contactos, conversiones y costes conocemos por canal?",
      "¿Qué fuentes y atribución respaldan esos datos?",
      "Compara campañas y objetivos; anota pruebas y cambios sin confundir alcance con ventas."
    ]
  },
  "resultados-04": {
    "intro": "Revisa la salud económica con información actualizada.",
    "questions": [
      "¿Qué ingresos, costes, margen, rentabilidad, tesorería y pagos observamos?",
      "¿Qué diferencias hay frente al presupuesto y qué las explica?",
      "Indica periodo, moneda y fuente; separa previsiones de resultados."
    ]
  },
  "resultados-05": {
    "intro": "Comprueba si entregamos a tiempo, con calidad y de forma segura.",
    "questions": [
      "¿Qué tiempos, productividad, errores, devoluciones o incidencias se han medido?",
      "¿Qué requisitos, SOPs y evidencias respaldan el resultado?",
      "Identifica causas, responsables y mejoras sin ocultar datos faltantes."
    ]
  },
  "resultados-06": {
    "intro": "Entiende cómo están viviendo los clientes nuestra relación.",
    "questions": [
      "¿Qué satisfacción, retención, reclamaciones, reseñas y recomendaciones conocemos?",
      "¿De qué fuentes y periodos proceden y qué casos requieren atención?",
      "Anota aprendizajes y acciones; no fabriques valoraciones."
    ]
  },
  "resultados-07": {
    "intro": "Revisa si el equipo tiene lo necesario para trabajar y aprender.",
    "questions": [
      "¿Qué objetivos, formación, comprensión de KPIs y bloqueos se han observado?",
      "¿Qué apoyo necesita cada área y qué prácticas funcionan?",
      "Usa evidencias y revisión humana; no conviertas una evaluación formativa en una decisión laboral automática."
    ]
  },
  "resultados-08": {
    "intro": "Cierra el ciclo de aprendizaje y vuelve a decidir qué mejorar.",
    "questions": [
      "¿Qué resultados, problemas, riesgos y oportunidades surgieron esta semana?",
      "Revisa también presencia digital: cobertura, coherencia, vigencia, reputación, web, SEO e incidencias; prepara dos informes semanales y compara con el anterior.",
      "Anota decisiones, responsables, fechas y aprendizajes. Actualiza objetivos y memoria cuando corresponda."
    ]
  }
};
