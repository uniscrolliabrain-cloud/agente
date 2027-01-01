# Manual de entrada

Para quien entra a manejar AgntiaPro desde fuera con una clave: Claude, Codex, otro agente o un programa. Está escrito para que lo lea ese agente, no quien programa AgntiaPro.

**Estado: borrador del 1 de enero de 2027.** La entrada se está construyendo. Hoy la clave solo contesta quién entra (`GET /api/entrada/yo`), y aún no está publicada. Cada herramienta dice si ya existe dentro o si falta por hacer.

## Qué leer

| Orden | Página | Cuándo |
|---|---|---|
| 1 | [Instrucciones](INSTRUCCIONES.md) | Siempre. Es lo único que el MCP manda solo al conectar |
| 2 | [Herramientas](HERRAMIENTAS.md) | Para elegir con qué hacer algo |
| 3 | [La empresa por dentro](EMPRESA.md) | Si no entiendes una palabra o a quién pedir algo |
| 4 | [Trabajos paso a paso](TRABAJOS.md) | Antes de un trabajo de varios pasos |
| 5 | [Cuando algo falla](ERRORES.md) | Al recibir un error |
| 6 | [API y SDK](API-Y-SDK.md) | Solo para programar |

La [skill](skill/SKILL.md) es lo mismo en formato de Claude: se instala en Claude o Claude Code y se activa al hablar de AgntiaPro.

## Cómo llega a cada uno

| Quién entra | Cómo lo recibe |
|---|---|
| Claude o Codex por MCP | Las instrucciones y las herramientas, solas al conectar. El resto, con `manual_abrir` |
| Claude con la skill | La skill, y de ahí a las mismas páginas |
| Un programa por API o SDK | Nada llega solo: quien programa lee API y SDK |

## Una sola verdad

- Este manual vive aquí y el servidor lo sirve desde aquí. No se copia en otro sitio.
- La descripción de cada herramienta está en su código. Aquí se dice cuándo usarla.
- Un manual no protege nada. Los permisos los pone el servidor y los efectos pasan por el [kernel](../07-KERNEL.md).

## Cómo se sabe si es bueno

Un agente nuevo, que no sabe nada de AgntiaPro, entra solo con esto y hace los [trabajos](TRABAJOS.md). Donde se pierda, se corrige el manual o la herramienta, no al agente. **Esta prueba está por hacer:** necesita el MCP.
