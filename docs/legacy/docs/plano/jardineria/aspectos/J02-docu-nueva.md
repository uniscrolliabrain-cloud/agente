# J02 · Documentación nueva, actual y mínima

> Campaña de jardinería · Depende de: J01 (y conviene tras J03–J10) · Rama: `jardineria/j02-docu-nueva` · Informe: `docs/plano/jardineria/informes/J02.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

Escribir la documentación nueva: pocos ficheros, verdaderos y útiles, con tablas generadas del código.

## Qué revisar

- docs/plano/00-PLANO-CONCEPTO-FINAL.md, 01-CONTEXTO-TRANSVERSAL.md
- docs/plano/CAPACIDADES.md (A01)
- fly.toml, config.ts (flags)
- app.ts (rutas)

## Patchsets

- PS1: estructura (máx. ~10 ficheros, ≤200 líneas cada uno): README (qué es y cómo arrancar), docs/ARQUITECTURA (capas y circuito Slow→Kernel→Runtime→Fast), docs/CAPACIDADES (generado), docs/EMPRESAS (definición y compilación), docs/OPERACION (despliegue, flags generados, nombres de secretos sin valores), docs/DESARROLLO (método, comandos, trampas), docs/DECISIONES (registro breve de decisiones), AGENTS.md actualizado.
- PS2: scripts que generan las tablas (rutas, flags, capacidades) y un test que falla si están desactualizadas.
- PS3: el plano y los aspectos cerrados pasan a legacy/plano/ al final.

## Aceptación

- Un agente nuevo entiende el repo leyendo README + AGENTS.md + docs/ARQUITECTURA.
- Tablas generadas al día (test).

## Prohibido

- Documentos largos o narrativos; afirmaciones no verificadas con el código.
- Todo lo de §7 del contexto transversal; borrar sin confirmación del founder.

## Al terminar

Informe `docs/plano/jardineria/informes/J02.md`: métricas antes/después, commits, salida de tests y de `pnpm test:capacidades`, pendientes y decisiones para el founder.
