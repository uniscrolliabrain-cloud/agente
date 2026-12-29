# Sol World: lo que falta

Qué es y cómo está hecho: [Espacio de juegos](../manual/ESPACIO-JUEGOS.md). Orden de trabajo:

1. **Límites fuera del modelo: hecho** el 29 de diciembre para lo que se escribe a Maya, a Gonzo y a los personajes (`juego-cuidado.ts`). A quien dirige le llega un aviso si es a Maya o a Gonzo. Falta: enseñar ese aviso dentro de Sol World (hoy no tiene campana), avisar también de lo escrito a los personajes y revisar lo que contesta el modelo.
2. **Maya hace imágenes.** Reutilizar `crear-tools.ts`, solo `crear_imagen`, con filtro para menores (español e inglés), tope por persona y día, y las imágenes a la vista de quien dirige. Hoy no puede.
3. **Pruebas de filtración: hechas** el 29 de diciembre, todas las rutas con las dos sesiones en PostgreSQL, sin fugas entre empresas. Queda: `PUT /api/threads/:id` deja a quien colabora reescribir su propio chat, y no activar `COGNITION_V2` en esta empresa, porque se saltaría a Maya, a Gonzo y sus límites.
4. **Agntia Code propio.** Otro usuario del sistema sin sudo, carpeta, puerto y llave: `CODE_BRIDGE_URL_JUEGO` y `CODE_BRIDGE_TOKEN_JUEGO`. No conectar sin comprobar desde dentro que no lee nada de Agntia.
5. **Gaming Factory de Roblox.** Proyecto con archivos Luau, comprobar, compilar con Rojo y publicar por Open Cloud. La clave, solo en el servidor; publicar pide siempre el sí de quien dirige.
