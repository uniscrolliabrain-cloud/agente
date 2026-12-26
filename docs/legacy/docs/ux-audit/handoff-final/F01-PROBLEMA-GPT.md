HANDOFF A CLAUDE — Recuperación de la convergencia UX hasta MT63

1. Objetivo original

Completar la convergencia de las campañas UX de los últimos tres días de AgntiaPro, respetando la planificación, los contratos, las ramas, los macroturnos y las integraciones existentes hasta MT63.

Repositorio: "uniscrolliabrain-cloud/agente"

Rama de trabajo: "ux/convergence-mt58"

PR: #161

Documento rector: "docs/ux-audit/handoff-final/README.md"

El founder no quiere reconstruir funcionalidades, diseñar otra arquitectura ni iniciar otra campaña de desarrollo. Quiere consolidar el patrimonio existente y cerrar los defectos reales pendientes.

2. Reconocimiento de la desviación de GPT

GPT comenzó realizando una auditoría de las campañas y posteriormente asumió la implementación de las 13 misiones pendientes del plan de 14 misiones acordado.

Sin embargo, durante F01 se desvió del método de convergencia:

- No reconstruyó el inventario exacto de entregables hasta MT63.
- No comprobó suficientemente los resultados específicos de MT59–MT63.
- Utilizó PR144 como fuente principal para recuperar el contexto transversal sin demostrar previamente que fuera la fuente definitiva de todos los componentes recuperados.
- Comenzó a realizar integraciones incrementales directamente sobre la rama de convergencia.
- Introdujo modificaciones en contratos y runtime sin cerrar previamente todas sus dependencias.
- No mantuvo adecuadamente la disciplina de misión, allowlist, recibo y cierre de unidad.
- No ejecutó typecheck ni tests.
- No verificó suficientemente si estaba duplicando trabajo realizado en macroturnos posteriores.

Parte del código recuperado procede literalmente de ramas existentes. Otra parte consiste en adaptaciones realizadas por GPT. No es una reconstrucción completa desde cero, pero tampoco constituye una convergencia certificada.

Claude debe considerar todos los commits de GPT posteriores a la regularización como candidatos pendientes de revisión, no como entregables aprobados.

3. Estado anterior a la intervención de GPT

Baseline inicial de F00-U01:

"8010a54931c901796412aae2ee292028154720bc"

F00-U01 completado:

"8dcd3d97f505e9a34972ce5e5246ad03f549934e"

GPT revisó estáticamente su alcance, código y recibo. La modificación de métricas era consistente con la misión.

Las comprobaciones de CI fueron comunicadas como satisfactorias por Claude y el founder. GPT no las reprodujo independientemente.

Posteriormente, la rama alcanzó:

"a61ba53ed79396f4620ebdf0a72e0db0fe399d96"

Este punto incluía cuatro commits posteriores a U01:

- Documento de misión F00-U02.
- Recuperación del verificador de integridad documental.
- Recuperación de sus tests.
- Recuperación de LiveOperationsStudio.

GPT comprobó igualdad de blob SHA de los tres archivos recuperados con sus ramas de origen:

- Documentos: "22c546a7".
- Estudio: "e2dd3aeb".

Main verificado en aquel momento:

"95076f88e1c82478a145221dff1328437e54aec5"

Debe volver a comprobarse el estado actual de main y de todas las ramas relevantes.

4. Inventario exacto de commits realizados por GPT

G01 — Regularización documental

Commit: "c7fcfcc2bb4f71ab427ebf23097653a2f78c2e99"

Archivo creado:

"docs/ux-audit/handoff-final/F00-REGULARIZACION.md"

Documenta la procedencia de los rescates anteriores, el baseline, las limitaciones de certificación y el cambio de responsabilidades.

No modifica código productivo.

G02 — Contrato de navegación del cliente

Commit: "11078a61f7b3aead81d1428596c8bc4e0ae6a059"

Archivo creado:

"apps/web/src/api/chat-navigation.ts"

Recuperación literal desde PR144, head "71424beb".

Incluye "ChatNavigationContext" y "snapshotChatNavigation".

No activa ningún consumidor.

G03 — Tests del snapshot de navegación

Commit: "3698996c361b93d3d7c64b5e5c9f039e5ad5a941"

Archivo creado:

"tests/contratos/chat-navigation-snapshot.test.ts"

Recuperación desde PR144.

Comprueba aislamiento frente a mutaciones, eliminación de campos ajenos al contrato y límite de fuentes fijadas.

Tests no ejecutados.

G04 — Transporte de navegación

Commit: "9bfb904b4c10057d3f5c50a9453e38bbc94efd2c"

Archivo modificado:

"apps/web/src/api/chat.ts"

Adaptación realizada por GPT:

- Importación y reexportación del contrato.
- Campo opcional "navigationContext".
- Snapshot antes del transporte.
- Serialización dentro del estado del turno.

Se intentó preservar el transporte existente, la sesión y los interlocutores.

No certificado.

G05 — Integración en useChat

Commit: "810196f4e1a2fec92b88569262e53b8312d58826"

Archivo modificado:

"apps/web/src/hooks/useChat.ts"

Adaptación realizada por GPT:

- Sexto argumento opcional para contexto de navegación.
- Captura del snapshot al enviar.
- Incorporación al input de streaming.
- Actualización de dependencias del callback.

Se conservó la firma de "send" y su tercer argumento de selección de interlocutor.

App.tsx no fue conectado a este nuevo argumento.

No certificado.

G06 — Contrato de autoridad del servidor

Commit: "c7f487dbae6274dbcd60905536889291d4b4b18c"

Archivo modificado:

"apps/server/src/engine/cognition/v2/context.ts"

Bloque recuperado de PR144:

- Esquema estricto de navegación.
- Validación de referencias y revisiones.
- Vinculación de selección con recurso.
- "assertTurnScope".
- "TurnLocationPort".
- "resolveTurnLocation".
- Revalidación de autoridad.

No se sustituyó el archivo completo.

No certificado.

G07 — Esquema de evidencias

Commit: "0b4d713e299926d3770450698aa7eef10aa6927c"

Archivo modificado:

"apps/server/src/engine/cognition/v2/prompts.ts"

Recuperación del esquema "turnContextEvidenceSchema" y su tipo asociado.

No certificado.

G08 — Compositor transversal

Commit: "5099dba72690151667f9ba1eae4e2769c99296e9"

Archivo modificado:

"apps/server/src/engine/cognition/v2/professional-prompt.ts"

Bloque recuperado desde PR144:

- Contratos de fuentes y métodos.
- "TurnPromptPorts".
- "prepareTransversalPrompt".
- "prepareFastTransversalPrompt".
- Revalidación de fuentes, ubicación y métodos.
- Presupuesto de contexto.
- Evidencias de procedencia.

No se sustituyó el compositor profesional existente.

No certificado.

G09 — Persistencia de evidencias del prompt

Commit: "27d3ee6970d30dc2117bde87addaf0a02df9b611"

Archivo modificado:

"apps/server/src/engine/cognition/v2/prompts.ts"

Adaptación realizada por GPT a partir del código de PR144:

- Campos opcionales "turnContext" y "turnContextDigest".
- Incorporación de evidencias al digest del prompt.
- Comprobación de integridad durante la recuperación.
- Adaptación de la lectura de evidencias históricas.

Se pretendió conservar la compatibilidad con los prompts anteriores.

Esta compatibilidad no ha sido comprobada mediante tests.

G10 — Cableado del runtime Fast

Commit: "65aefc4357212a6a85f25ea0c84e1930fe487438"

Archivo modificado:

"apps/server/src/engine/cognition/v2/runtime.ts"

Adaptación realizada por GPT:

- Puerto opcional "turnPromptPorts".
- Preparación del contexto transversal.
- Incorporación al presupuesto global del prompt.
- Revalidación previa al registro y durante streaming.
- Persistencia de evidencias cuando el bloque aparece en el prompt final.

Este es el commit de mayor riesgo de la intervención.

El puerto no está montado mediante adaptadores reales. La interfaz tampoco está conectada al productor de navegación.

Debe revisarse especialmente la interacción con los circuitos existentes de contexto profesional, workspace autorizado, interlocutores, revocaciones, streaming y presupuesto.

Último head conocido tras la intervención de GPT: "65aefc4357212a6a85f25ea0c84e1930fe487438".

No asumir que sigue siendo el head remoto actual.

5. Problemas concretos que Claude debe revisar

P01. Procedencia incorrectamente establecida

GPT no demostró que PR144 fuera la versión definitiva del patrimonio de contexto transversal hasta MT63.

Hay que contrastar cada archivo recuperado con los entregables originales y posteriores.

P02. Dependencias ausentes

En la rama examinada no existían:

- "engine/cognition/v2/turn-ports.ts"
- "engine/cognition/v2/longitudinal/method-store.ts"
- "engine/cognition/v2/longitudinal/notebook-method-source.ts"
- "engine/cognition/v2/longitudinal/notebook-method-key.ts"
- "packages/domain/src/company-exercises.ts"

GPT detectó estas ausencias, pero continuó integrando otras capas.

No deben recuperarse automáticamente desde PR144. Primero hay que identificar dónde fueron resueltas en las campañas originales.

P03. Circuito incompleto

No existe certificación de un recorrido completo:

Interfaz → snapshot → transporte → identidad autenticada → resolución autorizada → contexto → prompt → Fast → respuesta.

El código recuperado no equivale a una funcionalidad terminada.

P04. Riesgo de regresión en runtime

La preparación del contexto puede fallar si llega una propuesta de navegación sin puertos instalados.

También deben comprobarse:

- Presupuesto y omisión de bloques.
- Correspondencia entre evidencia y texto servido.
- Revalidación de fuentes durante streaming.
- Latencia introducida por las lecturas repetidas.
- Compatibilidad con los prompts históricos.
- Comportamiento ante revocaciones.
- Separación entre tenants, actores e interlocutores.
- Posible duplicación de productores de contexto.

No se afirma que estos defectos estén demostrados. Son puntos de riesgo no certificados.

P05. Falta de disciplina de convergencia

GPT no generó los recibos correspondientes a cada unidad F01 ni cerró formalmente sus misiones.

No debe considerarse F01 completada.

6. F00-U02: estado real

GPT inspeccionó:

- "tests/transversal/ag02/intent.test.ts"
- "tests/setup.ts"
- "package.json"
- Implementación del clasificador de intención.

No encontró una causa localizada demostrable que justificara modificar el test.

El problema reportado es que "--test-force-exit" puede producir recuentos variables y omitir resultados.

Sin ese parámetro se habían comunicado ejecuciones de 88/88.

GPT no reprodujo el problema, no modificó el test y no escribió el recibo final de U02.

F00-U02 sigue pendiente de diagnóstico reproducible y certificación.

Workers Builds también presentaba un fallo preexistente comunicado por Claude.

7. Plan de misiones acordado

Se había acordado una estimación de 14 misiones totales:

Fase| Misiones
F00 — Baseline y certificación| 2
F01 — Chat y contexto transversal| 2
F02 — Documentos y conocimiento| 3
F03 — Planificación y Estudio| 1
F04 — Comunicaciones y efectos| 1
F05 — Empresa, SOP y analítica| 2
F06 — Code y observabilidad| 1
F07 — Certificación y despliegue| 2
Total| 14

F00-U01 fue considerada completada.

El resto no debe contabilizarse como completado por las intervenciones posteriores de GPT.

Esta estimación debe contrastarse con el plan real hasta MT63, no convertirse en una nueva campaña independiente.

8. Instrucciones de recuperación para Claude

Paso 1. Congelar la situación actual

Identificar main, rama de convergencia, PR161 y head remoto actual.

Preservar todos los commits de GPT para auditoría. No resetear ni forzar pushes.

Paso 2. Reconstruir el mapa exacto de convergencia

Leer el handoff original, los recibos, contratos y entregables correspondientes a MT00–MT63.

Especial atención a MT58–MT63 y sus ramas de origen.

Identificar qué patrimonio está:

- Ya integrado.
- Pendiente de integración.
- Sustituido por una versión posterior.
- Duplicado.
- Incompleto.
- Bloqueado por un defecto demostrado.

Paso 3. Auditar los diez commits de GPT

Comparar cada modificación con el patrimonio original y con el código vivo.

Clasificar cada commit como:

- KEEP: recuperación correcta y necesaria.
- FIX: recuperación válida con adaptación defectuosa.
- REVERT: duplicación, desviación o regresión.
- SUPERSEDED: existe una versión posterior que debe prevalecer.

No conservar código por el mero hecho de estar escrito.

Paso 4. Retomar la convergencia original

Recuperar los componentes existentes mediante el mecanismo apropiado para cada caso.

Preservar las integraciones posteriores y los contratos vigentes.

Escribir código nuevo únicamente para resolver incompatibilidades o defectos reales demostrados.

No crear un nuevo circuito de contexto si ya existe uno completo en otra rama.

Paso 5. Certificar

El founder había decidido que Freebuff ejecutara mecánicamente las comprobaciones finales:

- Typecheck.
- Tests.
- Comprobaciones de navegador.
- Verificaciones adicionales exigidas por el plan original.

Freebuff no debe tomar decisiones arquitectónicas ni modificar código.

No considerar suficiente un exit 0 si existe evidencia de tests omitidos.

9. Estado operativo final de la intervención GPT

- Diez commits realizados: uno documental y nueve relacionados con código y tests.
- Ningún merge a main realizado por GPT.
- Ningún despliegue realizado por GPT.
- Ninguna prueba ejecutada por GPT durante esta intervención.
- Ninguna certificación funcional de F01.
- Ninguna modificación de credenciales.
- Ninguna migración aplicada.
- Ninguna comprobación completa de MT59–MT63.

La intervención queda detenida.

10. Mandato del founder

Terminar la convergencia con precisión, en el mínimo número razonable de macroturnos, sin reconstruir el trabajo de las campañas anteriores.

El objetivo no es salvar los commits de GPT.

El objetivo es salvar, consolidar y certificar el patrimonio real de AgntiaPro hasta MT63.