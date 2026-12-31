# Espacio: cuenta Agntia, Drive, documentos, PDF y perfil

Cada persona de la empresa tiene su dirección, su contraseña y su Drive privado de 5 GB. Lo que hace un dedo se le puede pedir a la IA, y se puede deshacer.

## Cuenta

- En la entrada, «Continuar con Agntia» va encima de Google y GitHub. Se entra con la dirección (`nombre` o `nombre@dominio`) y la contraseña.
- La primera vez se toca «Es mi primera vez» en la entrada: se entra con Google y se cae directo en crear la dirección y la contraseña. «Entrar con contraseña» también acepta la dirección de la empresa.
- El dominio es `MAIL_DOMAIN`; si falta, el de la web.
- Quien dirige la empresa crea las cuentas en **Perfil y cuenta › Mi cuenta** y envía un enlace. El enlace sirve una vez, caduca en 72 horas y su clave va detrás de `#`, así que no llega a los registros del servidor. La contraseña la elige la persona y nadie más la ve.
- Cambiar la contraseña pide la anterior, o haber entrado hace menos de 30 minutos, y cierra las demás sesiones. Quitar el acceso las cierra todas.

## Drive

| Qué | Límite |
| --- | --- |
| Espacio por persona | 5 GB, con la papelera |
| Archivo | 2 GB, subido por trozos y con reanudación |
| Reserva del disco | 10 GB: con menos no se admiten subidas |

Los archivos están en `DATA_DIR/tenants/<empresa>/drive/<persona>` y sus datos en la base. Nadie, tampoco quien dirige, ve lo que no se comparte con él. Se comparte con personas o con toda la empresa, nunca fuera. Lo que un navegador podría ejecutar (HTML, SVG…) solo se descarga.

## Documentos y PDF

- El editor es Tiptap y el lector EmbedPDF, los dos MIT. El lector no pide letras ni programas a otras webs.
- Los documentos se guardan solos, con 20 versiones y comentarios. Si dos personas guardan a la vez, se pregunta con cuál quedarse.
- Cada archivo enseña una foto pequeña: fotos, vídeos y PDF, la suya; lo demás, una de su tema. Ver «Fotos pequeñas».
- Los archivos pueden guardar sus versiones, hasta 100 MB cada una: menú del archivo, «Versiones guardadas». Subir una nueva no borra la anterior. Ver [Damask](capacidades/DAMASK.md).
- La firma se dibuja con el dedo. Es una firma simple: no lleva certificado digital. No se guarda aparte y la IA no puede ponerla.
- Rellenar un PDF crea una copia; el original no cambia.

## La IA

Solo trabaja cuando alguien se lo pide y solo ve lo que esa persona puede ver.

| Puede | Nunca |
| --- | --- |
| Buscar, resumir, ordenar, escribir y proponer | Compartir, publicar, firmar o borrar para siempre |

Drive enseña los pasos antes de hacerlos. En el chat, los agentes tienen `archivos_buscar`, `archivos_leer`, `archivos_ordenar`, `documento_crear` y `documento_cambiar`.

## API

Todo pide sesión de una persona, salvo entrar y estrenar la cuenta (`/api/auth/agntia/*`) y los enlaces firmados de archivos e imágenes.

- `/api/cuenta`: dirección, contraseña, sesiones y equipo.
- `/api/drive`: carpetas, subidas, compartir, papelera, documentos y PDF.
- `/api/perfil`: página de cada persona y muro de la empresa.

El cliente está en `apps/web/src/api/espacio.ts`. Pruebas: `tests/espacio.test.ts` y `apps/web/tests/espacio.test.ts`.

## Todavía no

Entrar con Agntia en webs de terceros, leer escaneos, varias personas escribiendo a la vez en el mismo párrafo y las hojas de cálculo dentro de Drive (están en su propia pantalla).

## Fotos pequeñas

- La hace el navegador al ver el archivo por primera vez, en `drive-v1/miniaturas.ts`, y la guarda si es de quien mira: `PUT /api/drive/:id/miniatura`. `GET` la lee con los mismos permisos que el archivo. Vale para lo que ya estaba subido.
- Es un JPEG de hasta 480 px y 200 KB, al lado del original, que no se toca. Si el archivo cambia, se hace otra; si se borra para siempre, se va con él. No cuenta como cambio ni como versión.
- Fotos de hasta 25 MB y PDF de hasta 15 MB; vídeos, sin tope. Si no se puede leer, sale la de su tema.
- Las de tema están en `apps/web/src/workspaces/drive-v1/fotos/`, cuadradas, de 320×320 y con el nombre `tema-NN.webp`. Para añadir una basta con dejarla ahí. Los temas y sus palabras, en `temas.ts`. Un archivo tiene siempre la misma mientras no se añadan fotos a su tema.
