# MT08 — Documentos
Base fija: 410be41a962fd566844ac7ff350326c4a1e6c5fe. Auditoría estática; conservar UX actual, sin Spatial ni código funcional. Excluir catálogo histórico de 34 workspaces.

## 1. Estado real
apps/web/src/workspaces/documents-explorer/DocumentsExplorer.tsx separa DemoDocuments y LiveDocumentsExplorer por isSyntheticWorkspace, remontando según revisión de sesión. El diseño completo de explorador existe en demo; la sesión real lista metadatos de archivos personales autorizados. No confundir archivo registrado con bytes accesibles, documento indexado o patrimonio de empresa.
| Componente | Existe | Carencia |
|---|---|---|
| LiveDocumentsExplorer | GET /api/documents paginado, lista/cuadrícula, búsqueda nombre, orden y formato, ficha | no contenido, descarga, subida ni organización |
| live-document-model.ts | valida identidad de tenant, 50 filas, ID, tamaño, páginas y fecha | falta validar avance y repetición de cursor, manejo explícito de campos restringidos |
| DocumentsExplorer (demo) | árbol, rutas, favoritos, compartidos, papelera, subida múltiple, menús y selección múltiple | solo estado local, sin escritura real |
| useExplorer.ts | navegación atrás/adelante, búsqueda de contenido, filtros, renombrado, movimiento y papelera | fixtures, documentos nuevos solo metadatos; pérdida al recargar |
| DocumentPreview.tsx | composiciones de lector por formato | texto sintético, tabla inventada, diapositiva ficticia, multimedia placeholder |
| AttachmentPreview.tsx | imagen/PDF y enlace abrir | reutilizable tras verificar URL y formato; no visor Office |
| api/files.ts | uploadFile y uploadFileWithProgress | no conectados al explorador; falta verificar cancelación y scope de subida |
| server Files | almacenamiento durable, lectura, PDF fill | no acredita carpetas, favoritos, compartición o papelera |
| Drive | rutas de listar, leer e indexar existentes | no conectado a este UX; lectura e indexación distintas |

## 2. Evidencia del código servidor
- apps/server/src/document-read-routes.ts: GET /api/documents exige actor humano owner, contexto y tenant coherentes, authorizeWorkspaceRead y PDP read file; fieldFilter de metadatos; listPaged(owner,"files",limit:51), retorna 50 y cursor. No es acceso a toda la empresa. Reautoriza antes de responder, no-store.
- app.ts líneas 1497–1527: montaje documentReadRoutes; POST /api/files multipart importa; GET /api/files/:id/content obtiene registro y bytes, Content-Type y Content-Disposition; POST /api/files/:id/fill genera derivado PDF. El texto Choose a PDF file es obsoleto dado allowlist amplia.
- app.ts 824–850: middleware de enlaces firmados fija tenant y exige cuenta vigente; verificar resto de middleware y autorización actual de recurso antes de habilitar descarga. No trasladar URLs firmadas a otra empresa ni persistirlas como identidad documental.
- apps/server/src/files.ts: límite 10 MiB, allowlist por extensión, PDF máximo 500 páginas y campos inspeccionados; nombre saneado; UUID, source, parentId, fecha, tamaño, MIME. Escritura física en dataDir/tenants/<tenant>/files, intención de importación previa, fsync, publicación de metadatos tras bytes durables y comprobación SHA256 en recuperación. reconcileImport recupera intención; bytes comprueba registro y tenant. No es idempotencia de petición HTTP: UUID nuevo por import, no reintentar a ciegas si resultado incierto. Verificar volumen persistente y backup en despliegue, no asumir que Fly conserva archivos.
- Files.import intenta ingesta RAG automática para texto/JSON/XML, captura silenciosamente error; no acredita indexación completa al subir. PDF no entra en esa rama. MT09 debe verificar fuentes, chunks, revocación y búsqueda.
- Files.fill produce derivado con parentId; dedupe preliminar por parent/source en primeros 500, no por contenido de campos. Puede devolver un derivado de otros valores o duplicar concurrencia. No exponer como editor PDF definitivo sin corregir semántica y prueba.
- app.ts 1359–1369 y workspace.ts 524–620: Drive list/read/index. Modo sample usa archivos de ejemplo o nota, modo live usa conexión Google. Leer no indexa; indexDriveFile registra fuente/revisión/connectionId, evita repetir misma revisión y registra fallo de lectura. Reconciliación de fuentes al listar. No confundir Drive con almacenamiento local ni activar integración histórica de paquetes. Reutilizar capacidad Google Read autorizada si se acredita en composición real.
- api/files.ts fetch/XHR usa bearer y captura sesión para respuestas; no envía explícitamente X-Tenant-Id en código inspeccionado y no aborta transporte al cambiar scope. Comprobar resolver actual y unificar cliente seguro; no afirmar fuga sin prueba. Progreso XHR 100% significa transmisión, no publicación durable.

## 3. Defectos priorizados
P0: sesión real no puede abrir ni descargar documento; ficha solo metadatos. Subida y contenido tienen código recuperable, pero se requiere permiso específico y comprobación de bytes. P0: demo permite mover/eliminar/compartir sin autoridad; no activar acciones mediante patch local. Localizar modelo real de organización antes de crear tablas nuevas. P0: no presentar datos ficticios de DocumentPreview; para XLSX/CSV/Office mostrar contenido real mediante parser/visor seguro existente o descarga, no construir editor ofimático completo en esta campaña.
P0: MIME derivado de extensión; SVG se admite y ruta content sirve imágenes inline. Evaluar contenido activo, aislamiento de origen, CSP/nosniff/sandbox y enlaces firmados; evitar servir SVG no confiable como documento ejecutable en origen de aplicación. Texto/código se sirve inerte. No pasar URL arbitraria a embed o img. Validar formato y tamaño en servidor, mantener límites. P1: scope favoritos/compartidos/papelera se muestra como navegación aunque carece de fuente. Ocultar hasta funcional o conexión explícita real; no repetir aviso técnico. P1: búsqueda live solo nombres cargados, no contenido. Filtro MIME crudo, orden recientes por createdAt aunque cursor de almacenamiento usa updatedAt; etiquetar correctamente y verificar orden/paginación global. P1: no autor ni procedencia en DocumentRow, no inferirlos del owner; no inventar árbol departamental. P1: ficha muestra ID, timestamp ISO y tamaño bytes; convertir a nombre, fecha y unidad comprensibles. P1: error de red elimina lista y selección; mantener snapshot del mismo scope si permitido, indicar antigüedad; nunca mantener al revocar permiso. P2: demo seleccionar archivos crea body «Archivo local», no sube bytes; drag múltiple local, nombre y carpeta no persistentes. Recuperar interacción sin trasladar modelo. Revisar foco, selección y accesibilidad al incorporar visor real.
## 4. Miniprogramas
| ID | Programa | Datos, regla, actualización y salida |
|---|---|---|
| DO01 | Registro documental | lista paginada autorizada, identidad fuente+ID, metadatos, cobertura; consulta inicial y tras cambios confirmados; lista/cuadrícula, no totales ficticios |
| DO02 | Subida de archivos | reutilizar api/files y Files.import, validación de formato/tamaño, progreso por archivo y recibo durable; reconsultar tras éxito, recuperar intento incierto sin duplicar; lote con resultado individual |
| DO03 | Lector y descarga | obtener contenido por referencia autorizada, verificar formato y enlace vigente; imagen/PDF/texto real, formatos restantes descarga si no hay visor; revocar URL y cancelar al cambiar sesión |
| DO04 | Carpetas y organización | árbol real por ID, navegación, crear/renombrar/mover según modelo persistente existente o defecto registrado; validar destinos y permisos, evitar ciclos y conflictos; drag y teclado |
| DO05 | Favoritos y recientes | preferencias por usuario/tenant y referencias válidas; distinguir fecha de acceso de modificación/creación; persistir favoritos, recargar, filtrar revocaciones |
| DO06 | Buscar y filtrar | normalizar nombre/tildes, formato, autor y ruta solo si datos autorizados; búsqueda completa servidor cuando exista; contenido mediante MT09 con evidencia, no inferir indexación |
| DO07 | Compartir y papelera | compartir exclusivamente con autoridad y destinatario comprobados, revocación; borrado reversible y restauración según contrato real; no borrado físico por acción de demo; condicionado a fuente/política |
| DO08 | Documentos relacionados | vínculo por ID con tarea/proyecto/cliente/resultado, procedencia y derivaciones parentId; reutilizar CH07/08 y Cartera; no asociar por título |
| DO09 | Drive y fuentes externas | listar/leer desde conexión autorizada, distinguir fuente local/externa; revalidar permiso al abrir, no copiar ni indexar automáticamente al navegar; reutilizar integración existente |
| DO10 | Disponibilidad para LAIA | mostrar estado de indexación realmente comprobado, solicitar incorporación explícita por circuito MT09, registrar revisión y error; no declarar que LAIA conoce todo archivo subido |
| DO11 | Formularios PDF | reutilizar inspectPdf/fillPdf y Files.fill solo después de solucionar idempotencia por valores y revisión; preservar original, derivado verificable y descarga; condicionado |
DO01–03 prioridad funcional, DO04–06 según modelo real; DO07/11 condicionados, DO08–10 integración transversal. No once servicios independientes ni duplicar almacenamiento. Preferencias UI no son autoridad de acceso. Sin automatizaciones avanzadas.

## 5. Reglas de impresión
| Hecho | Impresión |
|---|---|
| Archivo registrado | nombre, formato comprensible, tamaño y fecha registrada |
| Subida transmitida | «Guardando archivo» hasta recibo durable |
| Importación confirmada | «Documento guardado», actualizar lista y mostrar destino real |
| Subida parcial de lote | resultados por archivo y reintentar solo fallos confirmados |
| Importación incierta | «Todavía no puedo confirmar que se haya guardado», consultar antes de repetir |
| Contenido accesible | abrir lector real o descarga |
| Contenido no accesible | «No he podido abrir este documento», no mostrar muestra |
| Formato sin lector | «Descargar archivo» si bytes autorizados |
| Formato/tamaño rechazado | motivo útil y límite real, sin error interno |
| Carpeta creada | nombre y ubicación tras confirmación |
| Movimiento confirmado | nueva ruta, retirar de anterior sin duplicar |
| Favorito persistido | estrella y lista coherentes tras recarga |
| Documento compartido | personas y alcance autorizados; no marcar compartido por etiqueta local |
| Retirada reversible | «Movido a papelera» solo con estado real; opción restaurar autorizada |
| Fuente Drive | etiqueta Drive y fecha de fuente; no confundir con copia local |
| Indexación confirmada | «LAIA puede consultar este documento» solo para ámbito/versión comprobados |
| Indexación pendiente/fallida | «Todavía no está disponible para las consultas de LAIA» |
| PDF derivado confirmado | nuevo documento, enlace al original, sin alterar original |
| Búsqueda parcial | «Resultados entre los documentos cargados» |
| Permiso revocado | cerrar lector y retirar contenido/acciones |
| Cambio de tenant | limpiar archivos/selección, cancelar y revocar URLs |
| Documento vinculado a trabajo | mostrar título de trabajo y enlace autorizado, no ID |
Ejemplo: usuario sube un PDF de trabajo, recibe confirmación de bytes/metadatos, aparece en Documentos, lo abre mediante permiso actual, lo vincula a proyecto si existe acción válida. Solo cuando se indexa con éxito se ofrece consulta desde LAIA. El mismo documento se abre desde chat y cartera sin duplicar archivo.

## 6. Lenguaje y controles
LiveDocumentsExplorer: «Empresa no resuelta» → «No he podido identificar tu empresa»; «Archivos registrados en tu ámbito personal... patrimonio departamental» → «Tus documentos en [empresa]», breve alcance cuando necesario; «Carpetas sin conexión verificada» → retirar árbol inactivo hasta datos; «Esta vista todavía no tiene una fuente autorizada» → no mostrar opción operativa sin fuente; «Subida, descarga, contenido... pendientes de conexión certificada» → eliminar cartel técnico, habilitar funciones verificadas una a una; «No se ha comprobado indexación RAG» → estado por documento solo si conocido; «Referencia: [ID]» → no imprimir; MIME → PDF, Imagen, Hoja de cálculo, Documento, Texto; bytes → tamaño legible; fecha ISO → fecha localizada; «Ficha de metadatos...» → información disponible, no prometer contenido. AttachmentPreview: preview → Vista previa; abrir en pestaña con ortografía y enlace seguro. No llamar autor a propietario de almacenamiento. Mantener Nuevo/Subir según disponibilidad, búsqueda, lista/cuadrícula y filtros; operaciones secundarias al seleccionar; papelera/compartir solo con circuito real; un único lector compartido con Chat. No rediseño Spatial.

## 7. Implementación posterior
A. Verificar middleware de /api/files, firmado, permisos, pruebas y almacenamiento persistente. B. Adaptar api/files.ts a cliente tenant seguro y cancelación, añadir recuperación/idempotencia de import si falta; LiveDocumentsExplorer con subida real y refresh, conservar diseño demo sin fixtures. C. Adaptar DocumentPreview/AttachmentPreview para contenido real y formatos seguros; compartir CH08. D. Localizar modelo de carpetas/preferencias/compartición/papelera; si no existe, especificar brecha y contrato mínimo tras auditorías, no usar parentId de derivado como carpeta. E. Integrar Cartera y Drive con fuentes canónicas; MT09 define estado RAG. F. Revisar Files.fill, no habilitar hasta dedupe correcto.
Pruebas: dos tenants/actores, cambio de sesión durante upload/download, firma revocada, archivo inexistente o bytes ausentes, tamaño 10 MiB y PDF 500 páginas, nombre/extensión maliciosa, SVG activo, lectura segura, import interrumpida/recuperación, doble subida, lote parcial, 51+ registros y cursor repetido, búsqueda y orden, favorito persistente, carpeta cíclica, movimiento denegado, compartir/revocar, papelera/restauración, derivado PDF con valores diferentes, Drive desconectado y versión cambiada, indexación fallida, móvil/teclado, sin fixtures. No se ejecutaron pruebas ni se inspeccionó infraestructura desplegada.
## Cierre
11 miniprogramas, 22 reglas. Código de subida/lectura/Drive recuperable localizado; modelo organizativo, persistencia de preferencias, compartición y papelera no acreditados. No se verificó despliegue ni permisos E2E. No nuevas ramas ni cambios funcionales. Siguiente MT09 Conocimiento.
