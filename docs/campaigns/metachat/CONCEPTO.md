# Metachat: dirigir equipos de agentes como una gran cocina

Borrador de concepto, abierto a cambios. **No es un encargo de programación** ni autoriza a tocar código. Va después de la [hoja inteligente](../hoja-inteligente/CAMPANA-FREEBUFF.md).
Lo marcado como *(propuesta)* no lo ha pedido el fundador: está pendiente de que lo decida.

## La idea

Un gran servicio de cocina da de comer a muchísima gente, al máximo nivel, con equipos pequeños. Quien dirige no cocina cada plato: mantiene el ritmo, ve todo lo que sale y habla con quien hace falta. Trabaja **en flow**.

Dirigir empresas y muchos grupos de agentes debe sentirse igual. El **metachat** es un chat hecho de otros chats: se dirige a todos los equipos desde una sola pantalla de móvil.

## La cocina, traducida *(propuesta)*

| En la cocina | En la app |
|---|---|
| El pase, por donde sale todo | El metachat |
| Chef | La persona |
| Segundo de cocina | LAIA, o el agente que dirige un equipo |
| Partidas | Equipos de agentes, cada uno con su chat y su rama |
| Comanda | El encargo: qué, para cuándo y cómo se sabe que está bien |
| «¡Oído!» | El agente confirma qué ha entendido antes de empezar |
| *Mise en place* | Contexto, permisos y archivos listos antes de arrancar |
| Marchar los platos a la vez | Coordinar trabajos que dependen unos de otros |
| Probar antes de que salga | Comprobar el trabajo: pruebas y antesala |
| Plato devuelto | Se corrige en su partida, sin parar el servicio |
| Lo que se ha acabado | Avisar pronto de lo que falta: acceso, dato o presupuesto |
| Repaso al cerrar | Qué ha ido bien, qué no y qué se aprende |

De aquí salen las reglas: cada partida sabe lo suyo; al pase llega solo lo que necesita al chef; nada sale sin probarse; se habla corto y claro.

## Qué ha pedido el fundador

- Decirle a un agente «conviértete en metachat»: abre varios chats, escribe el encargo de cada uno, trabajan en paralelo en sus ramas y él los coordina. Un proyecto puede tener su propia jerarquía de chats.
- Ver una sola línea compuesta por trozos de los chats activos, y poder intervenir en cada uno.
- Mitad superior: interfaces que aparecen según lo que pasa, como la hoja, el vídeo o un terminal. Mitad inferior: los trozos de chat.
- Deslizar para cambiar de chat, sea LAIA, un profesional o un agente de código. También puede dirigirlo un profesional.
- Dar órdenes por voz llamando a cada uno por su nombre, a 10 o 20 agentes a la vez, y oír la respuesta.
- Avisos en el móvil cuando un trabajo termina o trae una solución. Poder usar más de un móvil.
- Moverse como en un videojuego, hasta en ocho direcciones con el pulgar.
- Que la app aprenda cómo trabaja la persona y le ponga delante lo siguiente.

## Reglas *(propuesta)*

1. **Los trozos son ventanas, no copias.** Contestar en uno es contestar en el chat original.
2. **Primero lo que te necesita**, no lo último escrito.
3. **La pantalla no salta sola** mientras se lee o se escribe: ofrece y la persona decide.
4. **Siempre se ve a quién se le habla.**
5. **Un solo director por equipo.** La persona puede quitarle el mando cuando quiera.
6. **El director no tiene más permisos que la persona**, y no da por bueno lo que le dicen sin comprobarlo.
7. **Los gestos no cambian de significado.** La app aprende qué enseña, no qué hace cada gesto.
8. **Lo delicado se confirma con el dedo:** enviar, borrar, pagar, publicar.
9. **Los avisos son pocos:** «te necesito» suena; «terminado» llega agrupado; los pasos intermedios no avisan.
10. **Un «para todo»** siempre a mano y un límite de gasto y de agentes a la vez.
11. Cada agente que programa usa su propia carpeta y rama, y entrega en la antesala.

## Gestos *(propuesta)*

- **Lados:** otro chat del mismo equipo.
- **Arriba:** lo siguiente que te necesita.
- **Abajo:** volver al pase, con todo el equipo a la vista.
- **Diagonales:** acciones que se pueden deshacer, como dividir la pantalla.

Cambia lo que hoy hace el joystick, así que lo decide el fundador.

## Qué existe ya

Leído en `antesala` (`8236811ab`), sin probarlo en un móvil:

- Joystick de cuatro direcciones en el botón de LAIA: `apps/web/src/components/MobileNav.tsx` y `apps/web/src/App.tsx`. El orden de pantallas es fijo.
- Pantalla dividida al sacar algo del menú: `apps/web/src/ux/SplitPane.tsx` y `App.tsx`.
- Reordenar menús y chats: `apps/web/src/ux/useOrderedList.ts`.
- Gestos de tocar, mantener y deslizar en Gaming: `apps/web/src/workspaces/world-studio-v1/gestures.ts`.
- Asistente de voz por nombre: `apps/web/src/asistente/`.
- `apps/web/src/workspaces/smart-ux/MetaChats.tsx` es una lista de chats ordenable. **No es el metachat** de este documento, aunque se llame parecido.

Falta: la conversación compuesta, el agente que dirige a otros, el orden por lo que te necesita, las ocho direcciones y que la app aprenda cómo te mueves.

## Primera versión *(propuesta)*

Un metachat con **tres chats** y un solo nivel: línea de trozos activos, contestar desde ahí, deslizar entre ellos, «te necesito» arriba y «para todo». Los directores que dirigen a otros directores vienen después.

## Por decidir

- ¿Se cambian los gestos actuales del joystick?
- ¿Cuántos agentes a la vez y qué gasto máximo al día?
- ¿Qué puede decidir un director sin preguntar?
- ¿Qué profesionales pueden dirigir?
- ¿Qué se ve arriba cuando pasan varias cosas a la vez?
