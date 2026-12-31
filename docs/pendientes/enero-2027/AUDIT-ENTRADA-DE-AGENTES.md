# Audit: el auditor y la entrada de agentes de fuera

31 de diciembre de 2026, sobre `main` en `cc8d7e3`. Solo lectura del código: no se ha ejecutado nada ni se ha entrado en el servidor. Responde a dos cosas del [registro](REGISTRO.md): qué hace falta para crear el agente auditor, y qué hace falta para que Claude o Codex entren con una llave.

**No es un encargo.** De aquí sale la campaña, cuando el fundador lo diga.

## En corto

1. **El auditor se puede hacer ya sin MCP.** Es un agente más. Gonzo es el modelo a seguir.
2. **Darle un usuario propio no sirve para verlo todo.** Los chats y los trabajos se guardan a nombre de cada persona: un usuario nuevo no vería los del fundador.
3. **Si se copia a Gonzo sin más, el auditor no sería de solo lectura.** De fábrica, un agente puede crear, cambiar y tirar archivos.
4. **No hay llaves para agentes de fuera.** Hoy solo se entra con sesión de persona, que caduca a los siete días si no se cambia.
5. **Hay que reutilizar el Observador**, que ya contesta preguntas con pruebas, y no hacer otro.

## 1. Crear el auditor

### Qué se toca

Un agente vive en dos sitios: el código y la base de datos. Faltando uno, no conversa.

**En el código:**

| Qué | Dónde |
|---|---|
| Su ficha | `clientes/agntia/personas/<nombre>/persona.json` y `actor/` (identidad, cognición, oficio) |
| Sus recetas | [team.json](../../../clientes/agntia/team.json) |
| Su puesto | `founderDigitalPositions` en [founder-organization.ts](../../../packages/domain/src/actors/founder-organization.ts) |
| Lista del servidor | `PROFESSIONALS` y `NAMES` en [professional-brief.ts](../../../apps/server/src/engine/agents/personas/professional-brief.ts) |
| Lista de los chats | `CHAT_AGENTS` y `AGENT_NAMES` en [agent-timeline.ts](../../../packages/domain/src/agent-timeline.ts) |
| Correo, agenda y voz | [mail/types.ts](../../../apps/server/src/mail/types.ts), [agenda-v1/model.ts](../../../apps/web/src/workspaces/agenda-v1/model.ts), [call-voices.ts](../../../apps/server/src/call-voices.ts) |

La misma lista de ocho está escrita a mano en varios sitios. Al añadir uno hay que completar todos y las pruebas que cuentan ocho.

**En la base de datos:** se publica y se activa con `pnpm pmv:agentes publicar --email <dueño> --solo <nombre> --confirmo` ([pmv-agentes.ts](../../../scripts/pmv-agentes.ts)). Escribe en la base de producción: lo decide y lo lanza el fundador en el servidor.

### Si falta en Postgres, ¿arranca?

**Por lo leído, sí arranca, pero el auditor no contesta.** Al arrancar se cargan los agentes instalados y, si algo falla, se apunta y se sigue ([app.ts](../../../apps/server/src/app.ts), `loadInstalledPersonas`). Al hablarle sin estar activado, la conversación se deniega con `PERSONA_CONVERSATION_DENIED` ([runtime.ts](../../../apps/server/src/engine/cognition/v2/runtime.ts)). No se ha probado en marcha.

**Orden:** primero el código publicado; después, publicar y activar al agente.

### Su chat

Sale de la lista de chats: `GET /api/threads/agentes` y `POST /api/threads/agentes/:agente/abrir` ([agent-chats.ts](../../../apps/server/src/agent-chats.ts)). Al entrar en la lista tiene su sitio junto a los demás, sin pantalla nueva.

### Que de verdad solo lea

- Las herramientas comunes incluyen preparar citas y mensajes ([work-tools.ts](../../../apps/server/src/engine/work-tools.ts)), escribir fichas y trabajar en Drive.
- En archivos, lo que vale de fábrica es «sí» a crear, editar, organizar y tirar a la papelera ([permisos-agentes.ts](../../../packages/domain/src/permisos-agentes.ts), `DE_FABRICA`).
- Por eso necesita **su propia lista de herramientas, solo de mirar**, decidida en el servidor.

### Lo que ya puede usar

- **Observación:** resumen, censo, bus, cadena de un evento, Slow, JEV, grafo y traza de un turno ([observation/routes.ts](../../../apps/server/src/engine/observation/routes.ts)).
- **Observador:** pregunta en lenguaje natural sobre esas pruebas, con permiso previo de quien administra ([observer.ts](../../../apps/server/src/routes/observer.ts)). Pide `OBSERVER_LLM_ENABLED` y Cognition V2 completa. No se ha visto si está encendido.
- **Permiso por un rato:** en archivos ya existe una regla con fecha de fin (`hasta`). Para lo demás no se ha encontrado.

## 2. Que entren Claude, Codex y los de un cliente

### Cómo se entra hoy

Toda ruta `/api/*` pasa por un único sitio que decide persona y empresa ([app.ts](../../../apps/server/src/app.ts)). Es bueno: **la llave se añadiría ahí una vez**, no ruta por ruta.

Lo que falta:

- La sesión es de una persona y dura siete días ([auth.ts](../../../apps/server/src/auth.ts)).
- Si nadie dice otra cosa, quien entra figura **como persona** (`kind: "human"`). Una IA con esa sesión podría aprobar como si fuera el fundador.
- Varias rutas exigen persona, también las de observación. Con un actor «agente» hoy responderían que no.

### Verlo todo sin suplantar

La llave tiene que decir dos cosas a la vez: **quién conduce** (Claude) y **en nombre de quién mira** (el fundador). Con solo lo primero no ve los chats; con solo lo segundo, nadie sabe quién fue.

### Tamaño de la puerta

Recuento automático y aproximado, sin Agntia Code: **665 rutas en 77 archivos**. 309 leen y 356 cambian algo.

- No conviene abrirlas todas. El MCP necesita **unas pocas herramientas con sentido de empresa**, no 665.
- Bloquear todo lo que no sea lectura es buena primera barrera, pero no la única: al menos 6 rutas de lectura también escriben (por ejemplo `/api/main-thread`). Hace falta lista de permitidas.

### Las dos puertas ya se intuyen

| Plataforma, solo el fundador | Empresa, cada cliente |
|---|---|
| `/api/admin`, `/api/admin/tenants`, `/api/admin/clients`, `/api/antesala`, `/metrics` | Fichas, agenda, chats, Drive, Patrimonio, operaciones, procedimientos, observación |

En una instalación autónoma, `/api/admin` ya está cerrado.

### Piezas que ayudan

- Las herramientas de los agentes ya tienen nombre, descripción, forma de los datos y ejecución ([chat-tool.ts](../../../apps/server/src/engine/chat-tool.ts)): lo mismo que pide una herramienta MCP.
- La librería oficial de MCP ya está en el archivo de dependencias, traída por otros paquetes. Habría que declararla.
- Agntia Code ya sirve MCP hacia dentro. Se puede copiar la forma, no la puerta.

## 3. Orden propuesto *(propuesta de Claude)*

| Fase | Qué | Se pasa cuando |
|---|---|---|
| 0 | Decidir lo de abajo | El fundador ha contestado |
| 1 | El auditor dentro, con su chat y solo lectura | Contesta con pruebas y ningún intento de cambiar algo funciona |
| 2 | Llave de empresa, solo lectura, que se crea y se quita en Ajustes | Una llave de una empresa no ve nada de otra; al quitarla deja de entrar al momento |
| 3 | MCP con pocas herramientas sobre esa llave | Claude recorre una empresa propia desde fuera y queda escrito que fue Claude |
| 4 | Preparar: deja propuestas, aprueba una persona | Una IA no puede aprobar de ninguna manera |
| 5 | Permiso por un rato | Caduca solo y queda escrito lo que hizo |
| 6 | SDK y clientes | El primer cliente crea su llave sin ayuda |

La fase 1 y la 2 se pueden hacer a la vez en ramas separadas: una toca agentes y la otra, la entrada.

## 4. Lo que decide el fundador

- [ ] Nombre y carácter del auditor.
- [ ] ¿Ve también sus chats, correo y Drive personales, o solo lo de la empresa?
- [ ] ¿Qué empresa propia va primero?
- [ ] Al dar permiso un rato, ¿cuánto como máximo?

## 5. Lo que no se ha mirado

- El servidor: interruptores encendidos, qué agentes están activos y en qué empresas.
- Las 665 rutas una a una. Los recuentos salen de un programa que busca patrones y pueden fallar por unas pocas.
- La pantalla con un agente número nueve: si cabe bien en la lista y qué se ve si está en el código pero sin activar.
- El coste de un auditor que lea mucho. Las llamadas de Fast tienen tope diario por empresa y las compartiría con los demás.
