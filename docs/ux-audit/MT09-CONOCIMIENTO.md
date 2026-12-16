# MT09 — Conocimiento
Base auditada: 410be41a962fd566844ac7ff350326c4a1e6c5fe. Auditoría estática. Sin Spatial, código funcional ni nuevas ramas.

## Corrección de clasificación de campaña
Los identificadores anteriores CM/ES/AP/FO/CH/TA/CO/DO representan capacidades funcionales o unidades de lógica, no necesariamente programas independientes. Se conserva toda la granularidad de los 73 requisitos anteriores. A partir de este MT se distinguen workspace, miniprograma con lógica propia, capacidad y regla de presentación. La consolidación final determinará agrupaciones y ramas, sin eliminar requisitos. No crear un servicio por capacidad.

## 1. Inventario real
Ruta apps/web/src/workspaces/knowledge-v1/. KnowledgeWorkspace.tsx bifurca DemoKnowledge y RealKnowledge. MT00 identifica piloto opt-in; no asumir activación universal.
| Componente | Existe | Carencia |
|---|---|---|
| RealKnowledge.tsx | consulta de cinco clases de memoria, filtro títulos, detalle y revalidación | lectura parcial, no biblioteca editorial ni edición |
| StudyPanel.tsx | consulta de relaciones desde referencia autorizada, navegación entre vecinos | lista de relaciones, no mapa global ni contenido completo de cada vecino |
| knowledge-read-model.ts | validación tenant, revisión, lifecycle, expiración y tipo | no censo, no catálogo editorial, validación de evidencia superficial |
| study-read-model.ts | hasta 50 nodos/250 aristas, identidad por ID/revisión/tipo, autoridad none | solo derived_from, no relaciones comerciales ni permiso operativo |
| KnowledgeWorkspace demo | árbol, favoritos, actividad, cuadernos, chat contextual, edición home | estado local y fixtures |
| LibraryHome.tsx | doce áreas descriptivas, recientes, atención, cuadernos | IDs y etiquetas de estado fijos, no actividad real |
| ArticleEditor.tsx | seis tipos de bloque, edición, orden, duplicación, links, referencias entrantes | no persistencia, versiones ni publicación |
| api/cognitive-knowledge.ts | GET memorias/referencias/grafo | no búsqueda semántica, edición ni catálogo de artículos |
| ChatDock/ChatSheet demo | chat local con respuesta fija | reutilizar chat real MT05, no crear otra conversación ficticia |

## 2. Contratos y fuentes existentes
apps/server/src/cognition-v2-routes.ts: identity deriva tenant/actor/owner mediante runtime.identity. GET /memories?kind&limit=50 llama recall y revalida cada referencia y autorización, devuelve degraded si límite superado. No es paginación ni listado total. GET /references/:id resuelve referencia autorizada. GET /graph/:id?projection=study&revision=N consulta vecinos a profundidad 2, exige raíz exacta, filtra memory/card/claim y derived_from, devuelve authority:none, sourceAsOf:null y truncated. El cliente valida raíz, endpoints y pertenencia tenant. No es grafo de toda la empresa.
DELETE /references/:id existe y revoca proyección y emite evento en transacción; no equivale a borrar artículo, archivo físico ni historial. Verificar autoridad específica de revocación y consecuencias antes de ofrecer acción.
POST /working crea memoria de trabajo con TTL 300000 ms; no usar como persistencia de biblioteca. POST /attention selecciona contexto con maxTokens/maxRefs. POST /rag/prepare usa fuente preparada si configurada. POST /snapshots crea contexto; lectura posterior disponible. POST /slow encola análisis con contexto autorizado y 1–30 evidencias utilizables; submit requiere puerto de autoridad, no implica ejecución. No convertir estudio en operación automática.
POST /representation/discover retorna 503 explícito hasta puerto autorizado; /representation/select requiere origen de turno y recibo gobernado. No conectar UI a descubrimiento deshabilitado. /migration/legacy-cards/prepare y apply con digest son migración controlada, no editor de usuario.
apps/server/src/rag-routes.ts: GET /sources agrupa hasta 20000 chunks y fuentes Drive; GET /status; GET /search?q&limit (máx 20) devuelve report y distingue degradación; POST /ingest acepta sourceId/name/text; POST /reingest/:id solo texto UTF-8/JSON/XML de archivo autorizado; DELETE /source/:id elimina fuente del índice. No tratar ingestión arbitraria como validación de hechos ni usar eliminación del índice como borrado documental. Verificar middleware/PDP efectivos; comentarios no bastan. El rate limiter de búsqueda deriva tenant mediante tenantIdFor(owner) y fallback default, revisar con sesión multiempresa. MT08 acredita código de archivos y Drive, no su despliegue. Mantener separación entre documento, fuente indexada, tarjeta, afirmación, memoria y artículo publicado.

## 3. Hallazgos priorizados
P0: biblioteca editorial no puede construirse directamente convirtiendo cada recuerdo en artículo; categorías, autoría, jerarquía, publicación, revisión y permisos son distintos. Localizar modelo editorial persistente existente antes de diseñar otro. No usar memoria de trabajo como página ni permitir modificar hechos verificados desde un textarea.
P0: procedencia cognitiva no acredita verdad ni causalidad; hypothesis/inference/reported_fact/contradicted conservan su condición. verified_fact exige alcance y evidencia. runtimeOutcome.scope no acredita resultado empresarial. Grafo no otorga permisos ni representa organigrama.
P0: contenido de fuente no es instrucción autorizada; chat contextual debe recuperar referencias verificadas por servidor, no elevar texto de artículo a system prompt ni concatenar documentos sin control. No publicar razonamientos privados o prompts de ejecución.
P1: búsqueda real solo filtra títulos de hasta 50 recuperados; no semántica ni texto completo. Distinguir resultados parciales y sin resultados. No usar resultados RAG como censo. La fuente de cada fragmento debe revalidarse y citarse, no imprimir score/embedding.
P1: RealKnowledge revalida detalle cada 15s, pero conserva detalle anterior mientras llega nueva petición; StudyPanel limpia grafo cada 15s y vuelve a consultar. Gestionar loading/frescura sin parpadeos, retirar contenido al expirar/revocar. Lista no se refresca automáticamente salvo cambio de tipo/recarga; validRef en render no es garantía de expiración inmediata. Comprobar sesión y permisos al abrir referencias.
P1: validateDetail comprueba tenant de evidence, no disponibilidad individual ni identidad/revisión completa. No habilitar enlaces de evidencia sin resolverlos. StudyPanel consulta vecinos, no abre cuerpo de card/claim; ofrecer detalle solo con fuente y contrato real.
P1: en demo actividad es lista de páginas, no historial de cambios; recientes/atención/notebookIds son fijos. No trasladar esos estados. useOrderedList usa clave global: preferencias por actor/empresa, no autoridad.
P1: editor modifica page local directamente; Terminar edición no guarda en servidor. Faltan CAS, recuperación, revisión/publicación, permisos, historial y vínculos fuente. Mantener bloques y controles accesibles, no inventar autor Equipo.
P2: jerga de memorias episódica/semántica/autobiográfica, rev., recuperación, piloto, procedencia cognitiva y alcance técnico ocupa experiencia principal. Traducir sin eliminar precisión epistémica. No presentar categorías editoriales como correspondencia uno a uno de memoryKind.

## 4. Capacidades y lógica (no programas independientes)
| ID | Capacidad | Materialización concreta |
|---|---|---|
| KN01 | Biblioteca por áreas | catálogo editorial real, jerarquía e identidad de páginas; adaptar LibraryHome y árbol; conteos con cobertura |
| KN02 | Lectura de conocimiento | recall y resolve actuales; etiquetas empresariales, revisión y expiración verificadas; conservar diferencia entre memoria/tarjeta/artículo |
| KN03 | Búsqueda | filtro local explícito y consulta RAG/atención autorizada según intención; resultados con fuente, cobertura y degradación; reutilizar DO06 |
| KN04 | Edición por bloques | recuperar ArticleEditor, crear/editar/ordenar/vincular, borrador aislado, versión y guardado confirmado; depende de modelo real |
| KN05 | Revisión y publicación | separar borrador, propuesta, validado, publicado, retirado; autoridad y revisión exacta; no promover hipótesis por edición |
| KN06 | Fuentes y citas | resolver referencia exacta y permiso actual, mostrar documento/fragmento pertinente, fecha y procedencia; compartir DO08/CH08 |
| KN07 | Mapa de relaciones | reutilizar StudyPanel y proyección graph study; nodos y aristas reales, navegación por ID/revisión/tipo, cobertura parcial; no nuevo grafo paralelo |
| KN08 | Cuadernos de investigación | agrupación editorial persistente de preguntas, notas, referencias y conclusiones; recuperar estructura existente si acreditada; no convertir análisis en ejecución |
| KN09 | Actividad y atención | cambios confirmados, caducidad, revisión pendiente y fuentes desactualizadas; historial y filtros derivados de hechos, no IDs fijos |
| KN10 | Favoritos | preferencias de usuario/tenant por referencia estable; persistencia, revocación y recarga; compartir mecanismo DO05/FO03 si procede |
| KN11 | Preguntar a LAIA | chat actual con referencia autorizada, contexto resuelto en servidor y citas, sin envío automático ni duplicar Fast/Slow |
| KN12 | Incorporar y actualizar fuentes | reutilizar ingestión/reingestión/Drive y estado real de indexación; versión, fallo, retirada y recuperación; compartir DO10 |
| KN13 | Patrimonio por departamento | consultar patrimonio autorizado de Marcos/Ventas, LAIA/Manager y demás departamentos mediante configuración y fuentes persistentes; no instancias permanentes, no catálogo paralelo de personas; coordinar MT11 |
| KN14 | Revocación y mantenimiento | revisar permisos de DELETE reference y removeSource, distinguir retirar de consulta, retirar publicación y borrar archivo; confirmación y revalidación de dependencias |

Agrupación preliminar (no definitiva): biblioteca/editorial (KN01,04,05,08,09,10); explorador de conocimiento y relaciones (KN02,03,06,07,13); gestión de fuentes (KN12,14, comparte Documentos); consulta LAIA (KN11, comparte Chat). No catorce ramas. Mantener miniprogramas compartidos y lógica pura. Actualización por lectura/refresh tras cambio persistido y eventos existentes si se certifican, no por generación continua de IA.

## 5. Reglas de presentación y actualización
| Hecho | Impresión |
|---|---|
| Artículo publicado | título, área, autoría comprobada y fecha de revisión |
| Artículo borrador | «Borrador», visible solo a autorizados |
| Guardado confirmado | «Cambios guardados» y revisión actual |
| Conflicto de versión | «Esta página ha cambiado. Revisa los cambios», conservar borrador seguro |
| Fuente vinculada | nombre y enlace autorizado con versión/fecha |
| Fuente retirada | «Esta fuente ya no está disponible»; quitar contenido revocado |
| Declaración atribuida | «Según [fuente]» cuando se conoce atribución |
| Inferencia | «Conclusión a partir de la información disponible» |
| Hipótesis | «Hipótesis por comprobar» |
| Información contradicha | «Información en conflicto», mostrar fuentes pertinentes |
| Hecho verificado | «Comprobado según [fuente/alcance]», no certeza absoluta |
| Referencia expirada | retirar cuerpo y acciones, ofrecer nueva consulta autorizada |
| Consulta parcial | «Esta es una parte del conocimiento disponible» |
| Búsqueda degradada | «No he podido consultar todas las fuentes», no decir que no existe |
| Sin coincidencias verificadas | «No he encontrado información para esta consulta» |
| Relación derived_from | «Se basa en» / «Es fuente de», no inventar causalidad |
| Grafo truncado | «Mostrando parte de las relaciones» |
| Fuente indexada vigente | «Disponible para consultas de LAIA» solo en alcance autorizado |
| Fallo de incorporación | «No he podido incorporar esta fuente», motivo útil y reintento válido |
| Documento leído | no marcarlo automáticamente incorporado a conocimiento |
| Revisión pendiente | «Necesita revisión» solo con estado real |
| Nuevo análisis | «Análisis solicitado» tras admisión, no afirmar conclusión antes de resultado |
| Resultado de análisis | conclusión con fuentes y límites, no operación empresarial ejecutada |
| Favorito persistido | aparece al recargar en mismo ámbito |
| Cambio de tenant | limpiar referencias, borradores y grafo anterior, abortar peticiones |

Ejemplo: se actualiza una política empresarial autorizada. El artículo conserva versión anterior según contrato, la nueva publicación queda vinculada a fuente real, las vistas de biblioteca y actividad se actualizan, y la consulta de LAIA utiliza la referencia vigente tras revalidación. No se convierte un texto sin revisar en regla del Kernel ni se reescriben silenciosamente conclusiones históricas.

## 6. Lenguaje y controles
RealKnowledge.tsx: «Piloto de lectura · memorias autorizadas del actor actual» → «Conocimiento disponible para ti» con alcance breve; «Recuperación parcial, no es un censo» → «Mostrando parte del conocimiento disponible»; «Filtrar títulos recuperados» → «Buscar en estos títulos» mientras sea filtro; «rev. N» → fecha/versión comprensible si relevante; «Verificando referencia» → «Abriendo información…»; «referencias declaradas; disponibilidad individual no certificada» → «Fuentes asociadas» solo con enlaces comprobados; «Alcance del resultado: [scope]» → explicación específica sin vocabulario interno; retirar cartel de montaje gobernado del producto.
Etiquetas de memoria propuestas: Experiencias, Conocimientos, Procedimientos, Historia profesional, Contexto de trabajo; revisar semántica con contrato antes de sustituir. No ocultar que una hipótesis no está verificada.
StudyPanel: «Procedencia cognitiva autorizada» → «Explora las fuentes y relaciones de esta información»; «Vigencia global de fuente desconocida» → «Fecha de actualización de las fuentes no disponible»; «Sin relaciones servidas» → «No hay relaciones disponibles en esta consulta». El aviso de que relación no concede permiso se aplica mediante lógica, no texto permanente.
LibraryHome: conservar composición y áreas, reemplazar IDs demo y estados fijos por proyección autorizada. ArticleEditor: «Versión demo», «Terminar edición» no equivalen a publicar; usar Guardar borrador/Publicar según autoridad. Un control de edición y menú contextual de bloque, mantener teclado, arrastre y navegación por encabezados. Un único acceso a LAIA; no duplicar chat de demo ni menú de mapa/actividad/cuadernos. Términos técnicos legítimos dentro de artículos no son contaminación de interfaz.

## 7. Implementación posterior
A. Verificar composición opt-in, autorización, contratos de memoria y almacenamiento editorial existente; no abrir piloto a todos sin pruebas. B. RealKnowledge, knowledge-read-model y api/cognitive-knowledge: lectura, estados, búsqueda y referencias verificadas. C. StudyPanel/study-read-model: recuperar mapa visual y navegación segura con grafo existente, no crear motor nuevo. D. LibraryHome/ArticleEditor: adaptar diseño a catálogo persistente y publicación si existe contrato; si falta, registrar brecha precisa antes de decidir implementación. E. DO09/10 y rag-routes: fuente, revisión, ingestión/revocación y disponibilidad para LAIA. F. Chat real MT05 y patrimonio departamental MT11; no editar system prompts ni reglas por acción de artículo sin autoridad específica.
Pruebas: dos tenants y actores, recall >50/degradado, referencia expirada/revocada/cambio revisión, evidencia ajena, grafo parcial/arista inválida, hipótesis preservada, editor persistente/CAS, favoritos aislados, publicación denegada, búsqueda por nombre/contenido diferenciada, fuente Drive revocada, indexación fallida, documento leído no indexado, prompt injection en fuente no ejecutada, respuesta LAIA con citas autorizadas, revocación no borra archivo, cambio sesión en vuelo, teclado/móvil, sin fixtures. No se ejecutaron pruebas.

## Cierre
14 capacidades, 25 reglas de impresión. Total acumulado 87 capacidades antes de consolidar, no 87 programas. No se verificó despliegue, escritura editorial, modelo de cuadernos ni autoridad completa de revocación/ingestión. Ningún código funcional modificado. Siguiente MT10 Cartera.
