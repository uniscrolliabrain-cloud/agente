# AgntiaPro

<!-- Proyecto preparado para la empresa. Se pone desde Proyectos con un toque; después manda lo que haya en la app, no este archivo. Sacado el 31-12-2026 de docs/pendientes. -->

El software con el que se lleva la empresa: agentes, aplicaciones, memoria y procesos en un mismo sitio, con permisos y con prueba de lo hecho.

Aquí se decide y se sigue el trabajo. El código vive en GitHub y El libro cuenta cómo es por dentro.

## En marcha

- [ ] Llevar este proyecto desde la app
  Usarlo a diario. Lo que moleste al usarlo entra como tarjeta.
  Hecho cuando: un segundo proyecto se crea y se lleva entero desde el móvil, sin tocar código.

## Por hacer

- [ ] Encender la copia de seguridad fuera del servidor @Alfonso
  Falta el permiso de Google: DRIVE_COPIA_ID y DRIVE_COPIA_SECRET.
  Hecho cuando: una copia hecha en el servidor se recupera en una base aparte y aparecen clientes, chats y archivos.
- [ ] Comprobar Damask y Neo4j en el servidor de verdad
  Los papeles no coinciden: el relevo dice que están conectados y el manual de Damask, que falta probarlo en producción.
  Hecho cuando: un archivo guarda dos versiones, se vuelve a la primera y el grafo responde.
- [ ] Poner un tope de gasto a la llave de Agntia Code @Alfonso
  En OpenRouter. Ahora se pueden elegir modelos caros.
- [ ] Probar en el móvil el «Atrás», el botón de acciones y la papelera @Alfonso
  Solo se han probado con un móvil simulado.
- [ ] Probar en el móvil la Sala con IA real, las apps de modelos y el juego @Alfonso
- [ ] Volver a hacer la copia del grafo @Alfonso
  En Patrimonio › Sala › Repasos.
- [ ] Elegir la primera empresa propia y su primer trabajo @Alfonso
  Hecho cuando: ese trabajo se ha hecho varias veces, se da por excelente y ya se puede descomponer en pasos.
- [ ] Borrar lo inventado de la empresa simulada @Alfonso
  Primero se enseña la lista de lo que se va y lo que se queda. También lo que salió de ahí: recuerdos, resúmenes, informes y copias en Calendar.
- [ ] Medir la memoria con 20 o 30 preguntas reales
  Se pasan antes y después de cada cambio: respuesta, fuente, tiempo y coste.
- [ ] Avisar en la app cuando se busca solo por palabras
  Sin la clave de significado nadie se entera.
  Hecho cuando: se sabe en cinco segundos cómo se está buscando y por qué.
- [ ] Elegir mejor el contexto y enseñar de dónde sale cada respuesta
- [ ] Un solo camino para el chat
  Hoy conviven el clásico y Cognition V2.
  Primero, el mapa de una pregunta en cada uno. Después, pasar lo que falte y retirar el clásico.
- [ ] Documentos propios de cada profesional
  Hecho cuando: uno contesta con un dato que solo está en su documento, dice cuál, y otro no lo ve.
- [ ] Que una corrección se quede
  Lo corregido en el chat sustituye a lo de antes y no vuelve a salir.
- [ ] Unir los dos buscadores de documentos
- [ ] Niveles «solo, prepara, contigo»
  Elegirlos es del fundador. Cambia pantallas: con capturas.
- [ ] Manejar Estudio y Gaming desde el chat
- [ ] Llevar el botón de acciones a las pantallas que no lo tienen
  Equipo, Analítica, Elia, El libro, Formación, Estudio y Agntia Code.
- [ ] Vaciar la papelera de archivos de una vez
- [ ] Borrar desde el visor de la mediateca
- [ ] Usar en Agntia Code las llaves de otras casas
  Codex solo habla un idioma: haría falta un traductor o comprobar quién lo ofrece.
- [ ] Revisión legal de los datos de clientes @Alfonso
- [ ] Desconectar Vercel de GitHub @Alfonso
  Su comprobación falla siempre y no cuenta.
- [ ] Certificar que ninguna empresa ve a otra antes de meter clientes
  Cognition V2 no arranca con la instalación compartida y la segunda barrera de la base está sin certificar.
- [ ] Dos revisiones seguidas, de agentes distintos, sin fallos graves
- [ ] Fallo: un corte entre guardar un correo y avisar pierde el aviso
  El correo no se pierde.
- [ ] Fallo: al consultar facturas de Stripe siempre da error
  Nadie apunta qué cliente de Stripe es cada uno.
- [ ] Fallo: Documentos y PDF vacíos no invitan a empezar

## En revisión

- [ ] Traducción de la app al inglés
  PR 335, abierto el 31 de diciembre.
- [ ] Podcast: entrevista con cara y descargas
  PR 332, abierto el 31 de diciembre.
- [ ] Render 3D dentro del Estudio
  PR 342, abierto el 31 de diciembre.
- [ ] Plan de enero y campaña del Auditor
  PR 327, abierto el 31 de diciembre.

## Ideas

- El Auditor: un agente que mira toda la empresa
  Campaña escrita y sin empezar.
- Una llave y un MCP de empresa para Claude y Codex
  Entran a los procesos sin poder cambiar el código.
- La oficina en realidad virtual para Meta
- Verticales sencillos y muy robustos, uno a uno
- Metachat: un chat que dirige a otros
- Presenter de interfaz: que la app abra lo que toca mientras hablas
- Ver la mente de los agentes: pensamientos, historial y recuerdos
- Hoja inteligente con aplicaciones dentro
- La empresa que nace como tutorial
- Marca propia por empresa, con la misma aplicación
- Instalación autónoma para un cliente
- Odoo Community como trastienda
- Un grafo de varias capas que se ordena según quién mira

## Decisiones

- Primero, que las empresas trabajen bien
  Correo, archivos, buenos textos, seguridad y procesos. El grafo de varias capas sale de ahí; no se persigue.
- Primero el trabajo, después el proceso
  Una persona lo piensa. Se hace a mano hasta que es excelente, o se programa y se ajusta.
- Nada sale sin el sí de una persona
- PostgreSQL manda y Neo4j es una copia
- Compartida y autónoma, con el mismo código
- El auditor se llama Auditor y lo ve todo en Agntia
- Un proyecto es contenido de la empresa, no código

## Apps

- app:codigo
- app:patrimonio
- app:drive
- app:observabilidad
- app:estudio
- app:ajustes

## El libro

- libro:doc/docs/manual/01-VISION.md
- libro:doc/docs/manual/02-PRODUCTO.md
- libro:doc/docs/manual/03-ARQUITECTURA.md
- libro:doc/docs/manual/07-KERNEL.md
- libro:doc/docs/manual/08-RUNTIME.md
- libro:doc/docs/manual/09-COGNICION.md
- libro:doc/docs/manual/11-CAPACIDADES.md
- libro:doc/docs/manual/14-OPERACIONES.md
- libro:doc/docs/manual/15-ROADMAP.md
- libro:doc/docs/manual/PATRIMONIO.md
- libro:doc/docs/manual/ux-estilo/05-NORMAS.md
