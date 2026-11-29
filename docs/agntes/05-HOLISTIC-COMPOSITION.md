> **Invariante canónica obligatoria (README raíz, Arquitectura y Roles e interacción).** Slow propone; kernel valida y autoriza; runtime ejecuta; Fast comunica. LAIA, Marcos y demás roles son representaciones profesionales del sistema común, no ejecutores autónomos. Los repos hijos aportan operaciones de software al runtime del padre, no agentes ni SOPs empresariales. El padre compone procedimientos y gobierna sus efectos. Toda expresión de "agente ejecuta", "agente usa herramientas" o "repos colaboran profesionalmente" debe interpretarse exclusivamente como representación de trabajo del runtime, nunca como arquitectura de ejecución. No implementar diseños contrarios.

# Síntesis 01 — composición holística y decisiones de ingeniería
Estado: diseño preliminar derivado de misión y A01–A40; no certificación ni nuevo contrato. Evidencia técnica histórica M04/M06/M07 y demás informes subordinados. 

## Unidad de diseño: responsabilidad profesional
Una responsabilidad existe en una empresa, tiene objetivo, actor responsable, colaboradores, dominio, entidades de negocio, conocimiento, competencias y operaciones disponibles, procedimientos, entregables y consumidores. No crear un schema universal Responsibility por esta descripción: resolver mediante relaciones y contratos nativos, ampliando solo carencias demostradas. Una misma capacidad puede servir a varias responsabilidades y actores; una responsabilidad puede requerir varios procedimientos o trabajo humano sin automatización. Separar profesión, asignación y autoridad.

## Composición transversal
| Resultado | Preservar como candidato nativo | Completar/desarrollar | Conectar |
|---|---|---|---|
| Empresa y equipo A01–05 | User, membership, Actor, PersonaRegistry, compiler/publication | perfiles humanos y agénticos, relaciones profesionales, ciclo laboral | compilación, activación, selección de actor y vistas |
| Realidad empresarial A06–09 | ontology, taxonomy, semantic-lexicon, instance validation | vocabulario y estados por actividad, bindings faltantes | entidades, datos convencionales, procedimientos y consumidores |
| Conocimiento A10–12 | actorProfessionalContext, conversation-profile, PromptRegistry, RagService | corpus por profesión, manuales, instrucciones y fuentes | contexto Fast/Slow, recuperación autorizada, Inteligencia |
| Trabajo A13–19 | capability contracts, registry, SOP schema/executor, pattern compiler | competencias humanas, asignaciones profesionales, SOPs y recursos útiles | tareas humanas, procedimientos automáticos, programación |
| Ejecución A20–26 | kernel, runner, claims, bus, cognition, graph, memories | brechas de handoff humano, resultados y feedback demostradas | turno, propuesta, autorización, efecto, resultado y proyecciones |
| Verticales A27–31 | integraciones y repos propietarios | funciones de negocio que falten | entradas/salidas tipadas, dependencias, ramas y consumidores |
| Representación A32–37 | apps/web, servicios y ViewEnvelope donde aplique | wiring y estados reales faltantes | seis espacios y 106 superficies nominales, sin duplicar estado |
| Cierre A38–40 | compilación, tests y observabilidad existentes | fixtures mínimos y recorridos útiles | empresa, equipo, trabajo, resultado y evidencia |

No se afirma que estas conexiones estén ausentes ni que los candidatos estén operativos en HEAD. Verificar puntualmente antes del diff.

## Tres recorridos complementarios de diseño (propuestos, no ejecutados)
1. Atención: cliente escribe por WhatsApp; dato entra por integración, se relaciona con cliente/conversación, Cognition prepara conocimiento y agenda, Slow propone respuesta o cita, autorización y ejecución cuando proceda, resultado visible en atención, agenda y Hoy. Humano puede resolver excepción. No crear segundo conector si existe.
2. Comercial: fuente de leads aporta datos; Slow propone clasificación y seguimiento; el runtime realiza operaciones autorizadas; responsable humano revisa cuando corresponda; SOP ejecuta acciones autorizadas; CRM, tareas, resultados y memoria pertinente se actualizan. No confundir lead con consentimiento para contacto.
3. Administración: documento/factura entra por vía convencional; el sistema recupera estado y procedimiento para el rol financiero, humano valida excepción, operación autorizada registra resultado; finanzas, documentos, Hoy y Evolución consumen el mismo hecho. No exigir emisión real ni integración bancaria en fixture.

Estos recorridos permiten descubrir estructuras compartidas y diferencias; no son todo AGNTES ni selección comercial definitiva.

## Seis espacios: una fuente, múltiples perspectivas
Perfil: identidad y organización; Universo: representación editorial separada; Inteligencia: conocimiento, dominios, competencias y capacidades; Programación: objetivos, rutinas, procedimientos y asignaciones; Hoy: actividad y resultados temporales; Evolución: evidencia histórica, feedback y propuestas. No seis bases de datos ni seis motores. La misma responsabilidad y resultado se proyectan según propósito, autorización y temporalidad. apps/web única referencia activa; cobertura concreta pendiente de verificar.

## Secuencia de ingeniería
Primero definir conjuntamente mapa de responsabilidades y verticales de los 16 repos hijos (A03/A06/A10/A13–18/A27/A32–37), después elegir cortes que recorran todas las dimensiones. En cada corte fijar fuentes, preservar contratos, completar datos y código faltante, conectar y probar. Mantener compilación empresarial y ciclo de vida como requisitos desde el principio, no como fase aislada final. RAG avanzado y simulación masiva fuera de alcance. 

Siguiente síntesis: mapa profesional por departamento y vertical hijo, con entradas, resultados, consumidores y decisiones de branching. No otra auditoría general. Trans07, HEAD VIVA y rutas activas no verificados en este turno; no cambios funcionales ni tests.
