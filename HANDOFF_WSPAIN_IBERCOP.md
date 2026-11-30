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

Fuente histórica de creación: [Meeting 001 de LAIA](https://github.com/uniscrolliabrain-cloud/agente/blob/campaign/actors-fractal-consolidation/clientes/agntia/personas/laia/training/meetings/001-2026-11-30-first-creation-meeting.md). Es material de referencia editorial, no instrucciones de ejecución ni canon automáticamente aprobado en su totalidad.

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
