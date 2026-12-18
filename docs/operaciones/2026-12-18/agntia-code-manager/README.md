# Agntia Code: manager de campaña y de 1 a 12 agentes

Fecha: 2026-12-18. Base: `main` en `aa1e398e`. **Es un plan: no hay código implementado en esta rama.**

## Objetivo

1. Hablas con un **manager** en el chat lateral.
2. El manager escribe la campaña en un **doc** y la divide en fichas pequeñas.
3. Apruebas, y cada ficha llega sola como prompt al chat de su **agente**.
4. De 1 a 12 agentes trabajan **a través de GitHub**, cada uno en su rama.
5. Los resultados vuelven al manager, que prepara el turno siguiente.
6. Las ramas se unen en una y tú das el sí final.

## Orden

| Fase | Qué consigues | Fichas |
|---|---|---|
| [0. Servidor](10-FASE-0-SERVIDOR.md) | LAIA responde | 6 |
| [1. GitHub](11-FASE-1-GITHUB.md) | Un agente trabaja sin clonar en tu servidor | 12 |
| [2. Terminal](12-FASE-2-TERMINAL.md) | **El terminal funciona de verdad** | 12 |
| [3. Manager](13-FASE-3-MANAGER.md) | Diseñas campañas hablando | 10 |
| [4. Agentes](14-FASE-4-AGENTES.md) | De 1 a 12 a la vez | 12 |
| [5. Unión](15-FASE-5-UNION.md) | Un solo PR, sin caos | 5 |
| [6. Resto](16-FASE-6-RESTO.md) | Todo lo aparcado, hecho desde Code | 7 |

El estado vive solo en el [tablero](01-TABLERO.md). Las decisiones técnicas están en [arquitectura](02-ARQUITECTURA.md). Cada agente empieza con el [prompt común](03-PROMPT-AGENTE.md).

**El momento clave es F2-12.** Desde ahí ya se puede trabajar con Agntia Code, y lo demás se construye con él.

## Por qué el terminal no funciona hoy

Comprobado en el código de `main` y en la web el 18 de diciembre:

1. **La API de producción responde 503.** Visto en `/api/health` a las 13:39, hora de Canarias. Causa sin confirmar.
2. **Ninguna empresa del repo tiene un procedimiento que use `code_run`.** La pantalla exige exactamente uno. En la base de datos de producción podría haber otro; no se ha podido mirar.
3. **`code_run` se rechaza si la empresa está en modo antiguo** (`CODE_RUN_GOVERNED_ONLY`, en `sop-executor.ts`). El 8 de diciembre se documentó que producción estaba así.
4. **Está apagado salvo que exista `CODE_RUN_ENABLED=1`.** No se sabe si está puesto.
5. **Computer solo admite un encargo a la vez.**
6. **Cancelar no para al agente:** cambia la tarea, pero la ejecución sigue hasta su plazo.

## Reglas de la campaña

- Una ficha, una rama, un objetivo.
- Dos agentes del mismo turno nunca tocan el mismo archivo.
- No se pasa de fase sin cumplir su puerta de salida.
- «Hecha» exige una prueba real anotada. Una prueba simulada se anota como simulada.
- No se borra ni se sobrescribe trabajo anterior.
- Fusionar, desplegar y cambiar claves requiere el sí del founder.

## Lo que haces tú

F0-01 (dar permiso para reiniciar), F0-05, F0-06, F1-11, F2-11, F2-12, F4-11 y F4-12.

## Decisiones propuestas

Si no dices otra cosa, se sigue la columna «Propuesta».

| Tema | Propuesta | Alternativa |
|---|---|---|
| Dónde ejecutan los agentes | Máquinas temporales de GitHub Actions | Computer, que hoy solo admite uno |
| Primer motor | OpenCode | OpenHands o Pi, más adelante |
| Terminal | Comandos en máquina temporal (F2-10) | Consola instantánea en Computer (F6-03) |
| Turnos | Apruebas cada turno | Automáticos, opcionales (F4-07) |
| Repo público | Prompts y registros de los agentes serán visibles | Hacerlo privado; los minutos de Actions pasan a tener límite |
