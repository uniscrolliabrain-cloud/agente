# MT37 — cierre documental parcial
Base: b1f25ed4c695d3ba227bb05117fde89ae9d7c147.
Fuente actual /api/documents: document-read-routes.ts, lista autorizada con PDP/FieldFilter, sin revisión de contenido.
Ruta existente /api/files/:id/content: app.ts, Files.get y Files.bytes con ámbito de propietario/tenant. No se observa en el handler una comprobación equivalente de PDP/FieldFilter por archivo ni una revisión del contenido en respuesta. apiFetch interpreta respuestas como JSON/texto y no Blob.
No enlazar ambas rutas por inferencia, no usar URLs firmadas antiguas ni considerar createdAt/id como revisión verificable. No se altera backend en esta rama.

## Entregado
Vista previa exige MIME exacto, tamaño y revisión; formatos Markdown/YAML/XML como texto inerte; error de decodificación visible. SVG/HTML/PDF no embebidos. Tests escritos, no ejecutados.

## Bloqueo y contrato mínimo a certificar con responsable backend
Reutilizar Files.bytes, no duplicar almacenamiento. Lectura autenticada con autorización actual equivalente al catálogo y permiso de contenido, identidad exacta tenant/actor/archivo/revisión; respuesta binaria sin redirecciones ni caché, tamaño/MIME e identidad verificables. Revisión emitida por fuente, no inventada en UI. Si no puede verificarse, no mostrar. Para PDF elegir visor aislado con pruebas de contenido activo; descarga solo tras autorización vigente. Probar 403, 404, cambio de sesión, revisión obsoleta, MIME incorrecto, exceso de tamaño y aborto. Solo después montar DocumentContentPort en LiveDocumentsExplorer. El catálogo existente sigue funcional.
