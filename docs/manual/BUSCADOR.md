# Buscador del patrimonio de información

Busca en todos los repositorios de la empresa y en los chats guardados, con calidad de buscador web: entiende español sin tildes, plurales y género, tolera erratas, reconoce sinónimos de negocio ("cuánto cobro" encuentra "precio") y premia el título, la frase exacta y que aparezcan todas las palabras. Devuelve el fragmento que responde, con lo encontrado marcado.

## Uso en Termux

```
pnpm buscador:rastrear              # una pasada por repos y chats
pnpm buscador:rastrear --cada 30    # rastreo continuo cada 30 minutos
pnpm buscar "catálogo de microservicios"
pnpm buscar "peluquerías" --proyecto agntia-s-c-de-tenerife --limite 20
pnpm buscar "presupuesto" --chats <dueño>
```

La aplicación consulta el mismo índice en `GET /api/buscador?q=…&proyecto=…&tipo=archivo|chat&limite=…`.

## Fuentes

Por defecto se rastrean los repositorios Git hermanos de `agente` (su carpeta padre y un nivel más). Para elegirlos, crear `~/.agntia/buscador/fuentes.json`:

```json
{ "repos": [ { "proyecto": "Santa Cruz", "ruta": "/data/data/com.termux/files/home/agntia-s-c-de-tenerife" } ], "chats": true }
```

Se indexan Markdown, texto, JSON, YAML y HTML. Cada fila de CSV, TSV o JSONL es un documento propio (por ejemplo, cada lead). Se omiten código, dependencias, archivos de bloqueo y binarios. Los chats se leen de PostgreSQL (`records`, tipos `threads` y `conversations`) en una transacción de solo lectura, con la conexión de `DATABASE_URL` en `.env`.

## Garantías

- Los repositorios solo se leen; el rastreador nunca escribe en ellos.
- El índice vive en `~/.agntia/buscador/indice.json.gz` (o `AGNTIA_BUSCADOR_DIR`) y se escribe de forma atómica. Sin índice, la ruta responde sin resultados.
- Un chat solo se devuelve a su dueño. Los documentos de `legacy` y archivos históricos puntúan menos: son evidencia, no fuente vigente. Las copias idénticas se muestran una vez.
- La calidad se mide con `pnpm exec tsx scripts/search/evaluar.ts`: veintidós preguntas reales con su documento esperado.

Código: `apps/server/src/engine/search/` (analizador, motor, almacenamiento), `apps/server/src/search-routes.ts`, `scripts/search/`.

## Mediateca

Conocimiento tiene tres pestañas: **Mediateca**, **Buscar en todo** y **Memoria**. La mediateca guarda vídeos, reels, fotos, material de marca (guía de marca, logotipos), audio y documentos. Se sube con el botón «Subir» o arrastrando archivos; si hay una colección seleccionada, lo subido entra en ella.

- Borrar: `apps/server/src/papelera-archivos.ts`, rutas en `/api/papelera`. `PUT /:id` tira, `POST /:id/recuperar` devuelve, `DELETE /:id` borra para siempre y `DELETE /api/papelera` vacía la papelera de esa persona; también borra los bytes. Vale igual para los archivos de la empresa. Lo tirado queda cerrado a la memoria de los agentes. En la mediateca, el visor tiene «A la papelera».
- Servidor: `apps/server/src/media-routes.ts`, rutas `GET/POST /api/mediateca` y `PATCH /api/mediateca/:id`. Los bytes se guardan con el almacén de archivos existente (`files.ts`, importación durable con huella SHA-256); la ficha (`records`, tipo `media-items`) guarda colección, título, descripción y etiquetas.
- Vídeo y audio admiten hasta 200 MB (`AGNTIA_MEDIA_MAX_MB`); solo la ruta de subida de la mediateca acepta ese tamaño, el resto sigue limitado a 12 MB. Se reproducen en la página con saltos (cabecera `Range`).
- El rastreador indexa las fichas de la mediateca (tipo `medio`); cada una solo se devuelve a su dueño.
