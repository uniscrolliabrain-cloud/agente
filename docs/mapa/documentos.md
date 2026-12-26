# Documentos

Parte del [mapa de Agntia](../MAPA.md). 67 piezas, con enlaces fijados a [`a33b6f0e9`](https://github.com/uniscrolliabrain-cloud/agente/tree/a33b6f0e96af85fb079904fc21a17d84df312006) (26-12-2026). Sin marca, el código usa la pieza; no significa que se haya probado a mano. «Sin pantalla»: la app no llama a esa ruta. «Sin etiqueta»: la variable no está explicada en ningún manual.

## Capacidades: lo que saben hacer

- `import_pdf` · [bootstrap.ts:26](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/bootstrap.ts#L26): Traer un PDF.
- `inspect_pdf` · [bootstrap.ts:27](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/bootstrap.ts#L27): Mirar un PDF.
- `fill_pdf` · [bootstrap.ts:28](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/bootstrap.ts#L28): Rellenar un PDF.

## Funciones

- Formación · [catalog.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/web/src/workspaces/formation/catalog.ts) y [FormationV4Workspace.tsx](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/web/src/workspaces/formation-v4/FormationV4Workspace.tsx): 120 lecciones previstas y ningún vídeo. **A medias.**

## Cajones: dónde se guarda

- `drive-doc-versions` · [drive.ts:301](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/drive.ts#L301): Versiones de un documento.
- `drive-docs` · [drive.ts:285](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/drive.ts#L285): Documentos.
- `drive-nodes` · [drive.ts:151](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/drive.ts#L151): Carpetas y archivos.
- `drive-shares` · [drive.ts:183](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/drive.ts#L183): Con quién se comparte cada archivo.
- `drive-texts` · [drive.ts:259](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/drive.ts#L259): Texto de los archivos para buscar.
- `drive-uploads` · [drive.ts:221](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/drive.ts#L221): Subidas en curso.
- `file-import-intents` · [files.ts:267](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/files.ts#L267): Importaciones pedidas.
- `files` · [files.ts:196](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/files.ts#L196) y [workspace.ts:532](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/workspace.ts#L532) y [service.ts:1292](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/service.ts#L1292): Archivos.
- `imports` · [workspace.ts:986](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/workspace.ts#L986): Importaciones hechas.
- `media-items` · [media-routes.ts:128](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/media-routes.ts#L128) y [service.ts:398](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/service.ts#L398) y [rastrear.ts:194](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/search/rastrear.ts#L194): Fotos y vídeos de la Mediateca.
- `sheets` · [hojas-routes.ts:37](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/hojas-routes.ts#L37): Hojas de cálculo.

## Rutas: lo que la app pide

### Archivos, documentos y PDF

- `DELETE /api/drive/:id` · [rutas.ts:69](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L69)
- `DELETE /api/drive/papelera` · [rutas.ts:49](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L49)
- `DELETE /api/drive/subidas/:id` · [rutas.ts:54](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L54)
- `GET /api/drive` · [rutas.ts:35](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L35)
- `GET /api/drive/:id` · [rutas.ts:66](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L66)
- `GET /api/drive/:id/contenido` · [rutas.ts:70](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L70)
- `GET /api/drive/:id/documento` · [rutas.ts:86](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L86)
- `GET /api/drive/:id/documento/version` · [rutas.ts:87](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L87)
- `GET /api/drive/:id/documento/versiones` · [rutas.ts:95](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L95)
- `GET /api/drive/:id/documento/versiones/:version` · [rutas.ts:96](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L96)
- `GET /api/drive/:id/pdf` · [rutas.ts:101](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L101)
- `GET /api/drive/files` · [app.ts:1763](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1763)
- `GET /api/drive/files/:id/content` · [app.ts:1767](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1767)
- `PATCH /api/drive/:id` · [rutas.ts:67](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L67)
- `PATCH /api/drive/:id/documento/comentarios/:comentario` · [rutas.ts:98](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L98)
- `POST /api/drive/:id/documento/comentarios` · [rutas.ts:97](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L97)
- `POST /api/drive/:id/documento/pdf` · [rutas.ts:94](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L94)
- `POST /api/drive/:id/documento/pedir` · [rutas.ts:89](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L89)
- `POST /api/drive/:id/pdf/proponer` · [rutas.ts:103](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L103)
- `POST /api/drive/:id/pdf/rellenar` · [rutas.ts:107](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L107)
- `POST /api/drive/:id/pdf/separar` · [rutas.ts:102](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L102)
- `POST /api/drive/:id/preguntar` · [rutas.ts:82](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L82)
- `POST /api/drive/carpetas` · [rutas.ts:41](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L41)
- `POST /api/drive/deshacer` · [rutas.ts:43](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L43)
- `POST /api/drive/documentos` · [rutas.ts:56](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L56)
- `POST /api/drive/files/:id/index` · [app.ts:1772](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1772)
- `POST /api/drive/ordenar` · [rutas.ts:42](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L42)
- `POST /api/drive/pdf/unir` · [rutas.ts:60](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L60)
- `POST /api/drive/pedir` · [rutas.ts:48](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L48)
- `POST /api/drive/subidas` · [rutas.ts:51](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L51)
- `POST /api/drive/subidas/:id/fin` · [rutas.ts:53](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L53)
- `PUT /api/drive/:id/compartir` · [rutas.ts:68](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L68)
- `PUT /api/drive/:id/documento` · [rutas.ts:88](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L88)
- `PUT /api/drive/subidas/:id` · [rutas.ts:52](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L52)

### Hojas de cálculo

- `DELETE /api/hojas/:id` · [hojas-routes.ts:51](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/hojas-routes.ts#L51)
- `GET /api/hojas` · [hojas-routes.ts:29](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/hojas-routes.ts#L29)
- `GET /api/hojas/:id` · [hojas-routes.ts:43](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/hojas-routes.ts#L43)
- `PATCH /api/hojas/:id` · [hojas-routes.ts:44](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/hojas-routes.ts#L44)
- `POST /api/hojas` · [hojas-routes.ts:34](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/hojas-routes.ts#L34)

### Buscador

- `GET /api/buscador` · [search-routes.ts:11](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/search-routes.ts#L11)

### Leer documentos

- `GET /api/documents` · [document-read-routes.ts:13](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/document-read-routes.ts#L13)
- `GET /api/documents/:id/content` · [document-read-routes.ts:32](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/document-read-routes.ts#L32)

### Archivos del chat

- `GET /api/files/:id/content` · [app.ts:1918](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1918)
- `POST /api/files` · [app.ts:1903](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1903)
- `POST /api/files/:id/fill` · [app.ts:1942](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1942)

### Fotos y vídeos

- `GET /api/mediateca` · [media-routes.ts:92](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/media-routes.ts#L92)
- `GET /api/mediateca/:id` · [media-routes.ts:144](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/media-routes.ts#L144)
- `GET /api/mediateca/captura` · [media-routes.ts:81](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/media-routes.ts#L81)
- `PATCH /api/mediateca/:id` · [media-routes.ts:173](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/media-routes.ts#L173)
- `POST /api/mediateca` · [media-routes.ts:106](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/media-routes.ts#L106)
- `POST /api/mediateca/:id/process` · [media-routes.ts:152](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/media-routes.ts#L152)
- `PUT /api/mediateca/captura` · [media-routes.ts:85](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/media-routes.ts#L85)
