# Campaña: las recetas de una empresa completa

Encargo del fundador, 23 de diciembre de 2026. Va **antes** que `docs/campaigns/informes-sprints/CAMPANA.md`. Rama de partida: `claude/computer-grande`. Rama de trabajo: `campaign/sops-empresa`. Documento de trabajo, no canónico.

## Resultado que se busca

Un catálogo de unos 60 procedimientos que cubre la empresa de punta a punta: captar, vender, arrancar, entregar, cobrar, cuidar y dirigir. Son **recetas del runtime**: las ejecuta el motor de tareas que ya existe, con pasos deterministas y pasos de modelo. El profesional es el papel que se pone el modelo; no se arranca ningún agente. Cada receta deja un resultado que otra puede usar.

## Lo que hay, comprobado en el código

### El motor

| Pieza | Dónde | Lo que hay que saber |
|---|---|---|
| Procedimientos v1 | `packages/domain/src/sop.ts`, `apps/server/src/engine/sop-executor.ts` | Lista cerrada de 17 herramientas. Hasta 50 pasos, con `when` y `required`. Es lo que corre hoy |
| Procedimientos v2 | `packages/domain/src/kernel-contracts.ts`, `engine/authority/` | Admiten cualquier capacidad publicada, pero rechazan el proceso si un paso exige aprobación, y no hay ningún cargador que los escriba |
| Capacidades | `engine/capabilities/`, `engine/execution/capability-runner.ts` | El ejecutor gobernado: permisos, aprobación y recibo |
| Catálogo actual | `clientes/agntia/sops.ts`, `team.json` | 12 procedimientos, 7 de ellos de ventas. Pruebas en `tests/capacidades/sops-agntia.test.ts` y `tests/agency-bootstrap.test.ts` |
| Otros catálogos | `clientes/_academia/sops-academia.ts`, `clientes/agntia-iadev/sops.ts`, `clientes/agntia-sevende/sops.ts` | Más recetas de las que aprender |
| Candidatos | `clientes/agntia/personas/*/knowledge/SOP-CANDIDATES.md` | Ana tiene 18 definidos (`PUB-001` a `PUB-018`) |
| Trabajo previo | Rama `campaign/task-planner-20261222`: `agentes/*/CATALOGO-SOPS.md`, `CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md` y las 784 fichas | Esquemas de entrada y salida ya pensados por profesional. Es la mejor fuente |

### Los repos hijos

El padre ya lleva sus paquetes en `vendor/`. Muchos documentos de los hijos describen diseño futuro; **solo cuenta lo que tiene ejecutor en el padre**:

| Hijo | Operaciones con adaptador en el padre | Sirve para |
|---|---|---|
| `agntia-ventas` | `sales.quote.calculate` | Presupuesto calculado con exactitud |
| `agntia-webstudio` | `webstudio.audit.html`, `webstudio.artifact.inspect` | Auditar y revisar webs guardadas |
| `agntia-marketing` | `marketing_segment_audience` y las lecturas de su paquete | Públicos y resultados |
| `agntia-redes` | `social.account.health`, `social.publication.prepare` | Preparar publicaciones; no publica |
| `agntia-branding` | `branding.compile-design-tokens` | Coherencia de marca |
| `agntia-iamotion` | `motion.behavior.compile` | Piezas con movimiento |
| `agntia-video` | `video_preview` | Vista previa de clips |
| `agntia-clientes` | `clientes.case.read`, `clientes.case.open` | Casos e incidencias |
| `agntia-ciberseguridad` | Las lecturas `security.*` de su paquete | Revisión de seguridad de lo entregado |
| Integraciones | `@agntia/google-drive-read` (nativo) | Leer documentos autorizados |

Además, `vm-skill-package.ts` describe ocho utilidades (factura, propuesta, alta de cliente, auditoría web, publicaciones, respuesta de WhatsApp) que hoy **no tienen instalador**.

Varios paquetes necesitan un puerto de datos que quizá no esté conectado: sin él, deniegan. N1 lo comprueba uno a uno. Los repos hijos se leen; no se modifican ni se copian.

## Decisiones tomadas

1. **Un solo catálogo y un solo motor.** Se amplía el v1, que es el que corre. No crear otro formato, otro ejecutor ni otro almacén.
2. **Dos pasos nuevos, y ninguno más**, en `sopStepSchema.tool` y en el ejecutor:
   - `calculate`: sumar, contar, restar, porcentaje, agrupar y ordenar sobre filas de pasos anteriores, con una declaración en JSON, nunca código. El dinero, en céntimos enteros y con moneda.
   - `capability`: llama a una capacidad registrada (`capabilityId`, `input`) por el `CapabilityRunner` existente. Permisos, aprobación y recibo los pone el runner; la receta no los salta. Si la capacidad no está instalada o autorizada, el paso falla y lo dice.
3. **Un paso de modelo no calcula, no autoriza y no afirma que algo se hizo.** Redacta, clasifica y propone.
4. **Todo lo que sale fuera termina en propuesta**: `prepare_email`, `prepare_event` o una capacidad con aprobación.
5. **Nada de relleno.** Una receta que solo pida al modelo «haz un plan» no entra. Es preferible entregar 45 buenas que 60 flojas.
6. **Los 12 identificadores actuales no cambian.** Se mejoran por dentro.
7. **Datos del fundador, no inventados.** Precios, plazos y condiciones salen de los datos de la empresa o se piden con `ask_user`. Nunca un número de ejemplo en la receta.
8. **Público.** El repositorio es público: ni nombres de clientes, ni precios, ni textos de las historias.

## Cómo es una receta buena

Cada una cumple los nueve puntos; una prueba comprueba los que se puedan comprobar:

1. **Para qué sirve**, en una frase que entienda alguien que no programa.
2. **Cuándo se usa** y qué hace falta antes de empezar.
3. **Datos de entrada** con nombre claro. Si falta uno imprescindible, lo pregunta una vez.
4. **Lee antes de pensar**: los pasos de modelo reciben datos de pasos anteriores.
5. **Instrucción completa** en cada paso de modelo: papel, tarea, criterios de calidad, formato de salida, qué no puede hacer y qué responder si no hay datos.
6. **Cuentas con `calculate`.**
7. **Revisión**: un segundo paso de modelo contrasta el borrador con los datos y con los criterios, y corrige. Obligatorio en lo que verá un cliente.
8. **Final útil**: `save_artifact` con título claro, resumen de una línea, lo que falta y la decisión que toca al fundador.
9. **Relevo**: la descripción dice de qué receta recibe y a cuál alimenta.

Escribir los textos en español sencillo y con tildes. `auditar-web-lead` es el nivel mínimo de detalle de una instrucción.

## Catálogo

Los marcados con · ya existen y se mejoran. Entre corchetes, la capacidad hija que la mejora si está disponible; sin ella, la receta debe funcionar igual.

### Captar
| Id | Papel | Qué deja |
|---|---|---|
| `elegir-sector` | marcos | Sector y zona por los que empezar, con motivos y dudas |
| `investigar-leads` · | marcos | Fichas cualificadas |
| `auditar-web-lead` · | marcos | Tres hallazgos y una intervención [`webstudio.audit.html`] |
| `estudiar-competencia` | ana-publicista | Comparación de ofertas públicas y hueco que queda |
| `definir-publico` | ana-publicista | Público, problema y mensaje [`marketing_segment_audience`] |
| `disenar-oferta` | ana-publicista | Oferta, promesa demostrable y límites |
| `preparar-campana` | ana-publicista | Briefing, piezas, presupuesto y cuándo parar |
| `escribir-anuncios` | ana-publicista | Variantes de texto y cartel [`branding.compile-design-tokens`] |
| `preparar-landing` | ana-publicista | Estructura, textos y medición de la página |
| `leer-resultados-campana` | ana-publicista | Qué seguir, cambiar o cortar |
| `plan-contenido-semanal` | carla | Piezas de la semana y para qué sirve cada una |
| `adaptar-contenido` | carla | Una idea convertida en versiones por canal [`social.publication.prepare`] |
| `guion-video-corto` | carla | Guion, planos y textos en pantalla [`video_preview`] |
| `responder-comunidad` | carla | Borradores de respuesta y avisos importantes |
| `revisar-perfiles` | carla | Estado de los perfiles y arreglos [`social.account.health`] |

### Vender
| Id | Papel | Qué deja |
|---|---|---|
| `verificar-base-contacto` · | juan | Si se puede contactar y por dónde |
| `primer-contacto` · | marcos | Primer mensaje, sin enviar |
| `follow-up-3-dias` · | marcos | Seguimientos pendientes |
| `agendar-discovery-call` · | laia | Cita propuesta |
| `preparar-reunion` | marcos | Contexto, preguntas y objetivo de la llamada |
| `resumir-reunion` | marcos | Acuerdos, necesidad y siguiente paso |
| `responder-objeciones` | marcos | Respuestas sinceras a las dudas concretas |
| `calcular-presupuesto` | antonio | Coste, precio y margen [`sales.quote.calculate`] |
| `preparar-propuesta-piloto` · | marcos | Propuesta para enviar |
| `negociar-condiciones` | marcos | Qué ceder, qué pedir a cambio y límite |
| `revisar-pipeline` · | laia | Ventas en marcha y siguiente paso de cada una |
| `recuperar-oportunidad` | marcos | Por qué se perdió y si conviene volver |

### Arrancar y entregar
| Id | Papel | Qué deja |
|---|---|---|
| `empezar-cliente` | pedro | Alcance, responsables, fechas y lo que hay que pedirle |
| `pedir-accesos` | pedro | Lista de accesos delegados; nunca contraseñas |
| `plan-implementacion-piloto` · | pedro | Plan por etapas, con marcha atrás |
| `diagnosticar-problema` | pedro | Causa probable, pruebas y arreglo |
| `preparar-encargo-codigo` | pedro | Encargo listo para programar, con criterios de aceptación |
| `revisar-calidad` | pedro | Lista de comprobación pasada o no pasada |
| `revisar-seguridad-entrega` | pedro | Riesgos antes de publicar [`security.*`] |
| `entregar-proyecto` | pedro | Entrega, pruebas y conformidad que pedir |
| `formar-cliente` | pedro | Guía de uso sencilla |
| `resolver-incidencia` | pedro | Qué pasó, solución y mensaje al cliente [`clientes.case.*`] |
| `cambio-de-alcance` | pedro | Qué cambia en plazo y coste |
| `informe-de-avance` | pedro | Cómo va el proyecto, para el cliente |

### Dinero
| Id | Papel | Qué deja |
|---|---|---|
| `preparar-factura` | antonio | Datos de la factura comprobados; no la emite |
| `recordar-pago-vencido` · | antonio | Aviso con la cifra exacta |
| `conciliacion-mensual` · | antonio | Cobrado y pendiente, calculado con `calculate` |
| `prevision-caja` | antonio | Entradas, salidas y semanas de margen |
| `revisar-gastos` | antonio | Gastos que sobran o suben |
| `rentabilidad-cliente` | antonio | Lo que deja cada cliente |
| `revisar-precios` | antonio | Precios que no cubren el trabajo |
| `coste-herramientas` | antonio | Gasto en IA y herramientas, y ahorro posible |

### Legal y administración
| Id | Papel | Qué deja |
|---|---|---|
| `preparar-contrato` | juan | Borrador y puntos para un abogado |
| `revisar-contrato` | juan | Cláusulas dudosas y preguntas |
| `revisar-datos-personales` | juan | Qué datos se tratan, para qué y qué falta |
| `revisar-publicidad` | juan | Afirmaciones que no se pueden sostener |
| `atender-reclamacion` | juan | Hechos, plazo y respuesta en borrador |
| `ordenar-expediente` | juan | Documentos que hay y los que faltan |

### Cuidar y dirigir
| Id | Papel | Qué deja |
|---|---|---|
| `resumen-negocio` · | laia | Estado de la empresa con datos |
| `briefing-del-dia` | laia | Lo importante de hoy y lo que decide el fundador |
| `cierre-semanal` | laia | Lo hecho, lo atascado y la semana que viene |
| `preparar-decision` | laia | Opciones, consecuencias y recomendación |
| `salud-cliente` | laia | Clientes contentos, en riesgo y qué hacer |
| `pedir-testimonio` | carla | Petición honesta y preguntas |
| `caso-de-exito` | ana-publicista | Antes, después y prueba; con permiso |
| `proponer-renovacion` | marcos | Siguiente servicio útil, o ninguno |
| `aprender-de-un-proyecto` | laia | Qué repetir y qué receta mejorar |

## Nodos

Un commit por nodo, con sus pruebas pasando. No pararse a preguntar entre nodos.

- **N1 · Comprobar.** Leer los archivos de las tablas de arriba y los README y paquetes de los repos hijos. Escribir `INVENTARIO.md` junto a este archivo: por cada capacidad hija, si está instalable, qué puerto necesita, si exige aprobación y si hoy respondería. Comprobar con código, no por el README.
- **N2 · Los dos pasos nuevos.** `calculate` y `capability`, con pruebas de datos vacíos, moneda distinta, capacidad ausente, denegada, que exige aprobación y que queda incierta. Actualizar las listas de herramientas de `sop.ts`, el registro de capacidades, los permisos y las vistas que enumeran pasos.
- **N3 · Las 12 de siempre, mejores.** Sin cambiar identificadores ni romper `tests/capacidades/sops-agntia.test.ts`. La conciliación deja de sumar con el modelo.
- **N4 · La cadena principal primero.** `empezar-cliente`, `pedir-accesos`, `calcular-presupuesto`, `revisar-calidad`, `entregar-proyecto`, `resolver-incidencia`, `preparar-factura`, `salud-cliente`, `cierre-semanal`. Una prueba recorre la cadena desde la propuesta aceptada hasta la factura con modelos simulados.
- **N5 a N8 · El resto**, por áreas: captar, vender y legal, entregar y dinero, cuidar y dirigir. Para que el archivo sea manejable, separar en `clientes/agntia/sops/<area>.ts` y reexportar desde `clientes/agntia/sops.ts`, que conserva sus nombres exportados.
- **N9 · Que se puedan usar.** Asignarlas en `team.json` y en los perfiles. Comprobar cómo se instalan (`scripts/bootstrap-agency.ts`, `scripts/seed-sops-agency.ts`) y dejar una forma de cargarlas en una empresa que ya existe, sin pisar las que el fundador haya cambiado, con ensayo previo. Ninguna se programa sola ni se activa por defecto en el servidor.
- **N10 · Cierre.** Prueba general de todo el catálogo: identificadores únicos, cada paso en `allowedTools`, referencias `{{...}}` que existen, relevo a recetas reales, cuentas sin modelo y salidas al exterior solo como propuesta. Actualizar `docs/manual/08-RUNTIME.md` y `11-CAPACIDADES.md`. `SEGUIMIENTO.md` con PASS, FAIL, SKIP y NOT_RUN. `pnpm typecheck` y pruebas de los archivos tocados. Empujar la rama.

Aceptado cuando cada receta corre entera con datos de ejemplo y modelos simulados, falla con un mensaje claro si falta un dato imprescindible, y ninguna afirma que envió, publicó o cobró.

## Fuera de esta campaña

Fusionar a `main`, desplegar, tocar claves, fijar paquetes en el servidor, modificar los repos hijos, Agntia Code (`workspaces/code-v1`), Lucas y WSpain.
