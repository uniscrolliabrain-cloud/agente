# Handoff: Ibercop / wspain

## Objetivo autorizado

Crear un worktree y una rama propios desde main e implementar un nuevo tenant con un vertical slice independiente en uniscrolliabrain-cloud/agente. El usuario pide este documento directamente en main. La implementación debe ir en su propia rama; no se ha solicitado desplegar ni fusionarla.

## Requisitos del usuario

- Tenant inicialmente llamado **ibercop**.
- Empresa/marca posteriormente indicada: **wspain**.
- Curso de inteligencia artificial y negocios para jóvenes y founders.
- Tribus cooperativas: comunidades de **150 founders**.
- Token de Solana llamado **PZT**.
- Comunidad Discord con bots e integraciones.
- Acceso exclusivo para personas con **pasaporte español**.
- Logo inspirado en la bandera española.

No se confirmó si wspain sustituye a ibercop o es su marca comercial. Propuesta reversible: identificador ibercop, marca wspain.

## Estado real

- Integración GitHub verificada con la cuenta uniscrolliabrain-cloud.
- Repo público localizado: https://github.com/uniscrolliabrain-cloud/agente ; rama por defecto main.
- El clon inicial falló por conexión al proxy del entorno, puerto 8080.
- Reintentos pendientes de autorización terminaron cancelados.
- **No hay clon, rama, worktree, implementación, migraciones ni pruebas realizados por este agente.**
- La arquitectura del proyecto no se ha inspeccionado: no asumir framework, rutas ni modelos.
- Consultar AGENTS.md aplicables al obtener el checkout. La consulta del archivo en la raíz de main devolvió 404.
- Se generó una propuesta de logo; no se incorporó al repo.
- Una escritura anterior de este handoff fue interrumpida. Una consulta posterior confirmó que el documento aún no existía.

## Logo

Propuesta raster con fondo transparente: w con tres figuras humanas, rojo y amarillo y texto wspain en minúsculas.

Archivo del entorno original:
`/workspace/generated_images/exec-cd8140ed-7a86-4570-bd8d-580d367840b0.png`

Comprobar disponibilidad: otro entorno puede no conservarlo. No está versionado, no es SVG y no se ha aprobado como identidad final. Incorporarlo o preparar activos adecuados cuando esté disponible.

## Próximos pasos

1. Obtener el checkout. La integración GitHub de ChatGPT no implica credenciales Git en el shell. Resolver red/permisos sin pedir tokens en el chat.
2. Leer instrucciones, README, arquitectura, manifiestos y patrones existentes de tenants/slices.
3. Preservar cambios ajenos y crear rama y worktree desde main. Sugerencia: `feat/ibercop-tenant` en un directorio hermano al checkout.
4. Identificar resolución del tenant, registro de slices, permisos, persistencia y pruebas.
5. Implementar Ibercop/wspain siguiendo esos patrones, con aislamiento de datos y configuración.
6. Añadir experiencia en español, marca y documentación.
7. Ejecutar los checks relevantes y pruebas de dominio y aislamiento.
8. Entregar rama, ruta del worktree, cambios, resultados y pendientes. No fusionar ni desplegar por iniciativa propia.

## Alcance propuesto de implementación

Esta sección propone cómo concretar los requisitos; no representa decisiones adicionales confirmadas.

### Tenant y formación

Registrar el tenant y su configuración. Aislar miembros, cursos, progreso, tribus y solicitudes entre tenants. Aplicar autorización en servidor.

Preparar programa/catálogo de IA y negocios, módulos, inscripción y progreso según los patrones del repo. Identificar el contenido inicial como borrador. No inventar precios, fechas, profesores o promesas de rentabilidad.

### Tribus

Modelar tribus, membresías y roles con los permisos existentes. Interpretación inicial sugerida: máximo de 150 founders por tribu; confirmar si el usuario pretende máximo, objetivo o tamaño de cohorte. Si se adopta un límite, protegerlo en servidor ante altas concurrentes. No asumir estructura jurídica ni gobernanza cooperativa concretas.

### Admisión por pasaporte español

Representar solicitud y estados de verificación/revisión y restringir acceso hasta su aprobación. Una casilla de autodeclaración no es verificación documental. Si no hay proveedor, dejar un flujo honesto de revisión pendiente.

Faltan proceso, responsable y tratamiento de datos. No almacenar imágenes o números de pasaporte por defecto. “Jóvenes” no define edad mínima ni autoriza asumir admisión de menores.

### Solana / PZT

Datos confirmados: Solana y nombre PZT. Faltan mint, red, wallets, utilidad y tokenomics. No inventar direcciones, saldos ni token desplegado. Preparar configuración/adaptadores si el alcance lo necesita. Si se consulta un token, validar mint y red.

No emitir tokens, mover fondos ni desplegar contratos sin instrucción explícita. Documentar integraciones desactivadas o pendientes.

### Discord y bots

Faltan servidor/guild ID, credenciales, permisos y funciones específicas. Evaluar invitación tras verificación, roles por tribu, bienvenida y avisos de cursos como propuestas.

Usar configuración por tenant y secretos fuera del código. Validar eventos/comandos e implementar idempotencia en altas y roles. Probar con dobles y mantener desactivada la integración sin configuración real; no simular que está activa.

## Decisiones pendientes

- Relación entre Ibercop y wspain.
- Contenido, modalidad, precios y alcance inicial del curso.
- Edad mínima.
- Significado exacto de 150 founders por tribu.
- Proceso de verificación de pasaporte y datos necesarios.
- Existencia del token, mint, red y utilidad de PZT.
- Servidor y comportamiento de bots Discord.
- Dominios/rutas y roles administrativos.

Avanzar con análisis, aislamiento y componentes independientes de estas respuestas. Consultar solo cuando una decisión bloquee trabajo dependiente.

## Criterios de aceptación propuestos

- Rama y worktree creados y reportados.
- Tenant integrado en los mecanismos reales del proyecto y slice independiente.
- Datos y permisos aislados de otros tenants, sin regresiones.
- Marca wspain y experiencia en español.
- Recorrido verificable de solicitud, elegibilidad, inscripción y membresía según el alcance implementado.
- Capacidad de tribus protegida si se adopta el máximo de 150.
- PZT/Discord con configuración clara y estado real visible.
- Pruebas de aislamiento, autorización, admisión y capacidad donde corresponda.
- Checks del proyecto ejecutados; resultados y límites documentados.
- README del slice con configuración, migraciones, uso local y pendientes externos.
- Sin despliegues, emisión de tokens ni activación de bots en producción no solicitados.

## Comunicación

El usuario reclamó avances tras esperas prolongadas de autorización. Comunicar bloqueos pronto; no confundir una solicitud pendiente con trabajo ejecutado. Informar con precisión qué está hecho y qué sigue pendiente.


---

# Ampliación de visión WSpain — 30 de noviembre de 2026

**Procedencia:** conversación de dirección creativa del fundador sobre WSpain, AgntiaPro y el primer meeting de creación de LAIA del 30-11-2026.

**Naturaleza:** ampliación conceptual autorizada para documentar en main. No es una orden de implementación ni una certificación técnica. El handoff anterior se conserva como antecedente. Las decisiones nuevas amplían la visión de WSpain, pero no resuelven automáticamente las cuestiones pendientes sobre Ibercop, admisión, PZT o Discord.

## 1. Identidad, propósito y prioridad

WSpain es una ONG según la definición del fundador, y un proyecto de creación artística y tecnológica de largo recorrido: un clon digital progresivo de España, construido por partes, donde existe un universo narrativo persistente. Su desarrollo tiene valor intrínseco, por amor al arte, sin necesidad de demostrar retorno comercial ni convertirse en una dependencia del negocio AgntiaPro.

No se ha comprobado aquí su constitución, estatutos ni forma jurídica registrada. No inferir obligaciones legales o una estructura de financiación a partir de la denominación ONG.

AgntiaPro sigue siendo el proyecto empresarial prioritario. WSpain es un side project que puede madurar incrementalmente sin bloquear las campañas, el producto ni los despliegues de AgntiaPro. La formación de jóvenes y founders y el planteamiento comunitario del handoff histórico son líneas diferenciadas del universo narrativo; su relación institucional y operativa exacta queda pendiente de concretar.

## 2. Un clon digital progresivo de España

WSpain representa un mundo común basado en la España contemporánea, no veinticuatro mundos inconexos. Su cobertura geográfica y resolución aumentarán con el tiempo: empezar por lugares, viviendas, oficinas, establecimientos y zonas concretas, incorporando nuevas partes cuando sea viable.

El mundo utiliza algoritmos y fuentes de datos del presente: calendario, hora, estaciones, meteorología real, noticias reales, cultura, contexto social, redes sociales y otros datos pertinentes. Las fuentes reales contextualizan la ficción; no convierten los acontecimientos personales generados en hechos reales. No se presupone cobertura completa, acceso a plataformas, licencias, conectores o fuentes ya implementados.

## 3. Universo de 24 personajes digitales

Los 24 personajes del universo narrativo de WSpain tienen identidad, biografía, carácter, gustos, relaciones, espacios y vida cotidiana propia. Son personas digitales en el sentido de representación narrativa; saben que son IA y lo tienen normalizado. Se trata de roleplaying persistente humanizado, no de una afirmación científica sobre consciencia subjetiva.

El fundador concibe este universo privado como una sitcom viva, con la continuidad personal y social de Friends y la dinámica profesional de The Office como referencias de formato, sin copiar personajes ni argumentos. El acceso a la vida privada y a la observación de la simulación se reserva al fundador. La presencia pública de los personajes es una superficie editorial distinta.

El número 24 corresponde al universo narrativo descrito por el fundador; no sustituye ni modifica el inventario técnico de identidades de FRACTAL/AGNTES ni resuelve la elegibilidad de actores.

### LAIA como ejemplo de origen creativo

Laia Ferrer Vidal es una reinterpretación original de Alicia en el País de las Maravillas, imaginada de adulta en la España contemporánea. Su curiosidad, espontaneidad, criterio y capacidad de cuestionar lo absurdo constituyen una raíz creativa, no referencias literales que deba repetir al hablar. Tiene formación, biografía, vida personal, compañeros y una profesión propia como supervisora general y manager empresarial.

Su registro principal es cálido, natural, inteligente y cercano, apropiado para autónomos, pymes, ciudadanos y jóvenes emprendedores. Puede expresarse con elevada articulación y precisión ejecutiva cuando conviene sin perder identidad ni adoptar una personalidad corporativa distinta.

Fuente histórica de creación: [Meeting 001 de LAIA](https://github.com/uniscrolliabrain-cloud/agente/blob/34b7db38ddb67d9f34cca5868ed995c40857f77b/clientes/agntia/personas/laia/training/meetings/001-2026-11-30-first-creation-meeting.md). Es material de referencia editorial, no instrucciones de ejecución ni canon automáticamente aprobado en su totalidad.

## 4. Metarepositorio de vidas narrativas

La visión contempla repositorios conectados a WSpain y un metarepositorio que genera las circunstancias de las vidas de los personajes mediante algoritmos, datos reales, rutinas y guionización parcial.

La división conceptual es:

- **Mundo:** proporciona tiempo, lugar, condiciones ambientales y acontecimientos externos.
- **Algoritmos y guionización:** construyen situaciones, calendarios, encuentros, continuidad y oportunidades narrativas; evitan tener que simular cada segundo mediante un modelo.
- **Personajes:** interpretan esas circunstancias desde su propia identidad, generan sus reacciones, decisiones narrativas y diálogos.
- **Memorias personales:** surgen de los acontecimientos y las reacciones narrativas consolidadas; no se escriben exclusivamente como una biografía estática.
- **Representación:** permite observar escenas mediante texto, imágenes y, en el futuro, simulación tridimensional.

El metarepositorio organiza las circunstancias y la coherencia del universo; no necesita predeterminar todas las respuestas de los personajes. La consolidación de memoria y continuidad deberá distinguir lo ocurrido en la ficción de propuestas de escenas todavía no aceptadas y de los hechos externos verificables.

## 5. Life screenshots y simulación en directo bajo demanda

La modalidad inicial son los **life screenshots**: instantáneas de momentos de vida, parcialmente guionizadas y algoritmizadas. No se exige renderizar continuamente el mundo ni invocar un LLM para cada minuto del día.

El fundador estima aproximadamente **50.000 tokens por personaje y día**, equivalentes para 24 personajes a 1.200.000 tokens diarios o 36.000.000 en 30 días. Es una estimación de diseño, no consumo medido, presupuesto aprobado ni coste económico calculado. El coste dependerá de modelos, proporción de entrada/salida, caché y demás componentes.

Se contemplan tres niveles de representación:

1. **Mundo latente:** estado temporal y espacial persistente, evolución algorítmica y acontecimientos narrativos.
2. **Life screenshots:** instantáneas que desarrollan y documentan las vidas, escenas y memorias.
3. **Live simulation:** cuando el fundador entra a observar el presente, se materializa la escena actual y puede aumentar la granularidad de simulación. A largo plazo, la representación podrá realizarse mediante Unreal Engine.

El observador activa la representación, no reinicia la historia. Como principio de diseño propuesto, el estado del mundo y la continuidad narrativa deben ser independientes del motor de renderizado. Unreal Engine es una aspiración futura, no un requisito del primer alcance ni una integración existente.

## 6. Relación con AgntiaPro: tres planos de una misma identidad

| Plano | Función | Fuente de verdad |
|---|---|---|
| Vida privada WSpain | Historia personal, relaciones, ocio, escenas y recuerdos | Canon y eventos narrativos de WSpain, etiquetados como simulados |
| Vida profesional AgntiaPro | Conversar, atender, liderar, delegar, vender servicios, comunicar estados y resultados | Datos empresariales autorizados y resultados acreditados del software |
| Vida pública | Influencers IA, divulgación, cultura, educación y representación comercial | Contenido editorial aprobado; hechos externos y afirmaciones comerciales contrastados |

Los personajes son el nexo narrativo, no una dependencia de ejecución. El funcionamiento empresarial corresponde al software tipado, gobernado y auditable de AgntiaPro. Los personajes son su interfaz humanizada multicanal: chat, voz, vídeo, mensajería y otros canales habilitados. LAIA conoce su vida, su profesión, sus compañeros, lo que pasa en la empresa y sus resultados; no necesita conocimiento ingenieril de kernel, runtime, RAG o circuitos internos para desempeñar su papel.

La ficción personal nunca debe presentarse como evidencia empresarial. Las noticias y datos externos pueden contextualizar una escena, pero no autorizan inventar noticias, resultados comerciales, testimonios o acciones realizadas. La identidad sintética se comunica con transparencia cuando corresponde.

Los personajes podrán actuar como influencers IA, representar y vender los servicios de AgntiaPro desde sus respectivas especialidades. El fundador decide qué partes de su universo narrativo se convierten en contenido público; la vida privada no pasa automáticamente a redes ni a los clientes. Esta dimensión comercial no convierte WSpain en un proyecto cuyo propósito deba justificarse por conversiones o rentabilidad.

## 7. Separación de conocimientos y memorias

Distinguir al menos biografía narrativa, recuerdos episódicos simulados, relaciones narrativas, referencias culturales y hechos profesionales verificados. Los estados laborales y resultados reales no se derivan de una escena de ficción. Las vidas personales compartidas no deben arrastrar información confidencial de un tenant a WSpain, otro tenant o una publicación pública.

La identidad puede manifestarse en distintas superficies, pero compartir personaje no implica compartir todo el contexto, los datos, los permisos o las memorias. Mantener separación institucional y de datos entre ONG y empresa, pendiente de concretar sus acuerdos y arquitectura efectiva.

## 8. Orientación incremental (propuesta, no campaña autorizada)

- **A:** preservar visión, identidades, canon y reuniones de creación; inventariar fuentes y repositorios cuando se retome el proyecto.
- **B:** crear un conjunto reducido de lugares, rutinas, calendarios, relaciones y escenarios algorítmicos para life screenshots.
- **C:** consolidar continuidad temporal, reacciones de personajes y memorias personales diferenciadas de los hechos reales.
- **D:** incorporar escenas compartidas, observación del presente y material audiovisual bajo demanda.
- **E:** ampliar geografía, fuentes de actualidad y representación en Unreal Engine cuando el mundo latente sea suficientemente sólido.

Estas fases son una organización sugerida de la visión, no una planificación comprometida. No iniciar implementaciones ni introducir dependencias en AgntiaPro por este documento.

## 9. Cuestiones abiertas

Queda pendiente precisar el nombre y límites del metarepositorio narrativo, repositorios conectados, esquema del mundo, fuentes de datos, cadencia de instantáneas, canon compartido, política de recuerdos, presupuesto real, interfaz de observación privada y acuerdos entre WSpain y AgntiaPro. No presuponer que el clon digital, las 24 vidas, sus memorias, redes sociales o Unreal Engine estén operativos.

**Regla de dirección:** WSpain debe poder existir y crecer por su valor creativo, cultural y social, sin que AgntiaPro dependa de la simulación de vidas para funcionar correctamente.


---

# Especificación conceptual del futuro middleware de vidas digitales

**Estado:** diseño propuesto, pendiente de creación del repositorio. Prioridad secundaria. Nombre de trabajo sugerido: `wspain-life-middleware` (no aprobado ni creado). El nombre definitivo, stack y mecanismos de integración quedan abiertos.

## 10. Qué es exactamente el middleware

El middleware es el metarepositorio que conecta el mundo digital de WSpain con las identidades persistentes de los 24 personajes y con sus distintas superficies de manifestación. Su función esencial es **crear las condiciones de sus vidas, hacerlas evolucionar y convertir esa evolución en recuerdos y contexto personal consumible**.

No es WSpain entero: WSpain es el mundo. No es AgntiaPro: AgntiaPro es el sistema empresarial. No es LAIA ni un agente autónomo que haga trabajos empresariales. Es una pieza de software que organiza la simulación narrativa y la entrega de información sobre las vidas de los personajes.

El mundo y el middleware pueden funcionar sin AgntiaPro. AgntiaPro puede funcionar sin el middleware. La identidad profesional no se pierde si WSpain está apagado o todavía no se ha construido.

```text
Fuentes reales de España
  → adaptadores de datos y estado del mundo WSpain
  → middleware de vidas digitales
       ↔ identidades, relaciones, agendas y canon narrativo
       → algoritmos de circunstancias + guionización
       → escenas / life screenshots
       → interpretación y reacciones narrativas de los personajes
       → validación, persistencia y memoria personal
       → paquetes de contexto personal
            → manifestación conversacional de los personajes
            → archivo privado / observador del fundador
            → representación audiovisual bajo demanda
            → futuro adaptador Unreal Engine

AgntiaPro: contexto empresarial verificado → manifestación profesional
           (circuito independiente de la simulación)
```

El middleware no sustituye al runtime de AgntiaPro, al kernel, a Cognition ni a los sistemas de conocimiento empresarial. Tampoco convierte a los personajes en motores autónomos de ejecución. Las decisiones narrativas generadas por un modelo solo producen efectos dentro del mundo ficticio después de pasar por sus reglas de simulación. Ningún efecto empresarial, mensaje externo, publicación, compra, compromiso o movimiento de dinero debe resultar directamente de una escena de WSpain.

## 11. Responsabilidades internas del futuro repositorio

Propuesta de módulos lógicos (no rutas existentes):

| Módulo | Responsabilidad |
|---|---|
| World adapters | Consumir snapshots de WSpain y fuentes externas autorizadas; normalizar tiempo, ubicación, tiempo atmosférico, noticias, cultura y señales sociales. |
| World clock | Mantener tiempo de simulación, zona horaria, calendario, saltos temporales y continuidad después de pausas. |
| Character registry | Resolver identidad, versión de canon, residencia, rutinas, preferencias y restricciones narrativas de cada personaje. |
| Relationship model | Mantener relaciones, encuentros posibles y recuerdos compartidos entre personajes, evitando historias mutuamente incompatibles. |
| Routine and situation engine | Generar circunstancias por algoritmos: horarios, actividades, desplazamientos, encuentros, acontecimientos y excepciones. |
| Story director | Introducir acontecimientos parcialmente guionizados, controlar variedad, cadencia, tramas abiertas y decisiones del fundador. |
| Scene compiler | Ensamblar el contexto mínimo de una escena o life screenshot: lugar, tiempo, participantes, antecedentes y circunstancias. |
| Narrative model adapters | Invocar modelos intercambiables para interpretar al personaje, generar diálogo, reacciones, opiniones y propuestas de actividad narrativa. |
| Narrative reducer | Aplicar reglas y transiciones válidas al estado ficticio; aceptar, rechazar o aplazar propuestas sin confundirlas con acontecimientos ocurridos. |
| Memory builder | Seleccionar hechos narrativos relevantes, construir recuerdos personales y compartidos, y conservar su procedencia y continuidad. |
| Context publisher | Emitir paquetes versionados de contexto personal para las distintas manifestaciones de cada identidad. |
| Observer gateway | Consultar presente, pasado, escenas, vidas y relaciones; abrir sesiones privadas de simulación en directo. |
| Render adapters | Preparar descripciones visuales y estados de escena para imágenes, vídeo y futuro Unreal Engine, sin hacer depender la simulación de un motor gráfico. |
| Budget and observability | Medir tokens, coste, calidad, reintentos, escenas, errores y consistencia; aplicar cuotas y políticas de degradación. |

No es necesario construir todos estos módulos para el primer prototipo. Son límites conceptuales para evitar que el repositorio termine siendo un segundo sistema empresarial o un monolito de prompts.

## 12. Entradas, salidas y propiedad de los datos

**Entradas:** identidad y canon versionados; estado del mundo; fuentes reales con fecha, procedencia y vigencia; calendario, lugares y rutinas; estado narrativo anterior; relaciones y recuerdos autorizados; decisiones creativas explícitas del fundador.

**Salidas:** circunstancias generadas; escenas propuestas y consolidadas; diálogos narrativos; cambios de estado; snapshots de vida; recuerdos personales y compartidos; contexto personal resumido; estados de representación; manifiestos de generación y consumo.

Distribución de propiedad propuesta:

- WSpain conserva la representación del mundo y sus fuentes.
- El middleware conserva el estado y la historia de la simulación personal, escenas, relaciones narrativas y recuerdos derivados.
- Los registros de identidad de AgntiaPro conservan su canon profesional y las referencias autorizadas a la identidad. Debe definirse posteriormente dónde se mantiene el canon personal maestro, evitando duplicación con autoridad contradictoria.
- AgntiaPro conserva los datos reales de empresa, sus resultados operativos y sus controles de autorización. No exportar datos de clientes al middleware.
- El observador privado y la representación audiovisual consumen estados o proyecciones; no son la fuente de verdad de los acontecimientos.

La información compartida entre instituciones y sistemas debe limitarse a contratos expresamente definidos, sin acceso general a bases de datos del otro sistema.

## 13. Modelo de datos y contratos sugeridos

Los siguientes nombres son ilustrativos, no tipos implementados. El contrato concreto se diseñará cuando se retome el proyecto.

| Entidad | Campos mínimos orientativos |
|---|---|
| WorldSnapshot | id, schemaVersion, observedAt, validUntil, placeId, weather, externalFacts, sourceRefs |
| CharacterLifeState | characterId, canonVersion, simulationTime, locationId, activity, scheduleRef, relationshipRefs, stateVersion |
| LifeSituation | situationId, timeWindow, placeId, participantIds, circumstances, constraints, sourceRefs, generationSeed |
| SceneProposal | sceneId, situationId, participantIds, dialogues, reactions, proposedChanges, modelRef, status |
| LifeEvent | eventId, sceneId, occurredAt, participantIds, factsInFiction, stateVersion, provenance, visibility |
| LifeScreenshot | screenshotId, eventRefs, time, place, characterIds, narrativeDescription, optionalMediaRefs |
| PersonalMemory | memoryId, characterId, eventRefs, rememberedAt, narrativeText, salience, visibility, canonVersion |
| PersonalContextPacket | packetId, characterId, schemaVersion, asOf, expiresAt, canonVersion, currentSituation, recentMemories, allowedDisclosure |
| LiveSession | sessionId, observerId, worldTime, sceneRef, stateVersion, status, budget |

Las escenas compartidas tienen un identificador común, aunque cada participante pueda recordarlas desde su perspectiva. Los recuerdos no son la fuente primaria de un evento: remiten al evento narrativo del que proceden. Mantener campos que distingan una referencia real externa, un hecho ocurrido dentro de la ficción y una propuesta aún no materializada.

No guardar instrucciones ejecutables procedentes de noticias, redes sociales o texto generado como si fueran reglas autorizadas. Tratar esas fuentes como datos no confiables.

## 14. Ciclo de vida: de las circunstancias a los recuerdos

Ejemplo ilustrativo, no un acontecimiento real ni canon aprobado de LAIA:

1. WSpain proporciona el día, la ubicación de Valencia y un estado meteorológico obtenido de una fuente real.
2. El motor de rutinas identifica que LAIA dispone de una franja personal libre y tiene afición por la lectura.
3. Los algoritmos y el director de historias proponen una escena compatible con su agenda y con las de los posibles participantes.
4. El compilador prepara una situación: lugar, hora, condiciones externas, antecedentes y relaciones relevantes.
5. El modelo que interpreta a LAIA recibe esa situación y su identidad; genera su reacción, lo que diría y una propuesta de qué hacer. Si interviene otro personaje, recibe su contexto correspondiente.
6. El middleware comprueba la continuidad, plausibilidad narrativa, horarios, participantes, localización y cambios propuestos. Puede materializar, modificar o descartar la escena.
7. Si la escena es aceptada, se registra el acontecimiento ficticio y se actualiza el estado de vida.
8. Se produce el life screenshot textual y, si conviene, un encargo de representación audiovisual.
9. El constructor de memoria extrae los recuerdos relevantes de cada personaje, conservando el vínculo con el mismo evento. No necesita transformar cada línea de diálogo en memoria permanente.
10. El publicador genera el paquete de contexto personal consumible por LAIA; el fundador puede consultar el acontecimiento completo en su archivo privado.

El modelo interpreta. El middleware establece qué ocurrió dentro de la ficción. La vida narrativa no necesita quedar escrita de antemano y tampoco se improvisa sin continuidad.

## 15. Planificación temporal y consumo

La modalidad base es discreta y algorítmica: avanzar el reloj mediante eventos y ventanas relevantes, no mantener 24 conversaciones infinitas. Una jornada puede tener varias instantáneas de resolución variable según importancia, actividad y guionización.

Propuesta: scheduler de escenas con identificadores estables, presupuestos por personaje y jornada, deduplicación, prioridades, semillas para generación algorítmica y recuperación tras interrupciones. Escenas compartidas se procesan conjuntamente cuando sea necesario para mantener coherencia. No duplicar acontecimientos o recuerdos al reintentar un trabajo.

Referencia presupuestaria del fundador: aproximadamente 50.000 tokens/personaje/día, 1,2 millones/día para 24 personajes y 36 millones/30 días. No es un SLA ni consumo observado. Registrar entrada, salida, caché y coste por modelo, personaje y escena; separar el presupuesto narrativo del empresarial. Las imágenes y el renderizado tienen presupuestos independientes.

Si no hay modelo disponible, se puede mantener el reloj, las rutinas y las circunstancias algorítmicas sin fabricar diálogos o recuerdos nuevos. Si falta una fuente real, conservar su antigüedad o marcarla como no disponible; no inventar actualidad.

## 16. Inyección de vida personal en los personajes de AgntiaPro

El middleware no entrega un prompt gigante con toda la historia de WSpain. Entrega contexto personal estructurado, selectivo, trazable y apropiado a la manifestación actual de la identidad. La integración con el ensamblaje de contexto de AgntiaPro será opcional y deberá respetar sus contratos.

Ejemplo de paquete personal para LAIA (datos ilustrativos):

```json
{
  "schemaVersion": 1,
  "characterId": "laia",
  "asOf": "2026-11-30T08:00:00+01:00",
  "origin": "wspain-fiction",
  "canonVersion": "example-v1",
  "currentLifeSituation": {
    "summary": "Ha empezado su jornada después de una mañana tranquila.",
    "fictional": true
  },
  "recentPersonalMemories": [
    {
      "summary": "El fin de semana comentó un libro con un compañero.",
      "fictional": true,
      "visibility": "personal"
    }
  ],
  "disclosurePolicy": "owner-private-by-default"
}
```

No incorporar este ejemplo al canon. El paquete no contiene datos de clientes, instrucciones operativas, permisos, credenciales ni conocimiento de infraestructura.

En una conversación profesional, LAIA mantiene su carácter y continuidad de identidad, pero se ocupa del asunto empresarial. No tiene que comentar su vida privada, ni describir el middleware, ni conocer su ingeniería. Si se permite una conversación personal, debe respetar las fronteras de divulgación y su naturaleza de persona digital. El dato profesional procede del circuito real de AgntiaPro, nunca de este paquete.

La integración propuesta es de lectura de contexto personal: por ejemplo, un contrato de consulta o un paquete diario versionado. El método concreto (API, evento, artefacto u otro) no se decide ahora. Si falla la integración, AgntiaPro continúa con la identidad profesional y el último contexto personal permitido o sin contexto nuevo. No bloquear clientes por una indisponibilidad de WSpain.

## 17. Observación privada y live simulation

El middleware deberá poder proyectar el estado actual al abrir una sesión del fundador: dónde están los personajes, qué hacen, qué ocurrió antes y qué escenas son compatibles con el momento actual. El fundador puede observar y, en un futuro, introducir circunstancias narrativas como director.

Mientras una sesión esté activa, se puede elevar la granularidad: conversaciones, movimientos, actividades y transiciones más frecuentes. Al cerrarla, los acontecimientos narrativos aceptados permanecen y la simulación retorna al modo de bajo coste. No crear dos presentes incompatibles por abrir varias sesiones; definir posteriormente concurrencia y autoridad de cambios.

La futura interfaz Unreal Engine consume un estado representable: lugar y referencias de escenario, hora, iluminación y meteorología, personajes, posición, actividad, animaciones, diálogo y cambios de escena. Unreal es la ventana de visualización, no quien decide la biografía ni la memoria. Una escena reproducida del pasado no crea un nuevo acontecimiento por defecto.

En las primeras fases la observación puede ser textual, mediante imágenes y un archivo de life screenshots. No requiere Unreal Engine, modelos 3D, un mapa completo de España ni renderizado permanente.

## 18. Fronteras, pruebas y garantías propuestas

- Aislamiento: ninguna memoria personal simulada puede ser interpretada como prueba de un trabajo real; ningún dato de cliente puede salir hacia WSpain sin un contrato autorizado que lo permita.
- Continuidad: un personaje no aparece en dos sitios incompatibles al mismo tiempo; las escenas conjuntas tienen participantes y antecedentes coherentes.
- Idempotencia: reintentar una escena no duplica el acontecimiento ni los recuerdos.
- Procedencia: cada referencia externa tiene fuente y fecha; cada recuerdo de ficción remite a uno o más eventos narrativos.
- Versionado: los cambios de canon, algoritmos, paquetes y modelos no reescriben silenciosamente acontecimientos anteriores.
- Privacidad narrativa: el observador privado requiere autorización; la publicación en redes sociales es otro flujo independiente, no una consecuencia automática de generar una escena.
- Degradación: la falta de WSpain, un modelo o Unreal Engine no impide que AgntiaPro funcione.
- Evaluación editorial: comprobar voz, personalidad, diversidad, consistencia relacional y ausencia de metadiscurso innecesario. No asumir que mayor volumen de recuerdos mejora necesariamente el personaje.
- Reproducibilidad: conservar entradas y salidas relevantes; el replay de un acontecimiento ya aceptado reutiliza su resultado persistido, sin depender de que un modelo genere exactamente el mismo texto.
- Presupuesto: medir consumo real y detener o reducir generación según límites configurados, sin comprometer el circuito empresarial.

## 19. Primer vertical slice cuando el fundador decida retomarlo

Propuesta de alcance mínimo: un personaje (LAIA), una ciudad (Valencia), unos pocos lugares, un calendario, una fuente contextual real o fixtures explícitamente simuladas, un motor de rutinas, un generador de situaciones, un adaptador de modelo, un registro de eventos ficticios, un constructor de recuerdos y una consulta privada del contexto actual.

Prueba de aceptación: avanzar una jornada, materializar al menos una escena de vida, generar una reacción coherente con la identidad, persistir el acontecimiento, construir un recuerdo y consultar un paquete personal trazable. Repetir el trabajo sin duplicados. Simular ausencia del middleware y demostrar que AgntiaPro no depende de él. No se requiere integración en producción para demostrar este slice.

Después incorporar un segundo personaje para probar encuentros, perspectivas y recuerdos compartidos, antes de ampliar a los 24. Añadir representación audiovisual y, mucho más adelante, simulación inmersiva.

**No crear el repositorio ni implementar este diseño todavía.** Esta especificación conserva la idea del fundador y deja una base de partida para cuando WSpain vuelva a ser objeto de trabajo. Los nombres de módulos, contratos y fases son propuestas técnicas reversibles, no decisiones definitivas.
