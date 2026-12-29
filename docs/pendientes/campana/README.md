# Campaña de cierre

Para Codex, en autónomo. Encargada por el responsable el 26 de diciembre de 2026. **Esta sí es una orden de trabajo.**

El resultado que se quiere: repositorio cerrado y ordenado, multitenant hecho en sus dos formas, marca por empresa y aplicación de Android instalable.

Por dónde va: [HANDOFF.md](HANDOFF.md). Lo que hace Claude del servidor: [SERVIDOR.md](SERVIDOR.md).

## Qué puedes hacer sin preguntar

El responsable no quiere aprobar PR. Lo autoriza todo de antemano dentro de esta campaña:

- Crear ramas `cierre/…` desde `antesala`, abrir PR hacia `antesala` y **unirlos tú** cuando sus comprobaciones obligatorias estén en verde.
- Abrir el PR `antesala` → `main` y **unirlo tú** al terminar un bloque, con merge commit, si se cumplen las [condiciones para pasar a main](#pasar-a-main).
- Sacar código, archivos, pruebas y automatizaciones que esta campaña nombra.
- Borrar las ramas que dice el bloque 7.
- Decidir los detalles. Entre dos opciones buenas, la más sencilla. Apunta la decisión en el handoff y sigue.

No te pares a preguntar. Si algo depende de una clave, del servidor o del móvil del responsable, deja hecho todo lo demás, apúntalo en «Falta el responsable» del handoff y pasa a lo siguiente.

## Qué no puedes hacer

1. **Tocar cómo funcionan** Agntia Code (`apps/server/src/code`, `workspaces/code-v1`, `apps/computer`), la voz, el teléfono, las llamadas ni el vídeo. Se quedan como están, encendidos o apagados.
2. **Sacar** los grafos, el bus, el kernel, los cromos, la atención, las memorias o los 34 espacios de `packages/workspaces`. Se conservan aunque no se usen.
3. **Tocar datos reales.** Ni borrar, ni cambiar, ni copiar al repositorio. Los cambios de base de datos solo añaden: nada de quitar o renombrar columnas o tablas.
4. **Encender** agentes, trabajos de fondo, empresas o envíos. Lo nuevo nace apagado y con su interruptor. No ejecutes pruebas que gasten en modelos ni que envíen correos o mensajes.
5. **Cambiar** secretos, permisos, protecciones de ramas, Doppler, Fly o el servidor. No escribas en `produccion`, `antesala-lista`, `observatorio`, `archivo` (salvo lo que diga el bloque 7) ni `mapa`.
6. **Forzar**: ni `push --force`, ni reescribir historia, ni quitar, saltar o aflojar una prueba para que pase. Si sacas una pieza, sacas también las pruebas que solo la probaban a ella, y lo dices.
7. **Publicar algo privado.** El repositorio es público: sin claves, contactos, correos, nombres de clientes ni direcciones del servidor.
8. **Abrir frentes.** Fuera: simulador, cobros, mudanza de empresas, redes, Google Business, Odoo, mesas, chat maestro y lo demás de [IDEAS](../IDEAS.md).

[AGENTS.md](../../../AGENTS.md) sigue mandando en todo lo que esta campaña no diga.

## Cómo trabajar

1. Lee `AGENTS.md`, este archivo, el [handoff](HANDOFF.md) y el [mapa del código](../../mapa/CODIGO.md). Del mapa, solo la zona del bloque.
2. Un bloque cada vez, en orden. Dentro, PR pequeños: que cada uno se pueda deshacer solo.
3. Antes de cambiar algo, mira en el código quién lo produce y quién lo usa. Estos documentos orientan; el código manda.
4. Escribe la prueba de «hecho» y mírala fallar. Luego, el cambio más pequeño que la haga pasar.
5. Antes de cada PR: tipos (`pnpm typecheck` y el de `apps/web`), pruebas de lo tocado, `pnpm test:arquitectura`, `pnpm test:capacidades` y los siete `audit:` de la CI. La suite completa la pasa la CI.
6. Si una prueba falla, busca la causa. A veces es tiempo agotado por ejecutar muchas a la vez: repítela aparte antes de tocar nada.
7. Al unir cada PR, actualiza el handoff **en el mismo PR**. Si te quedas sin tokens, otro tiene que poder seguir leyendo solo ese archivo.
8. Si un arreglo no sale tras tres intentos distintos, deshazlo, apúntalo con lo que probaste y sigue con lo que no dependa de él.
9. Los comentarios y textos, en español sencillo. Cada archivo nuevo dice en su primera línea qué hace. Al terminar un bloque: `pnpm exec tsx scripts/mapa-codigo.ts`.
10. Puede haber otras sesiones trabajando. Antes de cada bloque, trae `antesala`; no pises lo ajeno.

### Pasar a main

Unir a `main` publica en producción, en `app.agntiapro.com`. Se hace al terminar los bloques 1, 2, 3, 4, 5 y 7, solo si se cumple todo:

- `antesala/probada` está en verde en el último commit de `antesala`.
- `https://antesala.agntiapro.com/api/health` responde bien con esa versión ya instalada (tarda unos minutos).
- El PR sale de `antesala` y el control «solo desde antesala» pasa.
- En [SERVIDOR.md](SERVIDOR.md) o en la rama `campana/preparacion` consta una **copia de la base recuperada de verdad**. Si no consta, no pases nada a `main`: sigue acumulando en `antesala` y apúntalo.

Después comprueba `https://app.agntiapro.com/api/health`. Si falla, revierte en `antesala`, pasa la reversión a `main` y apunta qué ocurrió antes de seguir.

## Bloque 0. Arrancar

- Si el PR #243 sigue abierto, únelo a `antesala` cuando esté en verde: trae esta campaña, la documentación ordenada y el mapa.
- Etiqueta el `main` de ese momento como `antes-del-cierre` y sube la etiqueta. Es la forma de volver a todo lo que se saque.
- Lee la rama `campana/preparacion`, si existe, para saber qué ha dejado hecho el servidor.

**Hecho cuando:** la campaña está en `antesala` y la etiqueta existe en GitHub.

## Bloque 1. Copias de seguridad

Fallo comprobado: con Postgres en `localhost` o `127.0.0.1`, `apps/server/src/backup.ts` lo toma por la base embebida, busca una carpeta que no existe y dice que la base va en la copia.

- Distinguir la base embebida de un Postgres que está en la misma máquina.
- Con Postgres, hacer el volcado con `pg_dump` y meterlo en la copia. Si no se puede, la copia **falla y avisa**; nunca sale en verde sin base.
- `backup:restore` recupera también la base, en una base vacía y distinta. Se niega a escribir sobre una que tenga datos.
- La copia de una sola empresa (`backup-tenant.ts`) dice con claridad que no lleva la base, o la lleva.
- Las contraseñas no aparecen en la línea de órdenes, en el registro ni en el manifiesto.

**Hecho cuando:** una prueba con un Postgres real en la CI crea dos empresas con chats y archivos, copia, recupera en otra base y los datos coinciden; y otra prueba demuestra que sin `pg_dump` falla.

## Bloque 2. Limpieza

Todo lo que salga queda en la etiqueta `antes-del-cierre` y apuntado en `docs/pendientes/GUARDADO.md`: qué era, dónde estaba, por qué salió y cómo volver a ponerlo, con enlace a la etiqueta. Un PR por cada punto.

**2a. Sprints de 15 días.** Los sitios están en el [plan de cierre](../CIERRE.md#3-sprints-de-15-días).

- Salen el plan, su ejecución, sus tarjetas en el chat, sus órdenes y sus llamadas a modelos.
- Se quedan la agenda con sus tareas normales, las historias, las fichas y los recuerdos de los profesionales. Separa primero `professional-memories` y `professional-brief`, que mezclan las dos cosas.
- Los datos guardados no se tocan. La app deja de leerlos sin dar error; la agenda de una empresa que tenga sprints guardados se abre bien, y hay una prueba de ello.
- Apunta `scripts/cargar-sprints.ts` y la rama de la que lee en `GUARDADO.md`.

**2b. Piezas sin conectar.** La lista sale del mapa del código: «ningún archivo lo importa» o «solo lo usan pruebas».

- Antes de sacar una, búscala en el léxico (rama `campaign/maduracion-25`, solo lectura), en [PIEZAS-SUELTAS](../PIEZAS-SUELTAS.md) y en `PROTEGIDOS` de `tests/arquitectura/reglas.test.ts`.
- Se quedan: las protegidas, las del punto 2 de «Qué no puedes hacer», las del bloque 6 y las que arranque un contenedor, un guion o una página.
- Con duda, se queda y se apunta por qué.

**2c. Laboratorio de diseño.** `apps/ui-lab` (90 MB) sale a una rama nueva, `laboratorio`, que lo conserva entero.

- Antes, busca qué lo usa fuera de su carpeta: `apps/web/vite.config.ts`, pruebas, `scripts/observe`, `clientes`, `tools`, `pnpm-lock.yaml` y las automatizaciones `ui-lab*`, `ux01-visual-gate`, `company-visual-check` y `welabs-*`. Lo que la app necesite se pasa a `apps/web`; las automatizaciones que solo servían al laboratorio salen con él.
- La web se construye y se ve igual.

**2d. Repetidos y automatizaciones.** De las copias exactas que queden fuera de `docs/legacy`, una sola. Salen las automatizaciones «de una campaña ya pasada» de [PIEZAS-SUELTAS](../PIEZAS-SUELTAS.md#automatizaciones-de-github-que-ya-no-trabajan). Las de producción no se tocan: se apuntan.

**2e. Llamadas a modelos.** Haz la lista de cada sitio que llama a un modelo: qué lo provoca, con qué modelo, con qué tope y si ocurre sin que haya una persona delante. Déjala en `docs/manual/MODELOS.md`. Regla del responsable: **nada gasta ni habla sin él**. Lo que gaste sin persona y esté encendido de fábrica pasa a apagado de fábrica. No cambies los modelos ni el camino del chat.

**Hecho cuando:** no queda código de sprints, `GUARDADO.md` lo cuenta todo, la app arranca y la CI está en verde.

## Bloque 3. Multitenant

Lo decidido está en [PLATAFORMA](../PLATAFORMA.md): **un solo código y dos tipos de instalación.** *Compartida*, con muchas empresas. *Autónoma*, con una. Todo dato lleva siempre su empresa: no se quita el prefijo ni el selector. La auditoría que proponía quitarlos ya no vale.

- **Tipo de instalación por configuración.** Una variable, con «compartida» de fábrica. En la autónoma se fija la empresa: no se puede crear otra ni cambiar, y el selector no aparece. Lo decide el servidor, no la pantalla.
- **Separación en el programa.** Revisa todas las rutas, los trabajos de fondo, los archivos, la búsqueda, los avisos en directo y las copias. Corrige lo que deje ver algo de otra empresa y añade su prueba.
- **Separación en la base (RLS).** Hoy la memoria V2 se niega a arrancar con `MULTI_TENANT_SHARED=true` (`app.ts`, `cognition/v2/runtime.ts` y `storage.ts`). Haz que funcione con las reglas puestas y pruébalo contra un Postgres real, con un usuario sin permisos especiales. Solo entonces quita esos cortes. Si no se puede demostrar, déjalos y apúntalo.
- **Pruebas que no se saltan.** `b01-rls-fixture.yml` ya levanta un Postgres: que corra también en los PR a `antesala` que toquen estos archivos.
- **Alta de una empresa** con una sola orden (`provision-client`), que se pueda repetir sin duplicar y con su guía en el manual.
- **Tope de gasto por empresa** ajustable sin tocar código. El de fábrica (50 € al día) es demasiado para un plan pequeño: déjalo configurable y no cambies el de Agntia.

`MULTI_TENANT_SHARED` no se enciende en producción: eso lo decide el responsable.

**Hecho cuando:** con dos empresas de prueba y Postgres real, ninguna ve clientes, chats, archivos, recuerdos, avisos ni búsquedas de la otra, con RLS y sin ella; y una instalación autónoma de prueba no deja crear una segunda.

## Bloque 4. Marca por empresa

- Una ficha por empresa: nombre, logo, icono, dos colores y texto de entrada. Se guarda con los datos de la empresa y la cambia su propietario en Ajustes.
- Sin ficha, todo se ve exactamente como hoy.
- Los dos colores entran por las variables que ya existen, en claro y en oscuro, y la letra se tiene que seguir leyendo: si un color no contrasta, se ajusta.
- Pasa a variables los colores escritos a mano del marco, el menú, el chat, el acceso y Ajustes. No hace falta más.
- Donde el usuario lea «Agntia» como nombre de la app, sale el de la empresa. Los textos legales y el nombre de los profesionales no cambian.
- El logo se comprueba como cualquier archivo subido: tipo, tamaño y nada que se ejecute.

**Hecho cuando:** dos empresas se ven distintas y funcionan igual, con capturas en móvil y escritorio, claro y oscuro.

## Bloque 5. Aplicación

**5a. Web instalable.** Manifiesto con nombre, icono y colores de la empresa; iconos en sus tamaños; pantalla completa; y un aviso discreto para instalarla. El trabajador de la web no guarda respuestas del servidor ni datos de empresa, y una versión nueva aparece sin reinstalar (ya existe `lib/fresh-version.ts`). Sin conexión, una pantalla que lo diga.

**5b. Avisos.** Notificaciones del navegador, apagadas hasta que la persona las encienda en Ajustes, con las preferencias que ya hay (`notification-prefs.ts`). Solo dicen que hay algo que mirar, sin el contenido. Cada una abre su sitio y solo llega a quien pertenece a esa empresa. Al salir de la cuenta, dejan de llegar. Sin sus claves en el servidor, la función no aparece.

**5c. Android.** En `apps/android`, una aplicación que abre `https://app.agntiapro.com` a pantalla completa con el sistema oficial de Google para esto (Trusted Web Activity, por ejemplo con Bubblewrap). Se elige porque se actualiza con la web y el acceso con Google funciona, cosa que no pasa en una ventana incrustada.

- Mira antes la rama `android` (solo lectura). Lleva la web copiada dentro y permisos que no hacen falta. Aprovecha iconos o ideas; no traigas el asistente, la escucha ni el control del móvil.
- Tienen que funcionar: entrar, micrófono, cámara, subir archivos, botón de atrás, enlaces y avisos.
- La dirección es configurable, para que una instalación autónoma pueda tener su propia app.
- Una automatización de GitHub construye el APK y el archivo de Google Play. Las claves de firma se leen de los secretos `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` y `ANDROID_KEY_PASSWORD`. Si no están, construye uno de prueba y lo dice. Nunca subas una clave de firma.
- `/.well-known/assetlinks.json` sale de configuración con la huella de esa firma.
- El APK queda en una publicación de GitHub con enlace directo, para bajarlo desde el móvil. Guía corta en `docs/manual/APLICACION-ANDROID.md`.

**Hecho cuando:** el APK se construye en GitHub, arranca en un emulador, y la guía explica al responsable cómo instalarlo. Que funcione en su móvil lo comprueba él: apúntalo como pendiente, no como hecho.

## Bloque 6. Lo casi acabado

Solo si los bloques 1 a 5 están terminados. En este orden, cada uno con su interruptor apagado y sin gastar por su cuenta:

1. Editar un trozo de una respuesta: [tema 9](../../mapa/MAPA.md#9-editar-un-trozo-de-una-respuesta).
2. Documentos propios de cada profesional: [tema 5](../../mapa/MAPA.md#5-documentos-propios-de-cada-profesional). Conectar el lector y la carga; los documentos los pone el responsable.
3. Enseñar las recetas propuestas para que él las acepte o no: [tema 6](../../mapa/MAPA.md#6-aprender-recetas-de-lo-que-sale-bien).
4. Los avisos del verificador, que hoy nadie manda: [tema 8](../../mapa/MAPA.md#8-el-verificador).

Lo que no dé tiempo se queda como está.

## Bloque 7. Cerrar

- **Documentación.** Sigue en cinco carpetas: `mapa`, `manual`, `pendientes`, `coherencia` y `legacy`. El manual cuenta lo que hay ahora; `AGENTS.md`, `README.md`, `CHANGELOG.md`, el mapa y la lista de pendientes, al día. Enlaces comprobados.
- **Ramas.** Borra las 540 archivadas, una a una: solo si su commit es el que apunta `INDICE.md` de la rama `archivo` y ese commit sigue al alcance desde `archivo`. Borra también las que tengan todo su trabajo dentro de `antesala` (`git merge-base --is-ancestor`) y nadie haya tocado en siete días, y las tuyas ya unidas. **No borres** las que tienen trabajo propio de [RAMAS](../RAMAS.md), `laboratorio`, `android`, `mapa`, `unused/session-signing-key` ni las que estén en uso. Deja en `RAMAS.md` las que quedan.
- **Congelar.** `antesala` a `main`, producción sana y etiqueta `cerrado-2026-12` (o el mes que sea). En `AGENTS.md`: el repositorio está congelado, solo entran arreglos y lo que pida el responsable.
- **Resumen** en el handoff, para una persona que no programa: qué hay nuevo, cómo probarlo desde el móvil paso a paso, qué salió y dónde está guardado, qué no quedó hecho y qué le toca a él.

**Hecho cuando:** `main` y `antesala` tienen el mismo contenido, todo está en verde y el resumen está escrito sin dar por hecho nada que no se haya comprobado.
