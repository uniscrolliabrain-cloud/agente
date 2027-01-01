# API y SDK

Para quien programa. Si entras por MCP no necesitas esta página.

## Lo que hay hoy

Una ruta, en [claves.ts](../../../apps/server/src/entrada/claves.ts), pendiente de publicar:

```bash
curl -H "Authorization: Bearer $AGNTIA_CLAVE" https://app.agntiapro.com/api/entrada/yo
```

```json
{ "conduce": "Claude", "para": "Nombre de la persona", "empresa": "agntia" }
```

Cualquier otra ruta de `/api/entrada` responde 404 con `NOT_IN_ENTRY`. Las demás rutas de AgntiaPro no aceptan la clave y responden 401.

## La clave

- La crea el fundador en Ajustes › Claves de entrada y la confirma con un código que llega a su correo.
- Se guarda en el entorno o en Doppler, con el nombre `AGNTIA_CLAVE`. Nunca en el código, en un chat ni en la dirección de una página.
- Una clave para cada programa. Así se sabe quién hizo qué y se quita una sin tocar las demás.
- Si se ha visto donde no debía, se quita y se crea otra.

## Cómo será la API *(por hacer)*

- Cada herramienta del [listado](HERRAMIENTAS.md) se llama igual por MCP, API y SDK, y pasa por las mismas comprobaciones.
- La empresa sale de la clave. Mandarla en los datos no sirve para cambiarla.
- Lo que cambia algo lleva una clave de repetición: pedir lo mismo dos veces lo hace una.
- Aceptado no es hecho: se consulta el trabajo hasta que acabe.
- El listado de rutas se genera desde el código, para que no diga otra cosa.

## Cómo será el SDK *(por hacer; los nombres pueden cambiar)*

```ts
const agntia = new Agntia({ clave: process.env.AGNTIA_CLAVE });
const avisos = await agntia.usa("fichas_buscar", {});
```

Una sola función para todas las herramientas, con sus tipos sacados del servidor. Así no hay un segundo listado que mantener.
