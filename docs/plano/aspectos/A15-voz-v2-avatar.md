# A15 · Montar voz V2 y avatar

> Capa del plano: 5 · Depende de: A02 · Rama: `plano/a15-voz-v2-avatar` · Informe: `docs/plano/informes/A15.md`

## Encaje en el plano

- Fase 1 · oleada 6 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: — · que **consume**: C1, C2, C4, C10, C11 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: runtime.ts (chat), app.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: B08.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

Conversación por vídeo y voz en tiempo real con LAIA y los empleados digitales usando la misma cognición que el chat (Fast V2 como cerebro).

**Proveedor de avatar decidido por el founder: Anam** (avatares de vídeo en tiempo real; el founder ya tiene API, IDs de agentes y avatares creados y probados; ~0,16 €/min). Anam pone cara y voz; **Fast V2 es el cerebro** (sus respuestas, su contexto preparado y su gobierno no se sustituyen por el LLM del proveedor).

**Proveedor de voz autorizado: ElevenLabs.** Certificar compatibilidad con Anam y consumir las evidencias de la campaña externa de Codex. No asumir interoperabilidad ni duplicar adaptadores.

**Requisito duro: latencia ultrabaja y todo en Europa.** El servidor está en `fra` (`fly.toml`); el proveedor de LLM de Fast y la región de Anam deben ser europeos. El founder hizo mucho trabajo de latencia en V2: no se puede empeorar (ver contexto transversal §8).

## Qué leer en el código (existe, no lo reescribas)

- `apps/server/src/engine/voice-v2/contracts.ts,` coordinator.ts, fast-adapter.ts (dormidos)
- `apps/server/src/voice-routes.ts,` packages/integrations/src/vapi.ts
- `apps/web/src/workspaces/comunicaciones` (Llamadas en construcción)

## Patchsets (uno por commit, test rojo → verde)

- PS1: rutas de sesión de voz V2 (crear, consentimiento, transcripción, interrumpir, cerrar) montadas en app.ts.
- PS2: adaptador Anam tras `AvatarProviderPort` (credenciales solo en secretos, nunca en el repo ni en el navegador; el navegador recibe solo un token de sesión de corta vida emitido por el servidor).
- PS2b: Fast V2 como LLM del avatar (modo "trae tu propio LLM"/streaming) reutilizando `CognitionV2Runtime.chat` y su recibo; sin duplicar el turno.
- PS2c: medir latencia de punta a punta (voz del humano → primera palabra del avatar) con `cognition_turn_timing` y una prueba de presupuesto; publicar las cifras en el informe.
- PS3: tests con proveedor simulado.

## Aceptación

- Sesión de voz V2 de punta a punta en test.
- Proveedores confirmados por el founder.

## Prohibido en este aspecto

- Cambiar de proveedor sin el founder.
- Añadir trabajo síncrono (consultas, revalidaciones, llamadas) al camino del primer token de Fast.
- Crear un canal de autoridad distinto del chat.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A15.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
