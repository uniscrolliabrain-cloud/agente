# Legacy de la web (apps/web)

Componentes que estaban en `apps/web/src` pero que la aplicación ya no pinta:
ningún archivo de la app, de WeLabs, de las pruebas ni del resto del repo los
importaba (comprobado por grafo de importaciones desde `apps/web/src/main.tsx`,
diciembre 2026). Se conservan aquí, con la misma ruta relativa que tenían bajo
`apps/web/src/`, para no perder el trabajo.

- No forman parte de ninguna compilación (`apps/ui-lab/tsconfig.json` solo incluye `src`).
- Sus imports relativos apuntan a la ubicación antigua: para reutilizar uno,
  muévelo de vuelta o ajusta sus rutas.
- Agntia Code (`workspaces/code-v1`) y los `.d.ts` se quedaron en la web.
