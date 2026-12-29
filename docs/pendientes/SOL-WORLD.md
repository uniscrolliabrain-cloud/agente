# Sol World: lo que falta

Qué es y cómo está hecho: [Espacio de juegos](../manual/ESPACIO-JUEGOS.md). Orden de trabajo:

1. **Límites fuera del modelo.** Pasar `revisa` de `elia-cuidado.ts` por lo que se escribe a Maya, a Gonzo y a los personajes de `/api/mundos/personaje`, y avisar a quien dirige. Hoy los límites de Maya y Gonzo van solo en su texto, y los personajes del juego no llevan los de menores.
2. **Maya hace imágenes.** Reutilizar `crear-tools.ts`, solo `crear_imagen`, con filtro para menores (español e inglés), tope por persona y día, y las imágenes a la vista de quien dirige. Hoy no puede.
3. **Pruebas de filtración.** Recorrer todas las rutas con las dos sesiones, en PostgreSQL. Sin revisar a fondo: `/api/files`, `/api/agent-personas`, `/api/auth/users`. Si `COGNITION_V2` o `agui` atendieran a esta empresa, el chat se saltaría a Maya y a Gonzo: tiene que cerrarse. `PUT /api/threads/:id` deja a quien colabora reescribir su propio chat.
4. **Agntia Code propio.** Otro usuario del sistema sin sudo, carpeta, puerto y llave: `CODE_BRIDGE_URL_JUEGO` y `CODE_BRIDGE_TOKEN_JUEGO`. No conectar sin comprobar desde dentro que no lee nada de Agntia.
5. **Gaming Factory de Roblox.** Proyecto con archivos Luau, comprobar, compilar con Rojo y publicar por Open Cloud. La clave, solo en el servidor; publicar pide siempre el sí de quien dirige.
