# A15 · Montar voz V2 y avatar

> Capa del plano: 5 · Depende de: A02 · Rama: `plano/a15-voz-v2-avatar` · Informe: `docs/plano/informes/A15.md`

## Antes de empezar (obligatorio)

1. Lee entero [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

Conversación por voz (y luego vídeo) con LAIA y los empleados digitales usando la misma cognición que el chat.

## Qué leer en el código (existe, no lo reescribas)

- `apps/server/src/engine/voice-v2/contracts.ts,` coordinator.ts, fast-adapter.ts (dormidos)
- `apps/server/src/voice-routes.ts,` packages/integrations/src/vapi.ts
- `apps/web/src/workspaces/comunicaciones` (Llamadas en construcción)

## Patchsets (uno por commit, test rojo → verde)

- PS1: rutas de sesión de voz V2 (crear, consentimiento, transcripción, interrumpir, cerrar) montadas en app.ts.
- PS2: proveedor de voz (founder confirma: ¿ElevenLabs?) y de avatar (por confirmar) tras el puerto AvatarProviderPort.
- PS3: tests con proveedor simulado.

## Aceptación

- Sesión de voz V2 de punta a punta en test.
- Proveedores confirmados por el founder.

## Prohibido en este aspecto

- Elegir proveedor sin el founder.
- Crear un canal de autoridad distinto del chat.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A15.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. No hagas merge a `main` ni despliegues.
