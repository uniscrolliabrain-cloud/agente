# Web comercial

`www.agntiapro.com` es la web comercial y `app.agntiapro.com` la aplicación. Las dos salen del mismo servidor y se publican a la vez.

- Portada: `apps/web/src/landing/Landing.jsx`. Entrada propia: `apps/web/sitio/index.html` y `src/landing/sitio.tsx`.
- `pnpm --filter @agente/web build` construye la aplicación en `dist` y la web en `dist/sitio`.
- `apps/server/src/web-comercial.ts` decide por dominio. En `www` solo responde la portada, lo legal y sus imágenes; la API y la aplicación no.
- «Acceso clientes» y las entradas antiguas de `www` llevan a `https://app.agntiapro.com/?acceso=1`.
- `agntiapro.com` redirige a `www.agntiapro.com`.
- Para verla antes de publicarla: `/sitio/` en la antesala.
- El formulario de reserva es de demostración: no envía ni guarda datos.
