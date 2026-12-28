# Mapa de Agntia

Para orientar a cualquier agente antes de tocar el código. Cada tema dice qué se quiere, cómo está, dónde mirar y cuándo está hecho.

- **No es una orden de trabajo.** No autoriza a encender, conectar, borrar ni publicar nada: lo decide el responsable. Mandan [AGENTS.md](../../AGENTS.md) y el código.
- **Los enlaces van fijados** al commit [`a33b6f0e9`](https://github.com/uniscrolliabrain-cloud/agente/tree/a33b6f0e96af85fb079904fc21a17d84df312006) (antesala, 26-12-2026). La línea no se mueve, pero el código sí: abre también el archivo actual por su ruta antes de cambiar nada.
- **Qué hace cada archivo** está en el [mapa del código](CODIGO.md).
- **Los temas salen** del plan del fundador y de lo que está a medias. El orden es el del plan.
- **Después de ese commit** se retiraron 14 archivos del servidor sin uso ([#244](https://github.com/uniscrolliabrain-cloud/agente/pull/244)). Dos salen en las zonas y ya no existen: `engine/actors/professional-profile.ts` y `engine/notifications-stream.ts`.
- **Desde entonces, 28-12-2026:** cada agente tiene su chat y una línea del tiempo; hay «borrar y olvidar»; los agentes apuntan en la agenda y hacen hojas de cálculo desde el chat, y recuerdan que lo hicieron; el juego tiene bosque, Nácar y Aérea, y mapa con teletransporte. Lo hecho y lo que falta, en [Terminar todo](../pendientes/TERMINAR.md).
- **Al cerrar un tema**, cambia su estado aquí en el mismo PR. Si hay que rehacer enlaces, fíjalos al commit nuevo.

## Índice

**Cerrar la base**

- [1. Copias de seguridad que se puedan recuperar](#1-copias-de-seguridad-que-se-puedan-recuperar)
- [2. Multitenant: que ninguna empresa vea a otra](#2-multitenant-que-ninguna-empresa-vea-a-otra)
- [3. Nada sale sin aprobación](#3-nada-sale-sin-aprobación)

**Los agentes**

- [4. Sprints por el runtime](#4-sprints-por-el-runtime)
- [5. Documentos propios de cada profesional](#5-documentos-propios-de-cada-profesional)
- [6. Aprender recetas de lo que sale bien](#6-aprender-recetas-de-lo-que-sale-bien)
- [7. Seguir un trabajo donde se quedó](#7-seguir-un-trabajo-donde-se-quedó)
- [8. El verificador](#8-el-verificador)

**La app**

- [9. Editar un trozo de una respuesta](#9-editar-un-trozo-de-una-respuesta)
- [10. Ronda con varios profesionales](#10-ronda-con-varios-profesionales)
- [11. Historia desde los documentos](#11-historia-desde-los-documentos)
- [12. Formación](#12-formación)

**Conexiones de fuera**

- [13. Google Business](#13-google-business)
- [14. Redes sociales](#14-redes-sociales)
- [15. Cobros con Stripe](#15-cobros-con-stripe)

**Orden del código**

- [16. Interruptores con su etiqueta](#16-interruptores-con-su-etiqueta)
- [17. Lo reservado: 34 espacios](#17-lo-reservado-34-espacios)
- [18. El libro de Agntia](#18-el-libro-de-agntia)

**Todo lo demás**

- [Inventario por zonas](#inventario-por-zonas)
- [Qué es cada palabra](#qué-es-cada-palabra)
- [Otros documentos](#otros-documentos)

## 1. Copias de seguridad que se puedan recuperar

**Qué quiero:** si el servidor se rompe, volver a tener todo: base de datos y archivos.

**Estado:** sin cerrar, y con un fallo comprobado. Si `DATABASE_URL` apunta a `localhost` o `127.0.0.1`, la copia no lleva la base de datos y su manifiesto dice que sí («Postgres embebido»). `backup:restore` solo devuelve la carpeta `.agente`. No se sabe desde el repo si el servidor hace otra copia por su cuenta.

**Dónde mirar:**

- [Cómo decide si la base va dentro](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/backup.ts#L33-L46) · `apps/server/src/backup.ts:33-46`: aquí está el fallo: trata un Postgres en la misma máquina como base embebida
- [Qué se copia](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/backup.ts#L96-L132) · `apps/server/src/backup.ts:96-132`: copia `postgres` solo si existe esa carpeta, y no avisa si falta
- [Cuándo corre sola](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/index.ts#L119-L156) · `apps/server/src/index.ts:119-156`: cada 24 horas si no se cambia `BACKUP_INTERVAL_HOURS`
- [Recuperar](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/restore.ts#L13-L38) · `scripts/restore.ts:13-38`: no toca un Postgres externo
- [Copia por empresa](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/backup-tenant.ts#L27) · `apps/server/src/backup-tenant.ts:27`: solo archivos y perfiles de navegador, nunca la base
- [Pruebas](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/tests/backup-restore.test.ts#L13-L43) · `tests/backup-restore.test.ts:13-43`: cubren carpetas, no una base real

**Hecho cuando:** una copia hecha en el servidor se recupera en una base aparte y aparecen los clientes, los chats y los archivos; y una copia sin base falla en vez de salir en verde.

## 2. Multitenant: que ninguna empresa vea a otra

**Qué quiero:** poder tener varios clientes sin que se mezclen sus datos.

**Estado:** construido y con pruebas. Dentro del programa separa por prefijo de empresa; en Postgres hay una segunda barrera (RLS) que solo actúa con `MULTI_TENANT_SHARED=true`, y sus pruebas se saltan si no hay un Postgres de usar y tirar. El fundador ha decidido tener las dos: instalaciones compartidas y autónomas con el mismo código. Los pasos están en [PLATAFORMA](../pendientes/PLATAFORMA.md).

**Dónde mirar:**

- [El almacén que pone la empresa delante](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/db-tenant.ts#L29-L48) · `apps/server/src/db-tenant.ts:29-48`: casi todo pasa por aquí; si la empresa no coincide, corta
- [La segunda barrera en Postgres](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/db-rls.ts#L103-L142) · `apps/server/src/db-rls.ts:103-142`: comprueba al arrancar que la protección está puesta
- [Pruebas de aislamiento](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/tests/tenant-isolation.test.ts#L8-L86) · `tests/tenant-isolation.test.ts:8-86`: casos ya cubiertos
- [Prueba de RLS](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/tests/cognition-v2-rls.test.ts#L8) · `tests/cognition-v2-rls.test.ts:8`: se salta si no se le da una base de usar y tirar
- [Auditoría y recomendación](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/docs/observabilidad/auditorias/2026-12-24-multitenant-por-instalacion.md?plain=1#L7-L15) · `docs/observabilidad/auditorias/2026-12-24-multitenant-por-instalacion.md:7-15`: coste y riesgos; su propuesta de quitar el prefijo de empresa ya no vale

**Hecho cuando:** con dos empresas creadas en la antesala, ninguna ve clientes, chats, archivos ni recuerdos de la otra.

## 3. Nada sale sin aprobación

**Qué quiero:** que ningún correo, cita o publicación salga sin el sí del fundador.

**Estado:** en marcha. Cada propuesta lleva una huella: si cambia el contenido después de enseñarla, la aprobación no vale. Si caduca, hay que prepararla otra vez.

**Dónde mirar:**

- [Proponer](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/actions.ts#L358-L374) · `apps/server/src/actions.ts:358-374`: toda acción empieza aquí
- [Decidir](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/actions.ts#L493-L549) · `apps/server/src/actions.ts:493-549`: comprueba huella, contenido, tarea viva y caducidad
- [Cuándo hace falta revisión](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/authority/gate.ts#L181-L209) · `apps/server/src/engine/authority/gate.ts:181-209`: lo que propone Slow va siempre a revisión
- [Ruta de la app](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1823) · `apps/server/src/app.ts:1823`: lo que se llama al pulsar aprobar

**Hecho cuando:** sigue así. Cualquier cambio aquí lleva una prueba de que un «no», una caducidad y un contenido cambiado no ejecutan nada.

## 4. Sprints por el runtime

> **Aparcado.** El plan de 15 días sale y se guarda; el mecanismo queda apuntado hasta que haya datos reales con los que trabajar: [plan de cierre](../pendientes/CIERRE.md#3-sprints-de-15-días).

**Qué quiero:** que los sprints se hagan a su hora por el servidor, empezando por Marcos.

**Estado:** construido y con pruebas. Solo corre quien esté en `SPRINTS_RUNTIME`; vacío, nadie. Los sprints son un borrador que el fundador revisa uno a uno. Desde el repo no se ve si está encendido.

**Dónde mirar:**

- [El interruptor](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/professional-sprints.ts#L13-L16) · `apps/server/src/engine/agents/personas/professional-sprints.ts:13-16`: vacío, `marcos` o `todos`
- [Qué toca ahora](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/sprint-schedule.ts#L21-L40) · `apps/server/src/engine/agents/personas/sprint-schedule.ts:21-40`: solo la jornada de hoy; lo atrasado no se recupera en bloque
- [De dónde saca el contexto](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/sprint-runtime.ts#L64-L70) · `apps/server/src/engine/agents/personas/sprint-runtime.ts:64-70`: plan, oficio, dependencias y empresa
- [Manual](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/docs/manual/08-RUNTIME.md?plain=1#L69-L77) · `docs/manual/08-RUNTIME.md:69-77`: cómo moverlos de fecha y lanzarlos a mano
- [Pruebas](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/tests/sprints-runtime.test.ts#L196-L223) · `tests/sprints-runtime.test.ts:196-223`: apagado por defecto y filtro por persona

**Hecho cuando:** Marcos lleva varios días dejando informes que el fundador ha leído y dado por buenos.

## 5. Documentos propios de cada profesional

> El [PR #259](https://github.com/uniscrolliabrain-cloud/agente/pull/259) reúne las conexiones de los apartados 5, 6, 8 y 9. Los estados de abajo describen el código previo a su integración. La disponibilidad sigue ligada a la instalación y a los interruptores del bloque 6.

**Qué quiero:** que cada uno sepa lo suyo, no solo lo de la empresa.

**Estado:** las piezas existen sin unir: las listas están vacías en los ocho y nadie conecta el lector al arrancar. Rellenar las listas sin conectarlo no cambia nada.

**Dónde mirar:**

- [Lista vacía de Marcos](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/clientes/agntia/personas/marcos/actor/cognition.json#L29) · `clientes/agntia/personas/marcos/actor/cognition.json:29`: igual en los otros siete
- [Donde se corta](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/runtime.ts#L467-L469) · `apps/server/src/engine/cognition/v2/runtime.ts:467-469`: sin lista o sin lector, devuelve nada
- [El lector](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/professional-rag-bindings.ts#L51-L68) · `apps/server/src/engine/cognition/v2/professional-rag-bindings.ts:51-68`: hecho, pero nadie lo crea en `app.ts`
- [Dar de alta un documento](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/professional-rag-bindings.ts#L73-L105) · `apps/server/src/engine/cognition/v2/professional-rag-bindings.ts:73-105`: pide aprobación; nadie lo llama
- [Meter documentos](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/lib/professional-corpus.ts#L50) · `scripts/lib/professional-corpus.ts:50`: no tiene orden de consola

**Hecho cuando:** un profesional contesta con un dato que solo está en su documento, cita cuál, y otro profesional no lo ve.

## 6. Aprender recetas de lo que sale bien

**Qué quiero:** que algo que ha salido bien varias veces se proponga como procedimiento.

**Estado:** medio camino. Con cinco éxitos confirmados se crea una propuesta de receta, pero nada la convierte en borrador ni la enseña. Además, Slow busca procedimientos en `procedures` y en este repo nadie los carga.

**Dónde mirar:**

- [Al quinto éxito propone](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/learning/observer.ts#L148-L170) · `apps/server/src/engine/learning/observer.ts:148-170`: crea `procedural-learning`
- [De propuesta a borrador](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/execution/pattern-drafts.ts#L13-L30) · `apps/server/src/engine/execution/pattern-drafts.ts:13-30`: solo lo llaman las pruebas
- [Donde Slow la busca](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/authority/adapters.ts#L66-L72) · `apps/server/src/engine/authority/adapters.ts:66-72`: no encuentra ninguna
- [Pruebas](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/tests/viva-pattern-integrity.test.ts#L41) · `tests/viva-pattern-integrity.test.ts:41`: la parte final sí está probada

**Hecho cuando:** el fundador ve en la app «esto ha salido bien 5 veces, ¿lo hago receta?», dice que sí y la receta se puede usar.

## 7. Seguir un trabajo donde se quedó

**Qué quiero:** no empezar de cero cuando algo se corta.

**Estado:** al cerrar un trabajo se guarda cómo acabó, pero nadie lo lee, y no se guarda nada a mitad.

**Dónde mirar:**

- [Lo que se guarda](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/runtime.ts#L120-L137) · `apps/server/src/engine/agents/runtime.ts:120-137`: si falla al guardar, no avisa
- [Cuándo se guarda](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/runtime.ts#L74-L110) · `apps/server/src/engine/agents/runtime.ts:74-110`: solo al terminar o fallar

**Hecho cuando:** un trabajo cortado a la mitad sigue desde el último paso sin repetir lo hecho; o se decide que no hace falta y se retira.

## 8. El verificador

**Qué quiero:** saber si lo que dice un agente está comprobado.

**Estado:** funciona la comprobación por reglas, y un modelo puede dar su opinión, que nunca la convierte en verificada. Los avisos `verification.executed` y `verification.disagreement` no los manda nadie, así que la estadística del administrador sale vacía y con acuerdo del 100 %. `rememberFewShot` no lo llama nadie: no se guarda ningún ejemplo.

**Dónde mirar:**

- [La comprobación](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/verification/llm-verifier.ts#L26-L37) · `apps/server/src/engine/verification/llm-verifier.ts:26-37`: aquí habría que mandar los avisos
- [La estadística](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L232-L251) · `apps/server/src/admin-routes.ts:232-251`: sin datos, da un 1 de acuerdo
- [Quien espera el aviso](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/events/consumers/verification-disagreement.ts#L6-L30) · `apps/server/src/engine/events/consumers/verification-disagreement.ts:6-30`: preparado para pedir revisión
- [Ejemplos sin usar](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/verification/llm-verifier.ts#L130-L140) · `apps/server/src/engine/verification/llm-verifier.ts:130-140`: conectar o retirar

**Hecho cuando:** cada verificación deja su aviso, la estadística coincide con lo ocurrido y, sin datos, dice «sin datos».

## 9. Editar un trozo de una respuesta

**Qué quiero:** señalar una parte de lo que dice un agente y pedir que la cambie.

**Estado:** hoy se puede corregir a mano una respuesta entera desde el chat. La parte que cambia solo el trozo señalado está escrita y no está unida al chat.

**Dónde mirar:**

- [Lo que ya funciona](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/threads-routes.ts#L185-L192) · `apps/server/src/threads-routes.ts:185-192`: recibe la respuesta entera corregida
- [Cambiar solo el trozo](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/execution/response-edit.ts#L25-L33) · `apps/server/src/engine/execution/response-edit.ts:25-33`: nadie lo monta
- [Proteger el resto](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/response-edit-patch.ts) · `apps/server/src/engine/response-edit-patch.ts`: calcula el cambio y comprueba que lo demás queda igual
- [Pruebas](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/tests/response-edit-patch.test.ts) · `tests/response-edit-patch.test.ts`: del cálculo, no del chat

**Hecho cuando:** desde el móvil se señala una frase, se pide el cambio, cambia solo esa frase y se puede volver atrás.

## 10. Ronda con varios profesionales

**Qué quiero:** que varios contesten en un mismo turno, cada uno lo suyo.

**Estado:** solo existe el orden de la ronda, con un máximo de siete. Nadie lo usa.

**Dónde mirar:**

- [El orden de la ronda](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/transversal/briefing/round-plan.ts#L11-L33) · `apps/server/src/engine/transversal/briefing/round-plan.ts:11-33`: no llama a ningún modelo ni guarda nada
- [Prueba](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/tests/transversal/briefing/round-plan.test.ts) · `tests/transversal/briefing/round-plan.test.ts`: del orden y del máximo

**Hecho cuando:** el fundador pregunta a tres profesionales a la vez y cada uno contesta una sola vez, con su voz.

## 11. Historia desde los documentos

**Qué quiero:** sacar la historia de una persona o de la empresa de sus papeles.

**Estado:** la comprobación está escrita (cada frase tiene que salir del texto original) y nadie la usa.

**Dónde mirar:**

- [La comprobación](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/longitudinal/narrative-extraction.ts#L15-L30) · `apps/server/src/engine/cognition/v2/longitudinal/narrative-extraction.ts:15-30`: qué se exige a cada dato
- [Prueba](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/tests/trans05-narrative-extraction.test.ts) · `tests/trans05-narrative-extraction.test.ts`: casos ya cubiertos

**Hecho cuando:** de un documento real sale una historia corta, y cada frase enseña de qué párrafo viene.

## 12. Formación

**Qué quiero:** que los cursos tengan contenido, o que no parezca que lo tienen.

**Estado:** la pantalla avisa: lecciones previstas y sin vídeos publicados.

**Dónde mirar:**

- [El catálogo](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/web/src/workspaces/formation/catalog.ts) · `apps/web/src/workspaces/formation/catalog.ts`: todas las lecciones
- [El aviso en pantalla](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/web/src/workspaces/formation-v4/FormationV4Workspace.tsx#L59) · `apps/web/src/workspaces/formation-v4/FormationV4Workspace.tsx:59`: quitarlo cuando deje de ser verdad

**Hecho cuando:** hay un curso corto entero que se puede ver, o la sección se guarda hasta tenerlo.

## 13. Google Business

**Qué quiero:** publicar en la ficha de Google desde la app.

**Estado:** es una maqueta. Da el enlace de permiso, pero la vuelta (`/api/gmb/callback`) no existe, así que nunca queda conectado; y publicar contesta siempre que no está disponible.

**Dónde mirar:**

- [Todo el recorrido](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gmb-routes.ts#L7-L36) · `apps/server/src/gmb-routes.ts:7-36`: estado, conectar y publicar

**Hecho cuando:** se conecta una cuenta real, se publica un texto aprobado y se ve en Google.

## 14. Redes sociales

**Qué quiero:** publicar en redes con aprobación.

**Estado:** es una maqueta: el enlace de conexión lleva a `example.com` y publicar contesta siempre que no está disponible. Aparte, la pieza que prepara publicaciones aprobadas no la llama nadie.

**Dónde mirar:**

- [Conectar y publicar](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/social-routes.ts#L9-L41) · `apps/server/src/social-routes.ts:9-41`: aquí está la dirección de ejemplo
- [Preparar lo aprobado](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/redes-package.ts#L119-L132) · `apps/server/src/engine/capabilities/redes-package.ts:119-132`: busca `redes-approved-projections` y nadie lo guarda

**Hecho cuando:** una red real queda conectada y una publicación aprobada sale una sola vez.

## 15. Cobros con Stripe

**Qué quiero:** ver las facturas cobradas de cada cliente.

**Estado:** los avisos de Stripe se reciben y se guardan sin duplicar. Consultar facturas falla siempre: nadie apunta qué cliente de Stripe es cada uno.

**Dónde mirar:**

- [La comprobación que falla](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/billing-routes.ts#L14-L21) · `apps/server/src/billing-routes.ts:14-21`: pide `stripe-customer-bindings` y no hay quien lo guarde
- [La consulta](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/billing-routes.ts#L82-L94) · `apps/server/src/billing-routes.ts:82-94`: lo que vería la app

**Hecho cuando:** al dar de alta un cliente queda unido a su ficha de Stripe y solo su dueño ve sus facturas.

## 16. Interruptores con su etiqueta

**Qué quiero:** saber qué hace cada interruptor, qué cuesta y cómo se apaga.

**Estado:** de 297 variables, 84 no están explicadas en ningún manual. La mayoría son de Agntia Code, de pruebas o de informes.

**Dónde mirar:**

- [Manual de configuración](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/docs/manual/06-CONFIGURACION.md) · `docs/manual/06-CONFIGURACION.md`: aquí se explican
- [Lista de ejemplo](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/.env.example) · `.env.example`: aquí se declaran
- [Medidor](https://github.com/uniscrolliabrain-cloud/agente/blob/claude/guardar-sprints/scripts/mapa-capacidades.ts) · `scripts/mapa-capacidades.ts`: dice cuáles faltan; es nuevo y por eso su enlace no lleva commit

**Hecho cuando:** el medidor dice «0 sin documentar», sin contar las de pruebas.

## 17. Lo reservado: 34 espacios

**Qué quiero:** guardar el vocabulario de Holded, Trello, Notion y las demás para cuando se conecten.

**Estado:** no está roto ni en uso. No se toca ni cuenta como fallo. Falta decidir si se queda cuando las fichas propias cubran lo mismo.

**Dónde mirar:**

- [Carpeta de los espacios](https://github.com/uniscrolliabrain-cloud/agente/tree/a33b6f0e96af85fb079904fc21a17d84df312006/packages/workspaces) · `packages/workspaces`: una carpeta por aplicación
- [Lista](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/packages/workspaces/MANIFEST.yaml) · `packages/workspaces/MANIFEST.yaml`: todos los espacios
- [Las fichas propias](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/packages/domain/src/fichas.ts#L39-L42) · `packages/domain/src/fichas.ts:39-42`: lo que se usa hoy

**Hecho cuando:** se decide y queda escrito en este mapa.

## 18. El libro de Agntia

**Qué quiero:** un libro interactivo dentro de la app que explique todo el software, por módulos y a tres niveles, donde se navega como en una wiki y se le pregunta a LAIA cualquier duda.

**Estado:** sin construir. Está el índice completo, de 106 páginas, y el encargo escrito. Lo hará Freebuff.

**Dónde mirar:**

- [El mapa del libro](libro.md): cada página y de dónde sale
- [El encargo](../pendientes/LIBRO-PROMPT-FREEBUFF.md): cómo se construye, paso a paso
- [Catálogo de aplicaciones](../../apps/web/src/workspaces/escritorio-v1/catalogo.ts): cada una necesita su página
- [Hojas desde el chat](../../apps/server/src/hojas-tools.ts): el modelo de herramienta para que LAIA lea el libro

**Hecho cuando:** desde el móvil se abre el libro, se busca «factura», se lee la página a dos niveles, se pregunta a LAIA y contesta con lo que dice el libro y nombra la página. Y si aparece una aplicación sin página, falla una prueba.

## Inventario por zonas

Cada pieza del programa con su enlace: procedimientos, fichas, capacidades, tipos de dato, eventos, rutas y variables. Ábrelo solo si buscas algo concreto.

| Zona | Piezas |
|---|---:|
| [Trabajo y permisos](trabajo-y-permisos.md) | 240 |
| [Tu empresa](tu-empresa.md) | 146 |
| [Memoria y mente](memoria-y-mente.md) | 137 |
| [Agentes](agentes.md) | 78 |
| [Chat y llamadas](chat-y-llamadas.md) | 83 |
| [Correo y WhatsApp](correo-y-whatsapp.md) | 91 |
| [Documentos](documentos.md) | 67 |
| [Cuentas y empresas](cuentas-y-empresas.md) | 164 |
| [Agntia Code](agntia-code.md) | 87 |
| [Vigilancia](vigilancia.md) | 96 |
| [Conexiones de fuera](conexiones-de-fuera.md) | 40 |
| [Gaming](gaming.md) | 16 |

Aparte, 322 piezas de los 34 espacios reservados.

## Qué es cada palabra

| Palabra | Qué es |
|---|---|
| Cajón (`kind`) | Dónde se guarda cada tipo de cosa: un cliente, un recuerdo |
| Aviso (evento) | Un timbre que suena cuando pasa algo |
| Ruta | La ventanilla donde la app pide algo al servidor |
| Interruptor (variable) | Llaves y ajustes del servidor |
| Capacidad | Lo que un agente sabe hacer |
| Procedimiento (SOP) | La receta, paso a paso, de un trabajo |

## Otros documentos

- [Plan de cierre](../pendientes/CIERRE.md): qué se queda, qué sale y qué se guarda antes de congelar.
- [Ramas](../pendientes/RAMAS.md): qué guarda cada una.
- [Lista de lo pendiente](../pendientes/LISTA.md): ideas y tareas, por orden.
- [Mapa de capacidades sin conectar](../pendientes/MAPA-CAPACIDADES.md): lo construido que no se usa, los interruptores apagados y las normas para crear algo nuevo.
- [Piezas sueltas](../pendientes/PIEZAS-SUELTAS.md): archivos que nadie importa, uno a uno.
- [Manual](../manual/03-ARQUITECTURA.md): cómo funciona cada parte.
