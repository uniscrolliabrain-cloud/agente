# Sol World: lo que falta

Qué es y cómo está hecho: [Espacio de juegos](../manual/ESPACIO-JUEGOS.md). Orden de trabajo:

1. **Límites fuera del modelo: hecho.** Lo que se escribe a Maya, a Gonzo y a los personajes (`juego-cuidado.ts`), con aviso en la campana de quien dirige. También se revisa lo que contestan los personajes. Falta revisar lo que contestan Maya y Gonzo, que sale palabra a palabra.
2. **Maya hace imágenes: hecho** (`juego-imagen.ts`), con filtro, tope por persona y día, y a la vista de quien dirige. Falta probarlo con el modelo de verdad y revisar la imagen ya hecha.
3. **Pruebas de filtración: hechas** el 29 de diciembre, todas las rutas con las dos sesiones en PostgreSQL, sin fugas entre empresas. Queda: `PUT /api/threads/:id` deja a quien colabora reescribir su propio chat, y no activar `COGNITION_V2` en esta empresa, porque se saltaría a Maya, a Gonzo y sus límites.
4. **Agntia Code propio: hecho en el código, falta ponerlo en el servidor.** Contenedor, disco y llave aparte ([cómo](../manual/ESPACIO-JUEGOS.md)). Antes de conectarlo, pasar allí `code-juego-smoke.mjs`. Falta probarlo con el modelo de verdad, y al portero con mensajes de verdad.
5. **Gaming Factory de Roblox.** Proyecto con archivos Luau, comprobar, compilar con Rojo y publicar por Open Cloud. La clave, solo en el servidor; publicar pide siempre el sí de quien dirige.
6. **Luau Academy.** Hecha la base: mapa de 14 mundos (4 jugables), 22 lecciones, 8 formatos de ejercicio, XP, racha, insignias, dominio, repaso y Gonzo con la clase en el chat (`tests/juego-academia.test.ts`). Cada mundo tiene portada y sale en el muro. Faltan los Mundos 4 a 13, las aventuras, la voz en directo y el sandbox de código.
