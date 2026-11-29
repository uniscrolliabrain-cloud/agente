> **Invariante canónica obligatoria (README raíz, Arquitectura y Roles e interacción).** Slow propone; kernel valida y autoriza; runtime ejecuta; Fast comunica. LAIA, Marcos y demás roles son representaciones profesionales del sistema común, no ejecutores autónomos. Los repos hijos aportan operaciones de software al runtime del padre, no agentes ni SOPs empresariales. El padre compone procedimientos y gobierna sus efectos. Toda expresión de "agente ejecuta", "agente usa herramientas" o "repos colaboran profesionalmente" debe interpretarse exclusivamente como representación de trabajo del runtime, nunca como arquitectura de ejecución. No implementar diseños contrarios.

# AGNTES — patchsets preliminares orientados a resultados

Estado: propuesta de ingeniería, no inventario de código ausente ni certificación. Rige [la misión](README.md). Sustituye P01–P33 anteriores, conservados en el historial Git. Los identificadores A01–A40 son unidades de resultado, no nuevos módulos ni obligación de 40 commits. Fusionar, dividir o declarar satisfechos según evidencia.

## Método
Cada unidad define resultado, conexiones y aceptación. Antes de implementar: recuperar misión y estado global; contrastar únicamente los contratos y ramas relevantes de Trans00–07, Cognition V2, VIVA, FRACTAL y apps/web; clasificar preservar/completar/modificar/conectar/desarrollar/descartar. Registrar rutas y revisiones concretas, diff mínimo y prueba focal. No crear infraestructura por simetría. La profesión no concede permisos; el LLM propone y el sistema dispone. No convertir todas las lecturas en eventos ni todo trabajo humano en SOP automático. Las auditorías son referencias, no autoridad sobre el producto.

## A. Empresa, personas y organización
- A01 Empresa compilable: definir composición empresarial desde objetivos, departamentos, entidades y actividad; reutilizar compilación/publicación nativa. Aceptación: una definición produce una instancia aislada y repetible sin duplicados.
- A02 Empleados humanos: identidad, membresía, profesión, competencias, responsabilidades, jornada y relaciones; separar User/JWT/rol de acceso de perfil laboral. Aceptación: un empleado pertenece a su empresa y puede ejercer funciones autorizadas.
- A03 Agentes profesionales: reconciliar material FRACTAL, perfiles y arquetipos con instancias por empresa; identidad, personalidad, responsabilidades, objetivos y representación. Aceptación: perfil revisado, activación explícita y referencias válidas; sin fusionar homónimos.
- A04 Organización mixta: departamentos, managers, especialistas, colaboración y delegación humano-agente; relaciones no equivalen a autorización. Aceptación: trabajo asignable a actor competente, con supervisión y escalado.
- A05 Ciclo de vida: incorporación, cambio de puesto, sustitución, desactivación y revocación. Aceptación: cambios se reflejan en contexto, asignaciones y vistas sin borrar historia ni conservar acceso revocado.

## B. Realidad empresarial y conocimiento
- A06 Dominios profesionales: establecer dominios por actividad real, cruzar FRACTAL y Agntia Demo con taxonomías nativas. Aceptación: cada responsabilidad tiene contexto semántico resoluble.
- A07 Ontologías taxonomizadas: definir entidades, atributos, relaciones, estados y transiciones necesarios para trabajo real; distinguir vocabulario conceptual de contrato ejecutable. Aceptación: entidades de un recorrido se validan y relacionan sin duplicar modelos.
- A08 Identidad semántica transversal: enlazar IDs nativos de actores, entidades, capacidades, SOPs, eventos y superficies mediante mecanismos existentes. Aceptación: misma entidad resoluble desde varios consumidores, sin renombrar arbitrariamente.
- A09 Tiempo y procedencia: hechos, planes, estados editoriales/simulados, observaciones, vigencia y versiones. Aceptación: consumidores distinguen pasado, presente, futuro, desconocido y simulación; no inventan actividad.
- A10 Conocimiento profesional: preparar corpus inicial por rol (manuales, responsabilidades, dominios, procedimientos, herramientas, límites, fuentes); aprovechar dossiers revisados. Aceptación: el sistema prepara material pertinente para el rol con procedencia y alcance.
- A11 RAG inicial: enlazar corpus autorizado con mecanismos nativos de ingestión/recuperación y contexto profesional; presupuestos y revocación. Aceptación: respuesta profesional fundamentada, sin fuga ni acceso a fuentes revocadas. RAG avanzado fuera de alcance.
- A12 Prompts y comunicación: identidad, objetivos, responsabilidad, colaboración, instrucciones y contexto según Fast/Slow y destinatario; no introducir autoridad en prompts. Aceptación: conversación y propuesta coherentes con rol e instancia, con contexto acotado.

## C. Capacidades y procedimientos
- A13 Competencias humanas: representar qué sabe hacer una persona, qué puede asumir y cómo aporta resultados; no exigir handler automático. Aceptación: tarea humana asignable, completada y evidenciada.
- A14 Capacidades agénticas: vincular conocimiento, herramientas, operaciones y resultados a responsabilidades; diferenciar declarada, disponible, autorizada y ejecutada. Aceptación: selección gobernada de capacidad real por el sistema y rechazo explícito de no disponible.
- A15 Asignación profesional: relacionar capacidades humanas/agénticas, dominios, actores y empresa con autorización independiente. Aceptación: asignación, sustitución y revocación efectivas.
- A16 SOPs profesionales: seleccionar procedimientos útiles, entradas/salidas, pasos humanos y automáticos, aprobaciones, errores y resultados; reutilizar compilador y executor. Aceptación: procedimiento versionado ejecutable o explícitamente no disponible.
- A17 Skills y boilerplates: preparar recursos reutilizables de ejecución y documentación operativa, con dependencias reales. Aceptación: un procedimiento usa recursos registrados y versionados, sin instalar por descripción.
- A18 Pipelines y composición: encadenar operaciones y entregables con referencias y estados; distinguir patrón, SOP y pipeline sin inventar motor paralelo. Aceptación: resultado de un paso alimenta el siguiente y un fallo no se oculta.
- A19 Programación profesional: objetivos, prioridades, rutinas, horarios, disparadores y asignaciones; enlazar programación con mecanismos existentes. Aceptación: trabajo planificado se materializa una vez y respeta permisos y vigencia.

## D. Trabajo real y nutrición transversal
- A20 Trabajo mixto: solicitud, asignación, colaboración, espera humana, revisión, resultado y cierre. Aceptación: recorrido humano-runtime comunicado mediante roles, con continuidad y evidencia; no simular ejecución humana.
- A21 Conversación a acción: Fast comunica, Slow propone, kernel decide, runtime ejecuta, presenter devuelve resultado. Aceptación: propuesta vinculada al turno, actor, empresa y procedimiento; sin bypass.
- A22 Operación convencional: UX/API/webhook a servicio y persistencia autorizados, sin LLM innecesario. Aceptación: dato leído o modificado por vía convencional aparece en consumidores correctos.
- A23 Ejecución determinista: completar solo brechas de VIVA en claims, aprobaciones, idempotencia, concurrencia, revalidación, errores y resultados inciertos. Aceptación: no duplicar efectos ni convertir aceptación externa en éxito confirmado.
- A24 Resultados y evidencia: enlazar trabajo, entregables, receipts, entidades y eventos pertinentes. Aceptación: trazabilidad causal y resultado verificable; no crear evento por cada lectura.
- A25 Nutrición cognitiva: proyectar actividad relevante hacia grafo, atención, memorias y contexto nativos. Aceptación: información autorizada recuperable con procedencia, sin contaminación sintética.
- A26 Evolución profesional: representar feedback, resultados, competencias y propuestas de mejora; separar propuesta de activación y aprendizaje de hecho. Aceptación: mejora revisable y revocable, sin autoescalada de permisos.

## E. Repositorios hijos y verticales
- A27 Mapa de verticales: decidir por cada uno de los 16 repos hijos qué resultados profesionales necesita ofrecer, qué entradas/salidas, dependencias, APIs/librerías y consumidores tiene; clasificar disponible, parcial, futuro o innecesario. Aceptación: mapa de decisiones, no obligación de implementar los 16.
- A28 Primeros verticales: priorizar por ROI, necesidad del dogfooding y dependencias; candidatos no aprobados: atención WhatsApp/agenda, leads y seguimiento, administración/facturación. Aceptación: selección explícita con actor, SOP, datos, destino y prueba; no ejecutar proveedores reales sin autorización.
- A29 Desarrollo hijo: completar vertical elegido en rama del repo propietario, con contrato nativo, fixtures, tests y revisión; no duplicar kernel del repo agente. Aceptación: paquete o servicio consumible con revisión fijada.
- A30 Incorporación y wiring: integrar versión revisada por mecanismo adecuado (dependencia, API, MCP o función); configuración tenant, health y errores según necesidad. Aceptación: recorrido real de entrada a salida, sin instalador universal obligatorio.
- A31 Estrategia de ramas: fijar base de integración VIVA vigente, conservar AGNTES como rama de composición, separar ramas de verticales hijos y superficies disjuntas; reconciliar contratos antes de merge, pin de versiones, pruebas y rollback. Aceptación: cambios trazables, sin main/deploy no autorizado. Nombres concretos y orden de merges se deciden al conocer HEAD y dependencias.

## F. Espacios y representación real
- A32 Perfil y Universo: conectar identidad, organización, profesión, relaciones y representación editorial/narrativa; distinguir simulación de actividad. Aceptación: perfil consistente con actor y empresa, sin presencia ficticia.
- A33 Hoy: conectar jornada, agenda, trabajo, proyectos, decisiones, aprobaciones, incidencias y resultados. Aceptación: estado temporal real o vacío explícito, acciones autorizadas.
- A34 Inteligencia: dominios, taxonomías, competencias, capacidades, documentación, RAG y contexto permitido. Aceptación: referencias resolubles y datos privados protegidos.
- A35 Programación y Evolución: conectar instrucciones, rutinas, SOPs, skills, pipelines, versiones, resultados, feedback y propuestas. Aceptación: distinguir programado/ejecutado/propuesto y evidencia; cambios gobernados.
- A36 Megaapps y workspaces: conectar productores y consumidores en apps/web, cuatro megaapps de 18 y 34 workspaces adicionales (106 nominales); usar FRACTAL como alcance conceptual, no inventar rutas. Aceptación: matriz de wiring por superficie relevante, datos convencionales y agénticos, estados honestos; no rediseño ni UI Lab.
- A37 Coherencia transversal: misma entidad/resultado visible en espacios autorizados, frescura, invalidación, navegación y acciones; reutilizar ViewEnvelope y servicios pertinentes. Aceptación: no duplicar estado ni filtrar entre tenants.

## G. Composición y transición
- A38 Empresa de prueba mínima: compilar organización mixta, conocimiento, dominios, capacidades y SOPs suficientes para recorrer un vertical representativo con proveedores controlados. Aceptación: trabajo completo humano/agente, evidencia y representación, sin dataset masivo.
- A39 Pruebas y observabilidad: validar recorridos positivos/negativos, aislamiento, revocación, fallos y efectos inciertos; reutilizar observabilidad VIVA/Trans. Aceptación: resultados reproducibles, incidentes visibles, no afirmar certificación sin pruebas.
- A40 Cierre estructural: matriz global de resultados satisfechos, parciales y pendientes; preparar empresas dogfooding y backlog de verticales, debugging, refactor y hardening. Aceptación: camino repetible de compilación y ampliación; distinguir cierre AGNTES de GO beta. No exigir todas las capacidades hipotéticas ni todos los perfiles exhaustivos.

## Orden y dependencias
No ejecutar A01–A40 como cascada rígida. Primero diseñar conjuntamente empresa, actores, semántica, capacidades, conocimiento, procedimientos y superficies (A01–A19, A27, A32–A37). Después seleccionar un recorrido profesional y cerrar su sección transversal con código existente (A20–A25, A28–A31, A38–A39), en paralelo solo si las superficies de escritura son disjuntas. Extender por necesidades profesionales hasta cubrir el cierre estructural, no detenerse en el primer vertical. A26 y A40 consolidan resultados y siguientes pasos. Cada macroturno declara qué resultado global mejora y qué dependencias quedan, no solo qué archivos cambian.

## Límites y decisiones abiertas
Propuesta preliminar: no se ha comprobado HEAD actual de todos los repos, Trans07, cobertura de rutas apps/web ni ejecutado tests en esta revisión. Las prioridades comerciales y ramas concretas de hijos requieren contraste; no afirmar que los 40 resultados carecen de código. Preservar historial anterior como evidencia, no backlog. No nuevos motores, registros o contratos paralelos sin brecha demostrada.
