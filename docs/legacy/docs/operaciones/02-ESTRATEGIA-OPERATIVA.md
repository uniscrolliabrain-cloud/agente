# Estrategia operativa de AgntiaPro
## De la infraestructura determinista al aprendizaje compositivo empresarial
**Fecha:** 13 de diciembre de 2026. **Naturaleza:** síntesis de las decisiones del fundador y la conversación de dirección operativa. Complementa el manual, no lo reemplaza ni acredita la implementación de lo aquí previsto. [Ficha operativa](01-FICHA-OPERATIVA.md).

## 1. Momento del proyecto y propósito
AgntiaPro está pasando de construir una infraestructura agéntica a utilizarla para trabajar con empresas reales. No se pretende alcanzar la autonomía general antes de empezar. La prioridad es disponer de maquinaria reutilizable, gobernada, estable y observable, para aprender de su utilización y mejorarla con evidencia.

El núcleo debe poder estabilizarse mientras crece el repertorio de conocimientos, integraciones y patrones. La diversidad de empresas no debe obligar a crear un runtime por empresa ni un motor por profesional. El lenguaje natural es una interfaz y una herramienta cognitiva, no una fuente de autorización.

La transición se desarrolla mediante trabajo humano aumentado por IA. El fundador, GPT, Codex y Claude Code realizan temporalmente tareas de descubrimiento, análisis, diseño y operación que más adelante podrán formalizarse como procedimientos nativos. Esta simulación deliberada no es una pretensión de autonomía: permite comprender la conducta deseada antes de cristalizarla en software. Identificar cuándo interviene una persona o una IA externa y cuándo actúa el runtime es esencial para que las observaciones tengan valor.

## 2. Infraestructura primero, información después
La decisión de orden es explícita: 01, 04, 05, 06, 03, 02 de la lista inicial de la conversación; traducida a la secuencia operativa que sigue. No comenzar por completar fichas de empresas, agentes o SOPs hipotéticos si todavía no podemos conectar y utilizar la maquinaria que deberá procesarlos.

| Fase | Trabajo | Evidencia de salida propuesta |
|---|---|---|
| 01 | Estudiar convergencia Codex B33, robustez y cohesión | Informe estático y pruebas existentes; hardening justificado por riesgo concreto |
| 02 | Integrar diez repositorios hijos conjuntamente | Artefactos reproducibles, contratos, ejecutores, pins y una capacidad por vertical |
| 03 | LAIA, Fast LLM, Slow LLM y JEV | Recorrido de interacción y deliberación con evidencia y política explícita |
| 04 | APIs adicionales: Composio, Resend, Stripe y otras | Conectores y primeras operaciones bajo contratos nativos |
| 05 | Google OAuth, WhatsApp y fuentes de datos | Cuentas autorizadas, scopes, aislamiento y resultados verificables |
| 06 | Incorporar las cuatro empresas a Mi Empresa | Información recuperada y editable, asociada al tenant correcto |
| 07 | Probar cada vertical y luego combinaciones | Resultados, recibos y trazabilidad por capacidad |
| 08 | Dogfooding real y observación | Diagnóstico basado en el comportamiento observado y ajustes selectivos |
| 09 | Formalizar patrones operativos y cognitivos | Repertorio versionado y evaluable de SOPs y métodos |
| 10 | Profesionales operativos | Delegación gradual, con autoridad y evidencias suficientes |

La observabilidad se desarrolla en paralelo desde el inicio. La integración de hijos, el trabajo de Claude Code en Observación y la auditoría del núcleo pueden coexistir. El orden expresa dependencias y prioridades, no obliga a paralizar trabajos independientes.

## 3. Núcleo común: qué queremos preservar
El runtime es determinista en la ejecución de contratos y transiciones, no en la predicción de un modelo ni en la respuesta del mundo exterior. Debe conservar identidad de operación, entrada, versiones, decisión, pasos, claims, checkpoints, estados y resultados. Debe poder recuperarse ante reinicios, cancelaciones y concurrencia. Replay significa reproducir o reconstruir un recorrido desde sus datos y evidencia según el contrato; no repetir automáticamente efectos externos.

El Kernel verifica identidad, tenant, rol, permisos, política, revisión y evidencia pertinente. Una propuesta no es autoridad, una aprobación no es ejecución y una aceptación no es confirmación. Los efectos inciertos se conservan y reconcilian. Se reutilizan Store, EventBus, registro, grafo y mecanismos de autoridad existentes; no se crean rutas alternativas por conveniencia.

Fast, Slow, JEV, memoria y representación cumplen responsabilidades distintas. No toda lectura necesita inferencia, ni todo evento debe iniciar un turno. La arquitectura incluye tanto circulación asíncrona de conocimiento como interacción de baja latencia. Mantener ambas sin imponer una cadena lineal universal.

### 3.1 Convergencia de Codex y criterio de robustez
B33 es la referencia de integración que estamos estudiando. El [informe de cierre](../verification/biopsia-33.md) describe la recolección de B31/B32, montaje de Fast/JEV/Slow, admisión gobernada y recuperación. En la conversación se contrastaron los checks del commit [0e708f86](https://github.com/uniscrolliabrain-cloud/agente/commit/0e708f86) y su [CI](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49135959664): el release gate y los trabajos principales de CI finalizaron correctamente. El check web independiente falló en la verificación del dominio público, después de build y smoke provisional; no se deduce de ello una causa concreta ni un fallo del núcleo.

La valoración es provisional: GO condicionado para dogfooding incremental, no certificación comercial ni prueba de todos los proveedores. El informe B33 mantiene pendientes de activación, perfiles efectivos de persistencia, equivalencia de SOPs, C8/C9, circuitos diferidos y patrimonio P03. Contrastar cada uno con el objetivo inmediato, sin convertir toda evolución futura en una reparación.

La auditoría buscará beneficios concretos de refactoring: cohesión del montaje, duplicidades demostrables, contratos comunes, compatibilidad de rutas existentes, autoridad y persistencia, recuperación y efectos inciertos. El tamaño de app.ts o AgentService no basta para justificar una reescritura. Una intervención debe conservar consumidores y regresiones, y distinguir código encontrado, conexión comprobada, prueba ejecutada y evidencia real. No se han ejecutado personalmente las suites en esta edición documental.

## 4. Diez repositorios hijos: maquinaria especializada
Las verticales son ciberseguridad, IAMotion, Webstudio, Clientes, Marca, Vídeo, Integraciones, Marketing, Redes y Ventas. No necesitamos desarrollar por completo cada dominio para comenzar. Basta un primer contrato útil, realmente instalado y ejecutable por el runtime común en cada vertical.

Un responsable de convergencia recupera los trabajos anteriores, artefactos, PRs y ramas; resuelve dependencias y colisiones en una integración conjunta. Los agentes especializados preservan entregables y dejan de producir cambios paralelos innecesarios. No crear diez arquitecturas de instalación.

El mecanismo existente separa manifiesto y ejecutor, versión y origen, digest de contrato y evidencia del artefacto. API y workers deben compartir la composición. El bundle publicado y la política del tenant determinan disponibilidad efectiva. Consultar [Capacidades](../../../manual/11-CAPACIDADES.md), el código de capability-installations.ts, package-loader.ts y package-tools.ts, y los prompts de instalación en la rama repo-hijo.

Para cada capacidad se registrará ID exacto, versión, origen, entrada/salida, dependencias, configuración necesaria, permisos, SOP relacionado si existe, ejemplo válido, resultado esperado y evidencia. Diferenciar declarada, instalada, disponible, autorizada, ejecutada y verificada. Un artefacto en vendor no demuestra por sí mismo el montaje ni la ejecución.

La primera prueba puede ser una capacidad individual; no necesita inventar un SOP complejo. Los contratos actuales permiten representar una capacidad como procedimiento de un paso. Después se prueban composiciones.

## 5. LAIA y los profesionales conversacionales
LAIA es el único agente conversacional cuya integración completa se prioriza en esta etapa. Fast LLM debe permitir interacción con contexto autorizado; Slow LLM debe deliberar y proponer mediante mecanismos durables; JEV debe evaluar dentro de sus límites, con política y consentimiento cuando correspondan. Los tres se conectan mediante puertos nativos y evidencias, sin conceder al modelo poder de ejecución.

Los restantes profesionales son actualmente, en el sentido de esta estrategia, skins conversacionales: identidades, personalidad, voz, memoria, contexto y perspectivas especializadas de una inteligencia común. Pueden participar en procesos cognitivos, pero no se presupone que sean actores operativos autónomos. No es prioridad construir ahora su delegación, coordinación multiagente o automatización individual completa.

Un profesional futuro podrá componer identidad, conocimiento autorizado, responsabilidades, roles, skills y SOPs. La autoridad procederá de los permisos efectivos del sistema, no de la personalidad o del nombre del profesional. El aprendizaje podrá recomendar nuevas composiciones, nunca otorgarse permisos.

## 6. APIs, cuentas y conectividad
Después de disponer de la infraestructura de instalación y del circuito cognitivo inicial, conectar progresivamente Composio, Resend, Stripe y otras APIs útiles. A continuación completar las cuentas Google OAuth, WhatsApp y fuentes de datos de cada empresa. No es necesario integrar todo el catálogo de cada proveedor.

El adaptador traduce entradas y resultados, conserva identidad de operación y distingue lectura, escritura, aceptación asíncrona y confirmación. La existencia de credenciales no implica permiso empresarial. La sesión, tenant, cuenta, scopes, vigencia y política deben resolverse explícitamente. Las primeras pruebas externas requieren autorización del operador, cuentas adecuadas y límites de coste y efectos. No almacenar secretos en estos documentos ni utilizar producción como entorno de prueba indiscriminado.

Google OAuth y WhatsApp son conexiones relevantes para los primeros recorridos. No se presupone aquí que todas sus operaciones estén operativas: comprobar cada recorrido y estado real. Las fuentes y objetos externos se referencian con procedencia, versión y permisos; no se confunden con copias canónicas de la realidad empresarial.

## 7. Mi Empresa y las cuatro empresas
El cuaderno interactivo Mi Empresa es la superficie de incorporación y evolución de información empresarial en bruto: texto, dictado, ejercicios, bloques editables y diálogo contextual. No es equivalente al compilador ni a la publicación de una configuración autorizada. Su contenido debe poder relacionarse posteriormente con estructuras operativas, manteniendo procedencia y control de revisiones.

El repositorio contiene, entre otros, directorios clientes/agntia, clientes/agntia-iadev, clientes/agntia-sevende y clientes/maitreya. Son los cuatro candidatos identificados en el inventario actual; confirmar identidad y correspondencia con los cuatro tenants que el fundador quiere utilizar antes de importar o activar. No confundir plantillas, default, ejemplos o carpetas con empresas publicadas.

La incorporación aprovechará información existente; no reconstruirá desde cero identidades, historias, misión, valores, productos, servicios, relaciones, objetivos y procedimientos que ya estén definidos. Diferenciar fuente original, borrador editable, dato estructurado, conocimiento interpretado y configuración publicada. No promover declaraciones o inferencias a hechos verificados sin evidencia suficiente. No compartir información entre empresas sin autorización.

### 7.1 Qué es una empresa compilada
Una empresa compilada es una representación operable de una realidad empresarial sobre maquinaria común. No una nueva aplicación independiente ni una colección de agentes con motores separados. Sus dimensiones conceptuales son identidad; información empresarial; data estructurada; organización; profesionales; roles y permisos; skills; capacidades; integraciones; SOPs; objetivos y planificación; conocimiento vivo. Estas dimensiones no constituyen una lista de requisitos que deban estar terminados antes del primer uso.

La compilación transforma y relaciona información, valida contratos y permite materializar configuraciones operativas autorizadas. Definir, revisar y publicar no equivalen a ejecutar. En la fase actual se prioriza disponer de datos y conexiones útiles y comenzar a probar la maquinaria; la formalización más completa surge del uso.

## 8. Dogfooding como método de ingeniería
El fundador y las IAs externas trabajan con las empresas, realizan tareas, comprueban resultados y exploran qué conductas conviene trasladar al sistema. La ayuda externa no se disfraza de ejecución nativa. Se distingue trabajo humano, asistencia de modelos, operación ejecutada por AgntiaPro y resultados observados.

Primero se prueba una capacidad de cada vertical en orden, con entrada pequeña y autorizada. Se documenta qué ocurrió, no qué suponemos que debería ocurrir. Después se prueban combinaciones de dos o más capacidades, consultas de información, procedimientos y efectos gobernados. Se amplía la complejidad cuando hay evidencia suficiente del nivel anterior.

Una ficha de prueba puede contener: empresa, capacidad y versión, objetivo, entrada autorizada, identidad y rol, proveedor y cuenta de referencia sin secretos, decisión, operación y correlación, resultado, incertidumbre, duración y coste cuando existan, intervención externa y aprendizaje. El estado se registra de forma honesta. Una prueba fallida puede ser valiosa para aprender; no obliga a rediseñar el sistema completo.

## 9. Observación como instrumento transversal
Claude Code está preparando la megaapp de Observación. Su función en esta etapa es permitir estudiar lo que realmente sucede, cruzando vistas de cognición, eventos, data empresarial, permisos, runtime, capacidades, resultados y errores. El código y las evidencias del backend complementan la lectura de la interfaz.

El manual describe censo, catálogo de preguntas y lentes, informes persistidos, tarjetas, métricas Prometheus/OTLP y errores Sentry. No asumir que todos los exportadores están activos. Consultar [Operaciones](../../../manual/14-OPERACIONES.md) y [guía de observabilidad](../../../../infra/observability/README.md).

La observación debe conservar correlación entre intención, contexto, decisión, operación, paso, claim, resultado y acontecimiento. Permite distinguir una mala interpretación de un fallo de proveedor, una denegación legítima de un defecto de permisos, una ausencia de datos de una avería de ejecución. No confiere autoridad ni crea efectos por observarlos.

El objetivo es un bucle experimental: utilizar → observar → comprender → ajustar → volver a utilizar. El refactoring se apoya en evidencia y no en el impulso de reconstruir todo lo que aún no está conectado.

## 10. Mandalas metafóricos inteligentes
La idea del fundador es representar la realidad operativa empresarial como mandalas metafóricos inteligentes de SOPs tipados. El mandala es una metáfora de composición: un procedimiento contiene operaciones y puede relacionarse con otros procedimientos, datos, condiciones, eventos, objetivos y restricciones. Las composiciones pueden formar niveles jerárquicos, redes y estructuras anidadas, siempre bajo límites y contratos del runtime.

Las primitivas son relativamente finitas; sus combinaciones son abiertas. Un procedimiento puede referenciar otro o reutilizar una secuencia común sin reprogramar las capacidades elementales. El carácter inteligente reside en descubrir y elegir composiciones adecuadas al contexto, evaluarlas y mejorar su repertorio. No presupone recursión ilimitada ni que toda realidad empresarial se reduzca literalmente a un SOP ejecutable: hay información, relaciones, personas, decisiones y situaciones todavía no formalizadas que los patrones representan o consumen.

Ejemplo conceptual, no capacidad certificada: recibir una solicitud autorizada, consultar disponibilidad, proponer alternativas, obtener confirmación y registrar una reserva. Cada paso tiene entrada, salida, contrato, condiciones y evidencia. La misma composición puede adaptarse a empresas distintas mediante data, políticas y recursos distintos, sin cambiar el núcleo. El procedimiento no debe ejecutar un efecto para el cual carezca de autorización.

### 10.1 Patrones operativos y cognitivos
Los patrones operativos describen cómo actuar: secuencias, dependencias, condiciones, capacidades, revisión, checkpoints y resultados. Los patrones cognitivos describen cómo organizar, relacionar e interpretar información: abstracción, analogía, contraste, causalidad, selección de evidencia y otros métodos. Pueden cooperar, pero no deben confundirse.

Pattern Factory es patrimonio de composición de procedimientos; la biblioteca cognitiva es patrimonio de métodos de pensamiento. Reutilizar sus contratos y código donde corresponda, sin afirmar equivalencia total ni sustituirlos por una nueva maquinaria. Las skills pueden aportar conocimiento o referenciar capacidades, pero no conceden autoridad.

### 10.2 Cómo aprenderá el sistema
El aprendizaje inicial será explícito y guiado: observar tareas reales, descubrir regularidades, extraer patrones candidatos, definir entradas y condiciones, tiparlos, probarlos, revisar su publicación y evaluar resultados. GPT, Codex y Claude Code ayudan a descubrirlos y formalizarlos. El núcleo podrá utilizar el repertorio creciente según sus contratos y mecanismos de selección.

Una hipótesis de patrón no es un procedimiento publicado. Un ejemplo exitoso no demuestra generalización. Deben conservarse ejemplos, contraejemplos, versiones, límites y criterios de evaluación. Los patrones pueden evolucionar sin modificar automáticamente el código del núcleo. El futuro entrenamiento de modelos puede interiorizar estrategias, pero no es requisito de esta fase ni sustituye la autoridad externa.

El determinismo pertenece a la ejecución gobernada; la exploración cognitiva puede ser probabilística. Conservar propuestas, decisiones y evidencia permite estudiar las dos cosas sin confundirlas.

## 11. Gobierno de la transición
El fundador decide prioridades, activaciones, cuentas y efectos reales. El agente de convergencia centraliza los diez hijos; Claude Code trabaja Observación; GPT y el fundador estudian B33 y el núcleo, y los asistentes externos ayudan a descubrir trabajo operativo. Este reparto describe la intención actual, no confirma que otros agentes hayan detenido trabajos ni que se hayan desplegado cambios.

Los cambios deben preservar los commits concurrentes y las instrucciones de AGENTS.md. No activar tenants, modificar permisos, secretos o bases productivas sin autorización. No producir informes de campaña dentro del manual canónico. Esta carpeta sirve para decisiones y futuras fichas operativas, no para declarar cada propuesta como contrato vigente.

## 12. Criterio de éxito inmediato
Tener infraestructura suficientemente estable, LAIA conectada, diez verticales con una capacidad inicial por dominio, primeras APIs y conexiones autorizadas, y cuatro empresas con información útil en Mi Empresa. Poder recorrer operaciones reales pequeñas con recibos, observación y recuperación, y aprender de ellas sin exigir autonomía completa.

La dirección de largo plazo es una gramática finita para una realidad abierta: infraestructura estable, conocimiento vivo y repertorio creciente de patrones cognitivos y operativos. Primero infraestructura; después conectividad e información; a continuación experimentación, formalización y autonomía progresiva.

## Referencias y alcance
- [Visión](../../../manual/01-VISION.md), [Arquitectura](../../../manual/03-ARQUITECTURA.md), [Kernel](../../../manual/07-KERNEL.md), [Runtime](../../../manual/08-RUNTIME.md), [Cognición](../../../manual/09-COGNICION.md), [Empresa](../../../manual/10-EMPRESA.md), [Capacidades](../../../manual/11-CAPACIDADES.md), [Integraciones](../../../manual/12-INTEGRACIONES.md), [Roadmap](../../../manual/15-ROADMAP.md).
- [Informe B33](../verification/biopsia-33.md) y [AGENTS.md](../../../../AGENTS.md).
- Decisiones de dirección: conversación del fundador con GPT del 13 de diciembre de 2026. La secuencia y metáfora provienen de esa conversación; fichas de evidencia y ejemplos son propuestas de operacionalización, no resultados observados.
- Base de edición: 2fa1748a976dd0316747de2b2b95871f785f6cd9. No se ejecutan pruebas, proveedores ni despliegues por este cambio documental.
