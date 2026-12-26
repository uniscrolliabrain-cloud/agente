# Gaming

Parte del [mapa de Agntia](../MAPA.md). 16 piezas, con enlaces fijados a [`a33b6f0e9`](https://github.com/uniscrolliabrain-cloud/agente/tree/a33b6f0e96af85fb079904fc21a17d84df312006) (26-12-2026). Sin marca, el código usa la pieza; no significa que se haya probado a mano. «Sin pantalla»: la app no llama a esa ruta. «Sin etiqueta»: la variable no está explicada en ningún manual.

## Cajones: dónde se guarda

- `family-member` · [gift.ts:147](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gift.ts#L147): Resto de una versión anterior de la entrada de invitados.
- `game-worlds` · [worlds.ts:59](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/worlds.ts#L59): Mundos de Gaming.
- `gift-arrivals` · [gift.ts:178](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gift.ts#L178): Llegadas por enlace de invitado.
- `gift-guests` · [gift.ts:171](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gift.ts#L171): Invitados.

## Rutas: lo que la app pide

### Mundos de Gaming

- `DELETE /api/mundos/:id` · [worlds.ts:85](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/worlds.ts#L85)
- `GET /api/mundos` · [worlds.ts:47](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/worlds.ts#L47)
- `GET /api/mundos/:id` · [worlds.ts:63](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/worlds.ts#L63)
- `GET /api/mundos/piezas` · [worlds.ts:33](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/worlds.ts#L33)
- `GET /api/mundos/piezas/:path{.+}` · [worlds.ts:39](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/worlds.ts#L39)
- `POST /api/mundos` · [worlds.ts:53](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/worlds.ts#L53)
- `POST /api/mundos/:id/compartir` · [worlds.ts:81](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/worlds.ts#L81)
- `PUT /api/mundos/:id` · [worlds.ts:77](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/worlds.ts#L77)

### Entrada de invitados

- `GET /api/regalo` · [gift.ts:135](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gift.ts#L135)
- `POST /api/regalo` · [gift.ts:141](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gift.ts#L141)
- `POST /api/regalo/llegada` · [gift.ts:176](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gift.ts#L176)

## Interruptores y ajustes

### Gaming

- `WORLD_ASSETS_URL` · [worlds.ts:18](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/worlds.ts#L18) **Sin etiqueta.**
