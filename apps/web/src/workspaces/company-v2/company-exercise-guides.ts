// Editorial starter content. Questions are editable suggestions, never business facts.
export type ExerciseGuide = { intro:string; questions:readonly string[] };
export const exerciseGuides: Readonly<Record<string,ExerciseGuide>> = {
  "informacion-01": {
    "intro": "Localiza dónde está la información que ya utiliza tu empresa. Empieza por lo que existe, no por comprar herramientas.",
    "questions": [
      "¿Dónde está nuestra información?",
      "¿Quién puede consultarla?",
      "¿Qué información falta?"
    ]
  },
  "informacion-02": {
    "intro": "Haz un inventario de las aplicaciones que utilizáis y de los datos que conviene reunir.",
    "questions": [
      "¿Qué aplicaciones usamos?",
      "¿Cuáles están conectadas?",
      "¿Qué conexiones faltan?"
    ]
  },
  "informacion-03": {
    "intro": "Reúne los documentos que explican cómo funciona la empresa y dónde encontrar sus originales.",
    "questions": [
      "¿Dónde están los documentos?",
      "¿Quién los mantiene?",
      "¿Qué versiones hay que revisar?"
    ]
  },
  "informacion-04": {
    "intro": "Recoge lo que las personas saben y todavía no está escrito. Puedes pedir a LAIA que te ayude a preparar una entrevista.",
    "questions": [
      "¿A quién debemos entrevistar?",
      "¿Qué queremos aprender?",
      "¿Dónde guardamos lo aprendido?"
    ]
  },
  "informacion-05": {
    "intro": "Reúne las fotografías, escaneados, vídeos y grabaciones de pantalla tipo Loom que explican el negocio.",
    "questions": [
      "¿Qué materiales audiovisuales tenemos?",
      "¿Quién puede aportar más?",
      "¿Dónde están los originales?"
    ]
  },
  "informacion-06": {
    "intro": "Cuenta cómo ha evolucionado la empresa desde su inicio hasta hoy.",
    "questions": [
      "¿Cómo nació la empresa?",
      "¿Cuáles son sus principales hitos?",
      "¿Cómo ha evolucionado?"
    ]
  },
  "informacion-07": {
    "intro": "Conserva las decisiones importantes para aprender de ellas y no empezar de cero cada vez.",
    "questions": [
      "¿Qué decisiones hemos tomado?",
      "¿Por qué las tomamos?",
      "¿Qué hemos aprendido?"
    ]
  },
  "informacion-08": {
    "intro": "Identifica lo que aún no sabemos y cómo conseguirlo sin duplicar trabajo.",
    "questions": [
      "¿Qué desconocemos todavía?",
      "¿Quién puede aclararlo?",
      "¿Qué debemos investigar primero?"
    ]
  },
  "identidad-01": {
    "intro": "Resume tu empresa en una página que cualquiera pueda entender.",
    "questions": [
      "¿Quiénes somos y a quién ayudamos?",
      "¿Qué ofrecemos y qué nos distingue?",
      "¿Cómo pueden encontrarnos?"
    ]
  },
  "identidad-02": {
    "intro": "Explica por qué existe tu empresa, más allá de vender.",
    "questions": [
      "¿A quién ayudamos?",
      "¿Qué problema resolvemos?",
      "¿Cuál es nuestro propósito?"
    ]
  },
  "identidad-03": {
    "intro": "Describe la empresa que quieres llegar a ser.",
    "questions": [
      "¿Qué empresa queremos construir?",
      "¿Qué impacto buscamos?",
      "¿Qué aspiraciones quedan pendientes?"
    ]
  },
  "identidad-04": {
    "intro": "Elige los principios que orientan las decisiones de tu empresa.",
    "questions": [
      "¿Cuáles son nuestros valores?",
      "¿Qué límites respetamos?",
      "¿Cómo los aplicamos?"
    ]
  },
  "identidad-05": {
    "intro": "Describe cómo es trabajar aquí y cómo quieres que sea.",
    "questions": [
      "¿Cómo trabajamos?",
      "¿Qué hábitos valoramos?",
      "¿Qué queremos mejorar?"
    ]
  },
  "identidad-06": {
    "intro": "Construye la guía y el manual de marca que el equipo podrá consultar y aplicar.",
    "questions": [
      "¿Cuál es nuestra identidad visual?",
      "¿Cómo comunicamos nuestra marca?",
      "¿Dónde está el manual de marca?"
    ]
  },
  "identidad-07": {
    "intro": "Haz el mapa de tu presencia digital y decide qué necesita actualizarse.",
    "questions": [
      "¿Dónde estamos presentes en internet?",
      "¿Qué imagen transmitimos?",
      "¿Qué debemos actualizar?"
    ]
  },
  "identidad-08": {
    "intro": "Prepara la puesta a punto de tu identidad y presencia digital, con mantenimiento continuo.",
    "questions": [
      "¿Qué debemos poner al día?",
      "¿Qué tareas son prioritarias?",
      "¿Cómo mantendremos la presencia digital?"
    ]
  },
  "objetivos-01": {
    "intro": "Recoge las ideas y decide hacia dónde merece la pena orientar la empresa.",
    "questions": [
      "¿Qué oportunidades queremos explorar?",
      "¿Qué encaja con nuestra misión?",
      "¿Qué probaremos primero?"
    ]
  },
  "objetivos-02": {
    "intro": "Escribe un plan de negocio vivo que puedas revisar cuando aprendas algo nuevo.",
    "questions": [
      "¿Qué vendemos y a quién?",
      "¿Cómo generamos ingresos?",
      "¿Cuál es nuestra estrategia?"
    ]
  },
  "objetivos-03": {
    "intro": "Decide qué merece realmente la pena conseguir esta semana.",
    "questions": [
      "¿Qué queremos lograr esta semana?",
      "¿Quién y cuándo lo hará?",
      "¿Qué bloqueos tenemos?"
    ]
  },
  "objetivos-04": {
    "intro": "Define los resultados del próximo mes y cómo vas a comprobarlos.",
    "questions": [
      "¿Qué queremos lograr este mes?",
      "¿Qué necesitamos para conseguirlo?",
      "¿Cómo evaluaremos el avance?"
    ]
  },
  "objetivos-05": {
    "intro": "Organiza el próximo trimestre sin perder flexibilidad.",
    "questions": [
      "¿Qué queremos lograr este trimestre?",
      "¿Qué recursos necesitamos?",
      "¿Cuáles son los hitos?"
    ]
  },
  "objetivos-06": {
    "intro": "Define los principales resultados que buscas durante el próximo año.",
    "questions": [
      "¿Qué queremos lograr este año?",
      "¿Qué prioridades y riesgos tenemos?",
      "¿Cómo mediremos el éxito?"
    ]
  },
  "objetivos-07": {
    "intro": "Dibuja una dirección empresarial a cinco años, sin exigir precisión falsa.",
    "questions": [
      "¿Dónde queremos estar en cinco años?",
      "¿Qué inversiones o alianzas necesitamos?",
      "¿Cuándo revisaremos el rumbo?"
    ]
  },
  "objetivos-08": {
    "intro": "Imagina qué empresa quieres haber construido dentro de diez años.",
    "questions": [
      "¿Qué empresa queremos en diez años?",
      "¿Qué principios conservaremos?",
      "¿Qué impacto queremos dejar?"
    ]
  },
  "relaciones-01": {
    "intro": "Reúne una lista útil de clientes actuales, con referencias a su información real.",
    "questions": [
      "¿Quiénes son nuestros clientes?",
      "¿Qué compromisos tenemos?",
      "¿Dónde están sus fichas?"
    ]
  },
  "relaciones-02": {
    "intro": "Conoce las oportunidades nuevas y las relaciones que se han enfriado.",
    "questions": [
      "¿Qué oportunidades y antiguos clientes tenemos?",
      "¿Qué necesitan?",
      "¿Cuál es el siguiente paso?"
    ]
  },
  "relaciones-03": {
    "intro": "Identifica quién nos suministra materiales, servicios o tecnología.",
    "questions": [
      "¿Quiénes son nuestros proveedores?",
      "¿Qué nos aportan?",
      "¿Qué alternativas y riesgos tenemos?"
    ]
  },
  "relaciones-04": {
    "intro": "Documenta las personas y organizaciones que participan en la propiedad o dirección.",
    "questions": [
      "¿Quiénes son los socios?",
      "¿Qué responsabilidades tienen?",
      "¿Dónde constan los acuerdos?"
    ]
  },
  "relaciones-05": {
    "intro": "Describe las colaboraciones que ayudan a que el negocio funcione y crezca.",
    "questions": [
      "¿Con quién colaboramos?",
      "¿Qué aporta cada parte?",
      "¿Quién mantiene la relación?"
    ]
  },
  "relaciones-06": {
    "intro": "Entiende las alternativas que tienen tus clientes, sin copiar ni inventar información.",
    "questions": [
      "¿Qué alternativas tienen nuestros clientes?",
      "¿Qué ofrecen?",
      "¿Qué nos diferencia?"
    ]
  },
  "relaciones-07": {
    "intro": "Haz visibles las relaciones con el entorno de la empresa.",
    "questions": [
      "¿Con qué instituciones nos relacionamos?",
      "¿Qué oportunidades u obligaciones existen?",
      "¿Dónde están las referencias?"
    ]
  },
  "relaciones-08": {
    "intro": "Conserva el contexto de cada relación para que el equipo no pierda compromisos.",
    "questions": [
      "¿Qué acuerdos hemos asumido?",
      "¿Qué evidencia los respalda?",
      "¿Qué queda pendiente?"
    ]
  },
  "equipo-01": {
    "intro": "Conoce quién forma parte del equipo y qué aporta.",
    "questions": [
      "¿Quién forma parte del equipo?",
      "¿Qué funciones y experiencia aporta?",
      "¿Qué apoyo necesita?"
    ]
  },
  "equipo-02": {
    "intro": "Dibuja cómo se organiza realmente la empresa.",
    "questions": [
      "¿Cómo se organiza la empresa?",
      "¿Quién responde por cada área?",
      "¿Qué puestos faltan?"
    ]
  },
  "equipo-03": {
    "intro": "Define los puestos de trabajo, independientemente de quién los ocupe hoy.",
    "questions": [
      "¿Qué puestos necesitamos?",
      "¿Qué funciones tiene cada puesto?",
      "¿Cómo evaluamos su trabajo?"
    ]
  },
  "equipo-04": {
    "intro": "Aclara quién se encarga de cada cosa y qué puede decidir.",
    "questions": [
      "¿Quién realiza y aprueba cada tarea?",
      "¿Qué permisos necesita?",
      "¿Cómo resolvemos excepciones?"
    ]
  },
  "equipo-05": {
    "intro": "Describe qué agentes digitales ayudarían al equipo y con qué límites.",
    "questions": [
      "¿Qué profesionales digitales tenemos?",
      "¿Con qué personas y conocimiento colaboran?",
      "¿Qué capacidades y límites tienen?"
    ]
  },
  "equipo-06": {
    "intro": "Prepara una bienvenida útil para alguien que empieza a trabajar aquí.",
    "questions": [
      "¿Qué debe conocer una persona nueva?",
      "¿Qué documentos y apoyo necesita?",
      "¿Cuáles son sus primeros pasos?"
    ]
  },
  "equipo-07": {
    "intro": "Prepara formación práctica sobre las herramientas, SOPs e IA que utiliza cada puesto.",
    "questions": [
      "¿Qué formación necesita el equipo?",
      "¿Qué materiales utilizaremos?",
      "¿Cómo comprobamos lo aprendido?"
    ]
  },
  "equipo-08": {
    "intro": "Enseña al equipo qué indicadores usa la empresa y cómo interpretarlos.",
    "questions": [
      "¿Qué indicadores debe conocer el equipo?",
      "¿Cómo se interpretan?",
      "¿Cómo enseñamos su uso?"
    ]
  },
  "procesos-01": {
    "intro": "Describe cómo se trabaja de verdad, antes de intentar automatizar nada.",
    "questions": [
      "¿Qué tareas repetimos?",
      "¿Quién participa y con qué herramientas?",
      "¿Qué podemos mejorar?"
    ]
  },
  "procesos-02": {
    "intro": "Diseña una manera respetuosa y repetible de encontrar nuevos clientes.",
    "questions": [
      "¿A qué clientes buscamos?",
      "¿Cómo los encontramos y contactamos?",
      "¿Cómo revisamos la captación?"
    ]
  },
  "procesos-03": {
    "intro": "Escribe nuestra estrategia de marketing y cómo la llevamos a la práctica.",
    "questions": [
      "¿A quién nos dirigimos?",
      "¿Qué canales y mensajes usamos?",
      "¿Cómo evaluamos las campañas?"
    ]
  },
  "procesos-04": {
    "intro": "Documenta el proceso comercial y los guiones que ayudan a conversar con clientes.",
    "questions": [
      "¿Cómo vendemos?",
      "¿Qué preguntas y objeciones aparecen?",
      "¿Qué guiones y condiciones utilizamos?"
    ]
  },
  "procesos-05": {
    "intro": "Describe cómo atendemos a clientes antes, durante y después de la compra.",
    "questions": [
      "¿Por dónde atendemos a clientes?",
      "¿Quién responde y cuándo?",
      "¿Cómo resolvemos y confirmamos incidencias?"
    ]
  },
  "procesos-06": {
    "intro": "Explica cómo entregamos nuestros productos o prestamos servicios.",
    "questions": [
      "¿Cómo entregamos nuestros servicios?",
      "¿Cómo comprobamos la calidad?",
      "¿Cómo gestionamos excepciones?"
    ]
  },
  "procesos-07": {
    "intro": "Recoge las tareas administrativas que sostienen el negocio.",
    "questions": [
      "¿Qué tareas administrativas hacemos?",
      "¿Quién las revisa y cuándo?",
      "¿Cómo gestionamos errores y archivos?"
    ]
  },
  "procesos-08": {
    "intro": "Escribe los procedimientos estándar (SOPs) y protocolos que permiten trabajar bien y con seguridad.",
    "questions": [
      "¿Qué SOPs y protocolos utilizamos?",
      "¿Qué pasos y controles tienen?",
      "¿Qué falta documentar o automatizar?"
    ]
  },
  "recursos-01": {
    "intro": "Describe los productos que ofrece la empresa.",
    "questions": [
      "¿Qué productos ofrecemos?",
      "¿Qué variantes y condiciones tienen?",
      "¿Qué falta definir?"
    ]
  },
  "recursos-02": {
    "intro": "Describe los servicios que prestamos y lo que incluye cada uno.",
    "questions": [
      "¿Qué servicios ofrecemos?",
      "¿Qué alcance y precio tienen?",
      "¿Qué entregables y responsables hay?"
    ]
  },
  "recursos-03": {
    "intro": "Ordena la información financiera que necesitas para entender el negocio.",
    "questions": [
      "¿De dónde vienen ingresos y gastos?",
      "¿Cómo controlamos tesorería y margen?",
      "¿Qué cifras están verificadas?"
    ]
  },
  "recursos-04": {
    "intro": "Registra los materiales y existencias que necesita la empresa.",
    "questions": [
      "¿Qué materiales tenemos?",
      "¿Cómo los adquirimos y reponemos?",
      "¿Cómo revisamos el inventario?"
    ]
  },
  "recursos-05": {
    "intro": "Describe los espacios, maquinaria y equipos físicos disponibles.",
    "questions": [
      "¿Qué instalaciones y equipos usamos?",
      "¿Qué capacidad y coste tienen?",
      "¿Cómo los mantenemos?"
    ]
  },
  "recursos-06": {
    "intro": "Organiza el inventario de tecnología y cuentas de la empresa.",
    "questions": [
      "¿Qué tecnología y cuentas usamos?",
      "¿Quién las gestiona?",
      "¿Qué renovaciones y mantenimiento requieren?"
    ]
  },
  "recursos-07": {
    "intro": "Reúne los contratos y obligaciones relevantes del negocio.",
    "questions": [
      "¿Qué contratos y obligaciones tenemos?",
      "¿Quién los revisa?",
      "¿Qué riesgos o vencimientos hay?"
    ]
  },
  "recursos-08": {
    "intro": "Planifica cómo mantener los recursos disponibles sin gastar más de lo necesario.",
    "questions": [
      "¿Qué presupuesto necesitamos?",
      "¿Cómo protegemos la continuidad?",
      "¿Cuándo revisamos las inversiones?"
    ]
  },
  "resultados-01": {
    "intro": "Define cómo sabrás si la empresa está avanzando.",
    "questions": [
      "¿Qué indicadores nos importan?",
      "¿Cómo los calculamos?",
      "¿Qué datos faltan?"
    ]
  },
  "resultados-02": {
    "intro": "Revisa si la actividad comercial está produciendo resultados.",
    "questions": [
      "¿Qué ventas y oportunidades registramos?",
      "¿Qué conversión e ingresos conseguimos?",
      "¿Qué debemos mejorar?"
    ]
  },
  "resultados-03": {
    "intro": "Comprueba qué marketing atrae oportunidades útiles.",
    "questions": [
      "¿Qué resultados tiene el marketing?",
      "¿Qué fuentes los respaldan?",
      "¿Qué campañas debemos ajustar?"
    ]
  },
  "resultados-04": {
    "intro": "Revisa la salud económica con información actualizada.",
    "questions": [
      "¿Cuál es nuestra situación financiera?",
      "¿Cómo se compara con el presupuesto?",
      "¿Qué datos están pendientes?"
    ]
  },
  "resultados-05": {
    "intro": "Comprueba si entregamos a tiempo, con calidad y de forma segura.",
    "questions": [
      "¿Qué calidad y productividad medimos?",
      "¿Qué evidencia tenemos?",
      "¿Qué mejoras necesitamos?"
    ]
  },
  "resultados-06": {
    "intro": "Entiende cómo están viviendo los clientes nuestra relación.",
    "questions": [
      "¿Cómo valoran los clientes el servicio?",
      "¿Qué evidencia tenemos?",
      "¿Qué debemos mejorar?"
    ]
  },
  "resultados-07": {
    "intro": "Revisa si el equipo tiene lo necesario para trabajar y aprender.",
    "questions": [
      "¿Cómo avanza el equipo?",
      "¿Qué apoyo necesita?",
      "¿Qué prácticas funcionan?"
    ]
  },
  "resultados-08": {
    "intro": "Cierra el ciclo de aprendizaje y vuelve a decidir qué mejorar.",
    "questions": [
      "¿Qué resultados y problemas encontramos?",
      "¿Cómo evoluciona la presencia digital?",
      "¿Qué decisiones y mejoras adoptamos?"
    ]
  }
};
