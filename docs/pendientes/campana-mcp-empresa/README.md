# Campaña MCP de la empresa

30 de diciembre de 2026. Diagnóstico, ensayo y plan. **Todavía no se ha construido nada en el repositorio.** Base: `main` en `3385e6ab`.

## Qué se quiere

Que un Claude de fuera (un chat, Claude Code en una terminal, y después ChatGPT o Codex) entre en Agntia y trabaje en la empresa junto al fundador: ver, ponerse al día, hacer, encargar y dejar el relevo.

**No es Agntia Code.** Allí Agntia lanza a Codex para programar. Aquí es al revés: el trabajador llega desde fuera. No se toca `apps/server/src/code`.

## En un minuto

- **Se puede hacer con poco código nuevo.** Las herramientas de los agentes ya sirven. En el ensayo, una puerta de prueba dio 15 herramientas de mirar y 26 en total.
- **Este chat no necesita OAuth.** Claude ya admite conectores con clave fija, según su documentación. OAuth queda para ChatGPT, al final y aparte.
- **No basta con conectar.** Hay ocho fallos que corregir. Los dos peores salieron en el ensayo: lo que hacía Claude quedaba firmado por LAIA, y repetir una orden creaba la ficha dos veces.
- **Nace apagado,** con su interruptor. Apagarlo lo deja todo como estaba.

## Documentos

| Archivo | Para qué |
|---|---|
| [DIAGNOSTICO](DIAGNOSTICO.md) | Qué hay, qué falta y los fallos, con archivo y línea |
| [ENSAYO](ENSAYO.md) | La campaña simulada turno a turno: qué se ejecutó de verdad y qué salió |
| [CAMPANA](CAMPANA.md) | Las puertas, sus parches, los archivos que se tocan y cuándo está hecha cada una |
| [PRUEBAS-Y-RIESGOS](PRUEBAS-Y-RIESGOS.md) | Las pruebas, los riesgos y cómo volver atrás |
| [HANDOFF](HANDOFF.md) | Por dónde va y cómo seguir |

## Las puertas

| Puerta | Qué se consigue | Estado |
|---|---|---|
| G0 | Decisiones y base | Falta el sí |
| G1 | Llaves que se crean, caducan y se quitan | Sin empezar |
| G2 | Claude entra y mira | Sin empezar |
| G3 | Pantalla para crear y quitar llaves | Sin empezar; pide capturas |
| G4 | Se pone al día de una vez y ve todo el correo | Sin empezar |
| **Primera entrega** | **Un Claude real mira la empresa contigo** | |
| G5 | Lo que hace lleva su nombre | Sin empezar |
| G6 | Trabaja sin hacer nada dos veces | Sin empezar |
| G7 | Encarga trabajo a los profesionales | Sin empezar |
| G8 | Lleva un puesto y deja el relevo | Sin empezar |
| **Segunda entrega** | **Trabaja contigo** | |
| G9 | Revisión y publicación | Sin empezar |
| G10 | ChatGPT, con OAuth | Aparte; no bloquea |

## Lo que tiene que decidir el fundador

| | Pregunta | Propuesta |
|---|---|---|
| D1 | ¿Puede un modelo de fuera usar herramientas de la empresa? La regla 1 de `tests/arquitectura/reglas.test.ts` dice que un modelo propone y no ejecuta | Sí, solo las que ya usan los agentes en el chat. Se deja escrito en la regla |
| D2 | ¿Qué hace sin preguntar? | Lo mismo que hoy un agente: agenda, fichas, hojas y documentos. Correos, WhatsApp y citas esperan tu sí. No aprueba, no paga, no firma y no borra para siempre |
| D3 | ¿Ve todo tu correo? | Sí: todos los buzones a los que tú llegas |
| D4 | ¿Sus encargos ponen a trabajar a los profesionales? | Sí, como si lo pidieras tú, con el tope diario de siempre |
| D5 | ¿Dónde se crean las llaves? | En Ajustes, una fila nueva. Antes, capturas y tu sí |

Un «sí» a las propuestas abre G1 y G2. Publicar en producción y encenderlo piden otro, en G9.
