> **Regla rectora:** los llamados agentes son personajes representativos, no entidades computacionales autónomas. Slow propone; kernel valida y autoriza; runtime ejecuta; Fast comunica. Los humanos realizan trabajo humano. Los hijos aportan operaciones de software al runtime del padre. Actor/AgentActor/persona son nombres nativos, no ejecutores independientes.


## Doble plano: abstracción profesional e implementación
Seguimos construyendo agentes y diseñando sus capacidades, SOPs asignados, conocimientos, memorias, responsabilidades, relaciones, objetivos, jornadas, colaboración, aprendizaje, evolución y espacios profesionales. Es el lenguaje natural del producto y una abstracción válida también para ingeniería. No sustituirlo sistemáticamente por terminología de runtime ni reducir los agentes a avatares o fichas estáticas.

| Plano profesional y de producto | Plano de ingeniería |
| --- | --- |
| Marcos edita un vídeo. | El runtime ejecuta las operaciones correspondientes de agntia-video. |
| LAIA supervisa la empresa. | El sistema agrega estados, resultados y contexto de supervisión. |
| Antonio analiza las finanzas. | Cognition y runtime procesan información financiera. |
| Pedro tiene capacidades de ciberseguridad. | Su perfil se asocia a capacidades disponibles del sistema. |
| Juan tiene sus SOPs. | El runtime ejecuta los procedimientos asociados a su función. |
| Los agentes colaboran. | El sistema coordina operaciones, estados, dependencias y contextos. |
| Los agentes aprenden. | Cognition incorpora y organiza conocimiento. |

El agente representa y se atribuye el trabajo real de su perspectiva profesional ante el cliente: Marcos puede decir «He terminado de editar tu vídeo y te he preparado tres clips para redes sociales» cuando los resultados correspondientes estén efectivamente realizados y sustentados. No necesita explicar el runtime. No atribuir trabajo no realizado ni apropiarse de una intervención humana como ejecución informática.

Dar diez capacidades a Marcos significa desarrollar o incorporar las operaciones necesarias al sistema común y asociarlas profesionalmente a Marcos; no crearle un ejecutor independiente ni conceder permisos por la mera asociación. La experiencia agéntica debe enriquecerse, no eliminarse. Esta aclaración interpreta y prevalece sobre cualquier lectura excesivamente restrictiva de la terminología anterior, sin modificar los invariantes técnicos ni el alcance de AGNTES.


# AGNTES — misión y criterio de ingeniería

## Propósito rector
Terminar estructuralmente AgntiaPro como empresa compilable y operable por el runtime común junto a empleados humanos, con personajes representativos. La misión gobierna el conocimiento técnico, nunca al revés. No es una campaña de auditoría, ni de simulación masiva, ni de rediseño del kernel.

## Funcionamiento deseado
Una empresa define organización, objetivos, departamentos, empleados humanos y personajes profesionales, responsabilidades, competencias humanas y capacidades del runtime. Sus dominios y ontologías taxonomizadas describen entidades, relaciones, actividad y conocimiento. Cada personaje representa una identidad, prompts, documentación y RAG profesional inicial adecuados a su función; el RAG avanzado se desarrollará después. Los humanos colaboran y aportan trabajo humano; los roles agénticos representan y comunican el trabajo del sistema común. El runtime del padre ejecuta capacidades y procedimientos (SOPs, skills, pipelines y boilerplates según su función). Slow propone, kernel autoriza, runtime determinista ejecuta efectos gobernados; los humanos realizan sus propias tareas y aportan resultados. Los circuitos convencionales de datos también funcionan sin pasar innecesariamente por un LLM. Los resultados nutren persistencia, eventos, grafo, memorias y representaciones cuando corresponde.

La representación activa está en apps/web: cuatro megaapps de 18 workspaces (principal, Mi Empresa, Agntia Code, Observabilidad) y 34 workspaces adicionales empresariales, 106 nominales. Seis espacios por agente: Hoy, Perfil, Inteligencia, Programación, Evolución, Universo. UI Lab está muerto como referencia activa. Distinguir datos reales, editoriales y simulados.

## Diseñar para avanzar
- Diseñar conjuntamente actores, organización, dominios, ontologías, competencias humanas y capacidades del runtime, conocimiento, procedimientos, runtime, espacios y wiring; no aislarlos en silos.
- Para cada resultado profesional deseado identificar entrada, transformación, salida, destino, consumidores, autoridad y evidencia pertinente. API, MCP, librería, código o repo hijo son alternativas de implementación, no razón para crear infraestructura universal.
- Seleccionar verticales útiles en los 16 repos hijos, sus contratos de entrada/salida y estrategia de ramas e integración incremental; no instalar todos por obligación. Elegir por necesidades reales y dependencias.
- Clasificar cada pieza: preservar, completar, modificar, conectar, desarrollar o descartar. No repetir contratos ni distorsionar invariantes. No confundir lo existente con el objetivo, ni una ausencia con obligación de crear.
- Conservar Trans00–07, Cognition V2 y VIVA como conocimiento y restricciones técnicas; FRACTAL y auditorías de actores como material profesional; Agntia Demo como fuente conceptual empresarial. Ninguna fuente local gobierna el conjunto.
- Antes de cada macroturno recuperar esta misión y el estado global; después sintetizar qué resultado se acerca, qué decisiones cambian y qué sigue pendiente. La última auditoría no cambia prioridades por sí sola.
- Diseñar desde el resultado holístico, contrastar contratos nativos y escribir el mínimo código necesario. Auditoría focal solo para resolver una decisión. No reiniciar auditorías generales.
- Preparar dogfooding con empresas reales, verticales comerciales, pruebas, refactorización y hardenización posterior. No confundir cierre estructural con certificación beta.

## Handoff entrante FRACTAL (2026-11-30)
Antes de granularizar los patchsets relacionados con información y representación, consultar [el diferencial FRACTAL → AGNTES](HANDOFF-FRACTAL-INFORMATIONAL.md). Es una referencia subordinada a esta misión: refinamientos de A01–A40, no nuevo backlog ni cambio de alcance.

## Lectura y autoridad
Este README es el punto de entrada rector. 01–04 son borradores técnicos subordinados; A01–A40 son hipótesis revisables, no obligaciones. audits/ conserva evidencias estáticas de snapshots, no certificación ni backlog. M13 es histórico. Las notas de interpretación prevalecen sobre conclusiones locales. Trans07 pendiente de localizar y HEAD/deploy pendientes de comprobar cuando afecten una decisión.

Siguiente entregable: síntesis integral de funcionamiento, decisiones de preservación/desarrollo/wiring y verticales hijos, con patchsets derivados de resultados profesionales. No otra ronda de inventarios aislados.

## Cierre integral
Los agentes tienen capacidades, herramientas y SOPs asociados en el plano profesional; en ingeniería, las operaciones y procedimientos ejecutables pertenecen al runtime del padre, no a ejecutores autónomos por personaje. Los seis espacios y megaapps son proyecciones, no motores ni almacenes por personaje. RAG profesional inicial contextualiza al sistema común. Las pruebas representativas no sustituyen el alcance estructural. Las auditorías y el historial son referencias históricas; sus nombres nativos y recomendaciones no autorizan agentes autónomos ni nuevas infraestructuras.
