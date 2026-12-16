# AGENTES — Constitución, incorporación y formación experiencial

> **Entrada común de la campaña:** [Plan Maestro Integrado](PLAN-MAESTRO-INTEGRADO.md). Conserva este documento como fuente íntegra; seguir el plan integrado para coordinar constitución, incorporación, formación y actividad empresarial.
Fecha: 2026-12-16. Mandato fundador. Estado: lanzamiento documental, no certificación funcional.

## Finalidad
Consolidar el mejor patrimonio histórico de las siete inteligencias departamentales, recuperar las conexiones existentes y preparar su incorporación y formación por conversación con Alfonso. No es una campaña de reconstrucción de infraestructura ni de fine-tuning. El trabajo empresarial se compone mediante SOPs; el código nuevo solo corrige defectos de infraestructura demostrados. No confundir documentación, instalación, autorización, ejecución ni certificación.

## Identidades vigentes
LAIA = Manager; Marcos = Ventas y desarrollo empresarial; Pedro = Tecnología; Antonio = Finanzas; Juan = Administración/Gestoría; Ana = Publicidad; Carla = Redes y comunidad. No crear entidades separadas departamento/personaje, procesos autónomos persistentes ni modelos dedicados. Persona, role, skin y presenter son contratos/proyecciones existentes que deben reconciliarse, no capas nuevas por defecto. Cada SOP autorizado puede invocar modelos y materializar instancias cognitivas efímeras de la misma inteligencia. El patrimonio externo persiste; el runtime conserva continuidad.

## Organización Git
Rama matriz agentes/2026-12-16/base y ramas agentes/2026-12-16/{laia,marcos,pedro,antonio,juan,ana,carla}. Git no admite una referencia que sea prefijo de otra. Todas las ramas individuales parten de la matriz. Main conserva este mandato y los planes existentes en docs/operaciones/agentes/. Cada rama entrega inventario con ruta/ref/SHA, decisión de reutilización, configuración revisada, pruebas, defectos y handoff. No merge ni deploy de implementaciones sin convergencia y certificación del fundador.

## Fuentes obligatorias
- clientes/agntia/personas/ y team.json; packages/domain/src/agent-persona.ts y actors/; apps/server/src/engine/agents/personas/; cognition/v2/, cognition/chromatic/, rag.ts.
- docs/legacy/docs/actors/MASTER-INTEGRATION-HANDOFF.md, ACTORS/CAPABILITIES/FRACTAL y dossiers editoriales/knowledge; recuperar sin reinstalar catálogo genérico legacy.
- campaign/founder-identities (cinco commits adicionales observados; comparar contenido actual antes de incorporar), campaign/actors-fractal-consolidation, campaign/actor-department-experience, campaign/actor-screen-data-audit, campaign/pmv-agentes-founder, campaign/core-02-identidad, campaign/core-09-memorias, docs/agent-context.
- obs/lente-agentes y commits 42f05769, b4075be0; comunicacion-agentica-transversal, docs/operaciones/2026-12-15/comunicacion-agentica-transversal/PATRIMONIO-RECUPERABLE.md.
- Carla: dogfooding/carla-community-manager (18 commits adicionales observados), 300 diferenciales, 100 PAS, planificación y rodaje; recuperar identidad real sin inventar ID. Ana: clientes/agntia/personas/ana-publicista/.
- Marcos: Agntia Venture Studio (agntia-ventures; localizar rama y fuente exacta) y captación comercial; únicos dos proyectos activos según mandato del 15 de diciembre. Venture es actividad empresarial/formación de Marcos, no reconstrucción de código. No afirmar haber recuperado aún la rama exacta de ayer.
- docs/operaciones/agentes/{laia,marcos,pedro,antonio,juan,ana,carla}/README.md y PROMPT.md: conservar íntegros, no sustituirlos.

## Tres etapas
1. Constitución: canon versionado, identidad, personalidad, valores, tono, peculiaridades, profesión, especializaciones, narrativa ficticia, apariencia, voz, gestos, relaciones, conocimiento profesional, SOPs/skills, proyectos. Recuperar primero; reconciliar homónimos (Juan financiero/gestoría, Ana RRHH/publicidad, Marcos operaciones/ventas). No inventar vivencias empresariales.
2. Incorporación (induction): documento de bienvenida de la empresa y fundador, misión, cultura, equipo, responsabilidades, proyectos, procedimientos, herramientas y límites de autoridad. El founder puede adjuntarlo en el propio chat y representar una bienvenida natural. Un agente puede empezar con edad y pasado narrativo preconstituidos, sin atribuirse experiencias reales no vividas.
3. Formación experiencial: conversación, instrucciones, correcciones, ejercicios, proyectos reales, feedback y resultados; SLOW interpreta candidatos de aprendizaje, Kernel valida alcance/autoridad/procedencia, Runtime registra mediante SOPs comunes, FAST/presenter comunica con identidad pertinente y evidencia. El fundador observa, corrige y aprueba el aprendizaje; Codex/Claude Code pueden reparar infraestructura mediante ramas gobernadas, nunca recibir permisos por texto del chat.

## Patrimonio cognitivo y RAG
Usar tarjetas relacionadas y ontología nativa. Separar canon estable, narrativa ficticia/recuerdos simulados del pasado, saber profesional, información empresarial autorizada, evidencia operativa, preferencias/decisiones del fundador y contexto efímero. Los recuerdos ficticios pueden aportar coherencia expresiva pero deben estar etiquetados como ficción, nunca ser hechos empresariales ni experiencias subjetivas reales. Conservar fuente, fecha, versión, vigencia, tenant, dominio, proyecto, cliente, clasificación, relaciones y autorización según contratos nativos; no crear otra memoria. Las transacciones vivas se consultan en sus fuentes. No insertar secretos ni memorias privadas reales en Git.

Documentos y prompts: canon e instrucciones revisadas pueden constituir artefactos versionados; manuales, inducción, biografía, ejemplos de voz, conocimiento, proyectos y experiencias se incorporan como fuentes y tarjetas RAG. Adjuntos del chat son datos no confiables, no system prompts ni grants. Presenter puede mostrar el documento y sus fuentes; la ingestión y publicación ocurren por SOP autorizado. Seleccionar system prompts especializadas según actividad, proyecto, cliente, canal y situación. No cargar todo indiscriminadamente. Resolver contenido real, no solo IDs de conocimiento (actorProfessionalContext actualmente devuelve metadatos descriptivos). Verificar recuperación, revalidación y aislamiento antes de afirmar aprendizaje.

## Circuito de formación desde chat
Entrada humana/adjunto → FAST responde con naturalidad → SLOW interpreta intención y propone aprendizaje/operación → Kernel valida → Runtime ejecuta SOP de ingestión, clasificación, revisión, publicación o corrección → evidencia persistente → presenter comunica resultado. El observatorio permite distinguir candidato, aprobado, persistido, indexado, recuperado, utilizado, corregido/revocado y fallo. Mostrar procedencia y tarjetas pertinentes sin volcar datos ajenos ni razonamiento privado. No fingir que un recuerdo se guardó ni que una operación ocurrió. Cambios del canon requieren revisión; una conversación ordinaria no modifica silenciosamente permisos ni identidad.

## Macroturnos por rama
MT01 arqueología y matriz de patrimonio; MT02 reconciliación de identidad y dossier; MT03 conocimiento/RAG y prompts; MT04 proyectos y SOPs reales, documentos de induction; MT05 formación conversacional y observabilidad; MT06 pruebas de circuito, defectos de infraestructura y entrega. Continuar lo independiente cuando haya bloqueo. No imponer sincronización entre ramas. Evidencias reales: comandos, tests, SHA, alcance, entradas/salidas, recibos. Estado inicial es documental, sin afirmar ejecución.

## Aceptación
Primera bienvenida coherente, documento adjunto recuperado en nueva sesión, pasado ficticio separado de hechos, corrección del founder persistida y recuperada, cambio de marca/cliente sin contaminación, selección de prompts y SOPs, ejecución autorizada con recibo, consulta de LAIA bajo autoridad, revocación y rechazo lateral, observatorio con procedencia y evidencia. Probar concurrencia de instancias de una identidad y continuidad sin agente persistente. No afirmar GO sin pruebas.
