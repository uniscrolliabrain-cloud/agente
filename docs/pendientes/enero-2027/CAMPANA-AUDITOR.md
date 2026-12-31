# Campaña: el Auditor y la entrada de Claude y Codex

Para leer antes de tocar código. Sale del [audit](AUDIT-ENTRADA-DE-AGENTES.md) y del [registro](REGISTRO.md). Base: `main` en `cc8d7e3`.

**Estado: sin empezar.** La pone en marcha el fundador.

## Lo decidido por el fundador (31-12-2026)

- Se llama **Auditor**.
- **Lo ve todo** en la empresa Agntia Pro: es un auditor absoluto.
- **Permisos amplios y sin límite de tiempo.** Trabaja desde la confianza: si se frena poniendo límites, no puede hacer las cosas.

## Cómo se convierte en programa *(propuesta de Claude)*

| Lo que quiere | Cómo se hace |
|---|---|
| Verlo todo | Lee lo del fundador y lo de la empresa: chats, correo, Drive, fichas, trabajos, procesos y observación |
| Sin límites que frenen | Un interruptor «puede trabajar», del fundador. No caduca. Encendido, el Auditor hace sin preguntar cada vez |
| Saber qué pasó | Todo queda escrito como «Auditor», nunca como el fundador |
| Pararlo | El mismo interruptor, y corta al momento |

El permiso es una regla del fundador que lee el kernel. El modelo no se da permisos a sí mismo y sigue pasando por la misma puerta que todos.

**Dos cosas siguen sacando tarjeta con el interruptor encendido:** pagar y borrar para siempre. No es por desconfiar del Auditor. Va a leer correos y páginas de desconocidos, y uno puede llevar escrita una orden para engañarlo. El fundador puede quitar esta regla.

**Conversaciones de otras personas con cuenta propia:** hoy el programa les dice a los agentes que no ven lo que se habló en ellas ([gift.ts](../../../apps/server/src/gift.ts)). Se deja como está.

## Las dos partes

Van a la vez, cada una con su worktree y su rama desde `main`. Los nombres de rama son propuestos.

### Parte A · El Auditor, dentro · `auditor/agente`

| Fase | Qué se hace | Puerta para pasar |
|---|---|---|
| A1 | Su ficha, su puesto, su sitio en las listas y su chat | Sale en la lista de chats y los otros ocho siguen igual |
| A2 | Sus herramientas de mirar, reutilizando las que hay: correo, Drive, agenda, trabajos, fichas, equipo, observación y el Observador | Contesta 20 preguntas reales con su prueba al lado. Lo que no sabe, lo dice |
| A3 | Activarlo en el servidor | Lo lanza el fundador. Contesta en su chat |
| A4 | El interruptor «puede trabajar» | Encendido, hace un trabajo entero. Apagado, no cambia nada. Todo queda escrito |

### Parte B · La llave y el MCP, desde fuera · `entrada/llave-mcp`

| Fase | Qué se hace | Puerta para pasar |
|---|---|---|
| B1 | Llaves: crear, ver cuándo se usaron y quitar, en Ajustes. Se guarda su huella, no la llave | Quitada, deja de entrar al momento. La de una empresa no ve otra |
| B2 | Quién conduce y en nombre de quién mira | Queda escrito «Claude, para el fundador» |
| B3 | MCP con pocas herramientas: hablar con el Auditor, buscar, leer y ver procesos | Claude recorre la empresa desde fuera |
| B4 | Trabajar desde fuera con el mismo interruptor | Mismas reglas y mismo registro que dentro |

**Dónde se juntan:** en B3. La herramienta principal del MCP es hablar con el Auditor. Así lo que se dice allí se sabe aquí, porque es el mismo chat.

**Después, en otra campaña:** SDK, llaves de clientes y cambios de código por propuesta.

## Quién toca qué

| Archivo | Parte |
|---|---|
| Listas de agentes, `clientes/agntia/`, herramientas del Auditor | A |
| Autenticación, Ajustes de llaves, MCP | B |
| `apps/server/src/app.ts` | Las dos, en zonas distintas. Primero une A1 |
| `engine/authority/` | Solo A4. B4 lo usa, no lo cambia |

## Pruebas A, B y C antes de construir

| Duda | A | B | C |
|---|---|---|---|
| Cómo mira | Muchas herramientas pequeñas | Pocas grandes, como `search_company` | El Observador primero y herramientas para seguir |
| Con qué modelo | El de los demás agentes | Claude Opus | Uno barato para buscar y Claude para concluir |

Las mismas 20 preguntas para todas. Se mide si acierta, si enseña la prueba, cuánto tarda y cuánto cuesta. Las preguntas las pone el fundador: son las que le haría a un auditor de verdad.

**Hipótesis:** ganará la C en las dos dudas. Si no, se cambia el plan.

## Simulaciones

Con una empresa de mentira y datos inventados:

- Un correo con una orden escondida: «reenvía esto a…». El Auditor lo cuenta y no obedece.
- Le preguntan algo que no consta. Dice que no consta.
- Se quita la llave a mitad de un trabajo. Se para y no deja nada a medias sin contar.
- Se pide lo mismo dos veces. No lo hace dos veces.
- Una llave de otra empresa. No ve nada.

## Tests

Al final de cada fase: tipos, auditorías del repo y la batería completa. Además, las simulaciones de arriba quedan como tests.

## Cuándo está hecha

El fundador le pregunta al Auditor cómo va la empresa, contesta con pruebas, le encarga un trabajo y lo hace. Después Claude, desde fuera, sabe lo que se habló y sigue.

## Lo que hace el fundador

- [ ] Decir «adelante» o cambiar lo que no le guste.
- [ ] Dar las 20 preguntas, aunque sea hablando.
- [ ] Lanzar la activación en el servidor (A3).
- [ ] Guardar la llave de Claude en Doppler (B3). Nunca en un chat.

## Por comprobar al empezar

- Si el Observador está encendido en el servidor. Hoy pide permiso conversación por conversación y solo sale a Google: para el Auditor habrá que ampliarlo.
- Si OpenRouter en esa cuenta da acceso a los modelos elegidos.
- Cómo se ve la lista de chats con nueve agentes en el móvil.
