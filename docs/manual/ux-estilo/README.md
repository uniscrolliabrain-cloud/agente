# Nuevo estilo UX: informes de trabajo

Rama de trabajo para el nuevo estilo visual de la web (no Agntia Code). Aquí se dejan las fotos de referencia y los informes de lo que se haría. **No cambia el comportamiento** hasta que el responsable apruebe un informe de aplicación.

## Estructura
- `referencias/`: fotos aportadas por el responsable, con nombres `NN-pantalla.png` (p. ej. `01-chat-movil.png`).
- `01-SISTEMA.md`: sistema de diseño extraído de las fotos (paleta, tipografía, espaciado, radios, sombras, densidad y componentes).
- `02-INVENTARIO.md`: dónde vive hoy el estilo en `apps/web` (tokens, CSS y componentes compartidos) y qué cambia.
- `03-PLAN.md`: orden de aplicación por minicampañas, con criterio de aceptación y capturas de antes y después.
- `NN-INFORME-*.md`: un informe por paso ejecutado (qué se hizo, archivos, capturas, pruebas, pendientes).

## Reglas
- **Antes de tocar un botón, una pantalla o el logo: [05-NORMAS](05-NORMAS.md).**
- Primero los tokens y los componentes compartidos; después las pantallas.
- Inspirarse en el estilo de las fotos, sin copiar la marca, el logo ni los recursos de otros productos.
- Cada paso con verificación: `pnpm typecheck`, pruebas de la web y capturas en móvil y escritorio.
- Nada se lleva a main sin revisión.

## Estado
| Paso | Estado |
|---|---|
| Fotos de referencia | 33 recibidas, SUFICIENTE (01–32 en `referencias/`; la de verificación no se guarda) |
| 01 Sistema | v4 cerrado para móvil; falta escritorio |
| 02 Inventario | TODO |
| 03 Plan | TODO |
