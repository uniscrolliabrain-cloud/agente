# Pendientes de coherencia

29 de diciembre de 2026. Lo que falta para que el sistema haga lo que dice su diseño: **Slow propone, el kernel autoriza, el runtime ejecuta y Fast comunica.** Esta lista orienta; no autoriza a encender nada ni a tocar producción.

No es una revisión del repositorio entero ni de producción. **(D)** quiere decir que lo afirma otro documento y no se ha vuelto a comprobar.

## Lo primero

- [ ] **Ver producción.** El Observatorio diario no está conectado: bus, grafo y Slow salen sin datos. Sus informes van a una rama pública; antes hace falta un sitio privado.
- [ ] **Copia fuera del servidor.** Falta el permiso de Google (D).
- [ ] **Slow ya llega solo al kernel** en la rama `claude/nifty-mendel-5x2dyw`: sus propuestas esperan un «sí». Falta unirlo y decir en producción qué rol las ejecuta (`COGNITION_V2_SLOW_EXECUTORS`).
- [ ] **Procedimientos sin cargar** en producción el 26-12-2026: Slow no tenía qué proponer (D).
- [ ] **Dependencias.** El informe del 29-12-2026 cuenta 1 fallo crítico y 13 altos. Falta mirar cuáles afectan a la app.

## Después

- [ ] **Slow sin nadie delante.** Corregido en la rama `claude/nifty-mendel-5x2dyw`; falta la batería completa, unirlo y comprobar en producción que `COGNITION_V2_SLOW_ALONE_PER_DAY` no está a 0.
- [ ] **El grafo no elige el contexto de Fast.** Llegan recuerdos sueltos y puntuados; no se siguen sus relaciones.
- [ ] **Segunda revisión** independiente del circuito: [encargo](../pendientes/campana-integracion-circuito/HANDOFF-EJECUCION.md).
- [ ] **Faltan botones** para publicar procedimientos, ver el recibo entero y reintentar avisos. Con capturas y un «sí» (D).
- [ ] **Memorias en almacenes separados,** con unión parcial. La de Elia está aparte a propósito.
- [ ] **La sonda de chat se salta siempre.** Al encenderla escribe un turno y gasta modelo.
- [ ] **Los repositorios hijos no se vigilan:** a los 10 les falta la clave.
- [ ] **El rastreador del buscador** no tiene horario conocido.

## Orden

- [ ] El Observatorio sale siempre en rojo por el repaso de estilo y tapa los fallos nuevos.
- [ ] 13 capturas de error vacías nuevas y 9 ajustes sin documentar, según el informe del 29-12-2026.
- [ ] Funciones a medias: aprender de lo que se repite, corregir un trozo de una respuesta, ronda de varios profesionales e historia desde documentos. [Piezas sueltas](../pendientes/PIEZAS-SUELTAS.md) (D).
- [ ] Unas 13 piezas de los repositorios hijos que nada usa (D).
- [ ] Cinco piezas retiradas el 26-12-2026 sin equivalente completo encontrado: repetición de eventos, resumen del bus, procedencia, expresiones de normas y reconocer una ficha. La app no las usaba. Están en la etiqueta `antes-del-cierre`: no borrarla.
- [ ] [Guardado](../pendientes/GUARDADO.md) enlaza la rama `laboratorio`, que ya no está en GitHub. Sus archivos están en esa misma etiqueta.
- [ ] `fly.toml` nombra empresas retiradas.
- [ ] El aviso rojo de Vercel es de un proyecto antiguo (D).

## Por decidir

- [ ] ¿Una tarea normal despierta a su agente sin nadie delante, o solo las alarmas? Hoy, solo las alarmas.
- [ ] Borrar un chat sin elegir «olvidar» deja su resumen, y el agente puede recordarlo en un chat nuevo. ¿Es lo que se quiere? Se repite con `comprobaciones/borrado.mts`.

## Ya decidido

- Los agentes duermen hasta que alguien les habla o suena una alarma. Slow no es un agente y acaba lo pendiente, con sus topes.
- Los sprints los retiró el fundador. No se recuperan.
