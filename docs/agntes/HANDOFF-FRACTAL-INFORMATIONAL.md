# Handoff FRACTAL → AGNTES — diferencial informacional y VIVA
Fecha: 2026-11-30. Destinatario: responsable de AGNTES. Estado: referencia técnica subordinada al README rector; no mandato de nueva arquitectura ni certificación.

## Corrección de la auditoría
La revisión inicial propuso DATA01–14, VIEW01–14 e INT01–10 como ampliación. Se retira esa propuesta: tras leer íntegramente A01–A40, arquitectura, composición holística y aceptación, se comprueba que casi todas esas cuestiones ya están contempladas. No confundir pendiente de implementación con ausencia de diseño. No reiniciar auditorías ni alterar prioridades por este informe.

## Fuentes fijadas
- AGNTES: b006e67cc18c9725a712f739524687dd07853482, docs/agntes/{README,02-ARCHITECTURE,03-PATCHSETS,04-BETA-ACCEPTANCE,05-HOLISTIC-COMPOSITION,06-PROFESSIONAL-VERTICALS}.md.
- FRACTAL: [handoff maestro](https://github.com/uniscrolliabrain-cloud/agente/blob/b4158e9a0bb85325267cbee5363b792944ca0ba8/docs/actors/MASTER-INTEGRATION-HANDOFF.md).
- Investigación informacional: [snapshot](https://github.com/uniscrolliabrain-cloud/agente/tree/298e4ece02cacb0d783e96631856c58f0e7e1dda/docs/actor-screen-data-audit).
- VIVA: [catálogo](https://github.com/uniscrolliabrain-cloud/agente/blob/38d1ee4b268bc739136ce1e3e67b06a084d590e2/packages/domain/src/actor-screen-catalog.ts), [lector](https://github.com/uniscrolliabrain-cloud/agente/blob/38d1ee4b268bc739136ce1e3e67b06a084d590e2/apps/server/src/engine/agents/personas/screen-reader.ts). Revalidar HEAD antes de implementar.

## Diferencial que sí aporta valor
| Evidencia / refinamiento | Patchsets existentes |
|---|---|
| 87 categorías, 278 campos conceptuales; matriz de cobertura, no contrato universal | A07–08, A32–37 |
| Reloj lógico, cortes temporales, vigencia, recurrencia, fecha efectiva frente a registro y generación de vista | A09, A19, A33 |
| Identidad compartida de hechos y resultados entre pantallas; no duplicar almacenes | A24, A37 |
| Especialización profesional y referencias FRACTAL; resolver corpus y fuentes autorizadas | A03, A06, A10–12 |
| Casos sintéticos mínimos de aceptación, positivos y negativos | A38–39 |

Desglose de catálogo: Hoy 13 categorías/49 campos; Perfil 14/44; Inteligencia 14/46; Programación 17/51; Evolución 14/43; Universo 15/45. Total 87/278. 24 candidatos elegibles para simulación (6 principales, 18 especialistas), 144 composiciones potenciales, no obligación de construirlas para cerrar AGNTES. Juan Martín Robles permanece en cuarentena de identidad; no fusionar homónimos. Los 217 registros de capacidades, 216 IDs distintos, 5208 referencias profesionales, 36 SOP candidatos y 96 residuales son inventarios descriptivos ya conocidos, no nuevas obligaciones ni evidencia de ejecución.

## Hallazgos focales VIVA
En el snapshot citado, el catálogo ya incorpora referencias a nuestra investigación. El lector gobernado tiene mapeo potencial para 14/278 campos (Hoy 0, Perfil 8, Inteligencia 3, Programación 2, Evolución 0, Universo 1); disponibilidad efectiva depende de publicaciones y contexto. Los restantes se declaran unavailable. No interpretar como porcentaje de desarrollo del producto.
- Preservar comprobaciones de tenant, publicación, activación, digest, revisión, revocación y authority none.
- Restricción owner: contrastar A02/A04/A15/A37 para empleados autorizados, sin debilitar política ni asumir bypass.
- asOf generado con reloj actual: distinguir generación de vista de fecha efectiva y corte histórico consistente (A09/A33/A35).
- Procedencia actual centrada en publicación, activación y contexto profesional: resolver productores nativos de tareas, agenda, resultados, decisiones, documentos y evaluaciones (A24/A32–37).
- Campos unknown: concretar tipos, cardinalidad, unidades y denominadores según contrato real; no crear schema universal. Diferenciar vacío, desconocido, no aplicable, obsoleto, parcial, incierto y no autorizado sin filtrar existencia de datos protegidos. No forzar un único enum.
- Contexto profesional descriptivo no equivale a recuperación del corpus; resolver A10–12 con Cognition/RAG nativos.
- Revalidar montaje de rutas, consumidores y pruebas; no se ejecutaron tests ni se certificó el lector.

## Instrucción de continuidad
Leer primero README rector y diseño vigente. Para cada hallazgo pertinente al macroturno actual, localizar A01–A40 y sus refinamientos ORG/SEM/KNOW/OPS/CHILD; clasificar preservar/completar/modificar/conectar/desarrollar/descartar con evidencia de HEAD. Añadir únicamente precisión material al patchset existente, con archivo/símbolo, productor, consumidor, autoridad, evidencia, dependencia y prueba focal. Si ya está satisfecho, registrar evidencia y seguir. No crear DATA/VIEW/INT paralelos. No convertir este handoff en una nueva campaña de auditoría.

Mantener doble plano profesional e ingeniería: los agentes representan y comunican trabajo sustentado; Slow propone, kernel valida y autoriza, runtime ejecuta, Fast comunica; humanos hacen trabajo humano. Los hijos aportan operaciones al padre. Lecturas convencionales no requieren LLM ni evento por defecto. apps/web es referencia activa; UI Lab solo procedencia histórica/conceptual. Dataset de 90 días pertenece a campaña independiente, no requisito de cierre AGNTES; seleccionar fixtures mínimos útiles. No merge ni deploy por este informe.

## Límites
Auditoría focal, no exhaustiva: no se revisaron todas las ramas VIVA individuales, ledger completo, todos los handlers, rutas, manifests ni repos hijos. No se ejecutaron pruebas. Los hallazgos son observaciones de snapshots, no afirmaciones sobre HEAD futuro. El responsable AGNTES conserva su misión y planificación.
