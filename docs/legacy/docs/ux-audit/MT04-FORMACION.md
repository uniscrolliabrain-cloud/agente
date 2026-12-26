# MT04 — Formación
Base fija: 410be41a962fd566844ac7ff350326c4a1e6c5fe. Auditoría estática; sin Spatial, sin producción de contenido ni código funcional.

## Evidencia y diagnóstico
App.tsx y visual-composition.tsx montan FormationV4Workspace en formation. connected-spaces.ts permite acceso real porque el contenido es común a empresas, no porque exista una plataforma educativa funcional.
Archivos principales: apps/web/src/workspaces/formation-v4/FormationV4Workspace.tsx, formation-v4.css, ../formation/catalog.ts. Catálogo analizado programáticamente: 120 entradas (60 IA profesional, 50 Trabaja con LAIA, 10 Introducción a LAIA); todas videoStatus=not-produced; 110 descripciones idénticas al título. La selección editorial activa contiene 12 IDs. apps/web/public/formation contiene exclusivamente images en el listado consultado: 12 WebP y assets-manifest.json. No se acredita contenido audiovisual publicado. No confundir catálogo, imágenes y lecciones completas.

| Elemento | Comportamiento existente | Diagnóstico |
|---|---|---|
| Inicio | hero manual, 12 destacados, tres colecciones, cuatro tarjetas | navegación local real, contenido editorial preliminar |
| Buscar | normaliza tildes y busca título/etiqueta/categoría/ID en 12 seleccionadas | no busca catálogo completo |
| Biblioteca | array saved en useState | desaparece al desmontar/recargar; no es biblioteca persistente |
| Ficha | portada, descripción, guardar, dos recomendaciones | no reproduce ni ofrece lección desarrollada; fallback genérico |
| Recomendaciones | suggestedNextIds resueltos contra catálogo completo | abre lecciones fuera de selección; no asegura publicación ni relevancia |
| Guardar | toggle por ID | puede guardar recomendación fuera de selección; contador aumenta pero biblioteca no la muestra |
| Colecciones | IDs y textos fijos | conservar criterio editorial; validar existencia/publicación |
| Progreso | nota explícita de que no se registra | inexistente; no simular |
| Identidad | V4 LAB, demo, IDs visibles | lenguaje de prototipo, incluso en sesión real |
| Accesibilidad | focus al cerrar/abrir y Escape/Tab en ficha | aprovechable; revisar dependencia onClose recreada y foco durante rerender |

## Defectos priorizados
P0: no hay material de aprendizaje verificable en la ficha salvo título/descripción y portada. No ofrecer reproducción, duración real, finalización ni certificación con datos de producción previstos. Buscar materiales ya creados antes de encargar producción; esta auditoría no demuestra ausencia de guiones fuera del workspace.
P1: biblioteca inconsistente por filtro selectedCourses frente a open/toggle sobre formationCourses. Corregir modelo de catálogo y biblioteca única por ID; definir disponibilidad editorial.
P1: saved no persiste y no captura scope de usuario/empresa. Catálogo común no implica progreso común. Preferencias personales segregadas y no datos compartidos por accidente.
P1: recomendaciones estáticas pueden mostrar fichas no publicadas. Validar estado y acceso antes de recomendar.
P2: getArt devuelve art[0] para todos los IDs fuera de la selección; no presentar portada genérica como recurso específico. Hero modulo longitud necesita estado vacío seguro si catálogo inválido.
P2: no hay API, reproductor, registro de avance ni vínculo real a conversación LAIA. No inventar servicios, certificados o automatizaciones.

## Miniprogramas propuestos
| ID | Programa | Datos, regla, actualización y presentación |
|---|---|---|
| FO01 | Catálogo editorial | IDs estables, título, descripción, itinerario, estado de publicación y recurso validado; leer catálogo actual y separar borrador/publicado; actualizar al publicar una versión aprobada; conservar colecciones y hero |
| FO02 | Buscador | indexar catálogo visible autorizado, normalizar tildes, categoría y alias empresariales; recalcular al escribir/cambiar catálogo; mostrar resultados reales, sin fichas inaccesibles |
| FO03 | Biblioteca personal | referencias de lecciones por usuario y ámbito definido; guardar/quitar idempotente, persistir y recargar; resolver todos los IDs visibles y contador coherente; no migrar datos demo |
| FO04 | Lector/reproductor | servir texto, vídeo, audio o recurso real según formato disponible; duración real de medio, accesibilidad y errores; mostrar «Leer»/«Ver» solo cuando exista contenido; no fingir reproductor |
| FO05 | Continuidad del aprendizaje | registrar avance real de reproducción o lectura con revisión del contenido; guardar posición tras interacción, no al abrir ficha; distinguir iniciado, visto y marcado completado, sin inferir aprendizaje ni otorgar certificados |
| FO06 | Recorridos y recomendaciones | relaciones editoriales suggestedNextIds, publicación y progreso; sugerir siguientes lecciones accesibles, evitar ciclos de navegación y repetición innecesaria; actualizar tras guardar/progreso/publicación |
| FO07 | Practicar con LAIA | preparar referencia de lección y propuesta de mensaje explícita para chat actual; usuario revisa y envía; no ejecutar trabajo ni crear tareas automáticamente; mostrar acción solo con ruta y contexto verificados |

No siete servicios nuevos: FO01/02/06 son lógica de catálogo; FO03/05 comparten persistencia de aprendizaje, con límites por usuario/empresa; FO04 usa contenido publicado; FO07 depende de MT05. Primera entrega razonable: catálogo real, lectura disponible y biblioteca persistente, sin esperar vídeos. Si no existen textos didácticos validados, no declarar lecciones listas. Producción audiovisual es dependencia editorial separada, no tarea de UX.

## Reglas de impresión
| Hecho | Impresión |
|---|---|
| Lección publicada con texto | tarjeta con título, descripción real y «Leer lección» |
| Vídeo publicado y accesible | «Ver lección» y duración comprobada |
| Solo título/portada | «Próximamente» en selección anunciada o no mostrar en biblioteca publicada; no «Explorar lección» como si hubiera contenido |
| Recurso en producción | estado breve, sin tiempo objetivo presentado como duración |
| Guardado confirmado | marcador activo y biblioteca coherente |
| Guardado fallido | «No he podido guardar esta lección»; conservar estado confirmado |
| Recurso retirado | referencia no disponible, sin enlace roto; preservar preferencias si política permite |
| Progreso real | «Continuar» y posición guardada, sin equivaler a comprensión |
| Usuario marca completada | «Completada» como estado personal, no certificado |
| Recurso actualizado | conservar/revisar posición según versión; no sumar doble finalización |
| Siguiente lección disponible | recomendación editorial contextual |
| Sin resultados | «No encuentro esa lección. Prueba con otro tema» |
| Cambio de usuario/empresa | limpiar estado personal y cargar ámbito correcto |
| Practicar con LAIA | abrir conversación con borrador revisable y referencia real, no envío automático |

## Lenguaje y controles
FormationV4Workspace.tsx: retirar «V4 · LAB», «DATOS DE DEMOSTRACIÓN», «MICROLECCIÓN · DEMOSTRACIÓN», «VISTA DE DEMOSTRACIÓN», «Biblioteca de demostración» del producto real únicamente cuando la funcionalidad correspondiente exista. «Vídeo en preparación» → «Próximamente en vídeo» si existe alternativa de lectura; si no, «Próximamente». Eliminar IDs IAxx de portada y ficha en experiencia normal; conservar internamente. «Una selección editorial de doce microlecciones para probar la experiencia» → «Encuentra ideas para tu trabajo». «Las lecciones que has guardado durante esta sesión de demostración» → «Tus lecciones guardadas» tras persistencia. Mantener Inicio, Buscar, Tu biblioteca; una acción principal por ficha, marcador contextual, flechas de destacados accesibles. No prohibir términos técnicos cuando son el objeto legítimo de una lección (API, SOP, LLM); explicarlos pedagógicamente, no exponerlos como jerga de interfaz. No atribuir recomendaciones estáticas a inteligencia personalizada de LAIA.

## Plan posterior
A. Verificar corpus editorial existente, derechos y estado de publicación; definir contrato de recurso real sobre catalog.ts sin regenerar 120 títulos. B. Extraer funciones puras de selección, búsqueda, recomendaciones y biblioteca; adaptar FormationV4Workspace.tsx conservando CSS y portadas. C. Localizar persistencia de preferencias existente y verificar si admite biblioteca/progreso por usuario y tenant; si no, contrato mínimo autorizado con idempotencia y migración. D. Reutilizar visor multimedia existente si se acredita; no construir plataforma de vídeo propia innecesariamente. E. Conectar acción práctica al chat mediante contrato MT05. F. Pruebas: 120 IDs únicos, relaciones válidas y estado de publicación, búsqueda con tildes y fuera de destacados, guardar recomendación fuera de selección y verla en biblioteca, persistencia al recargar, dos usuarios/tenants, recurso retirado, vídeo ausente, progreso sin falsa finalización, versión de contenido, teclado/foco/móvil, ausencia de etiquetas LAB en producción. No ejecutar ni declarar aprobadas estas pruebas en MT04.

## Cierre
7 miniprogramas y 14 reglas. No se verificó despliegue, ni se localizaron exhaustivamente guiones externos, backend de formación o almacenamiento de preferencias. Ningún código funcional modificado, ninguna rama nueva. Siguiente MT05 Chat.
