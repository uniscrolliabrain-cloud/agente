# Gate 2 — Identidad fail-closed

Campaña: cerrar el circuito entero. Simulado, nada construido. 2026-12-28.

## Diagnóstico

La ausencia de identidad degrada a identidad inventada. Evidencia en main `88526b2`:

- `tenantId ?? "default"` en `service.ts:1142,3039,3061,3103` y `conversation.ts:599,732`.
- `FALLBACK_TENANT_V1` en `audit-trail/service.ts:22`: la auditoría misma inventa tenant.
- `personaId ?? "agntia-laia"` en `runtime.ts:433,492,772` y toolsets: quien no es nadie resulta ser Laia.
- Agntia Code: `tenantId:"code"`, `owner:"founder"` hardcodeados en `code/bridge.ts:98`.
- Actor por defecto = owner en caminos sin actor.
- Correo monotenant sin actor resuelto.
- La puerta nueva de terminar-todo (`e69e580`, "sin empresa conocida no se hace nada") es fail-closed, pero convive con los fallbacks viejos: **dos semánticas de identidad según el camino de entrada**. Ese es el riesgo central: el sistema nuevo dice no y el viejo inventa.

Consecuencia: atribución, receipt y memoria de los gates siguientes se construirían sobre identidad que a veces es mentira. Por eso este gate va primero.

## Contrato

1. **Una sola resolución de identidad.** Todo camino de entrada (chat, correo, webhook, cron, Code, juego, voz) resuelve `Identity { tenantId, actorId, personaId?, source }` en un único punto. Sin identidad resuelta no hay operación: error tipado `IDENTITY_UNRESOLVED`, nunca valor por defecto.
2. **Persona no es actor.** `personaId` puede ser null; jamás se rellena con Laia. Laia es quien es cuando alguien la invoca, no el relleno del hueco.
3. **Tenant único real, no "default".** Monousuario hoy: el tenant es el de Alfonso, resuelto desde configuración/registro, no una cadena mágica. Si mañana hay más, el contrato ya sirve.
4. **Code y correo dentro.** `code/bridge.ts` recibe identidad del llamante; correo sin actor resuelto va a bandeja de no resueltos, no se procesa como owner.
5. **Auditoría sin fallback.** `audit-trail` registra `tenantId: null` + motivo cuando no hay identidad; inventar tenant en la auditoría invalida la auditoría.

## Patchset simulado

- Nuevo `identity/resolve.ts`: resolución única, error tipado, tests.
- `service.ts`, `conversation.ts`: borrar los seis `?? "default"`, propagar error.
- `runtime.ts` y toolsets: `personaId` nullable de punta a punta; dossier sin Laia por defecto.
- `code/bridge.ts`: identidad por parámetro, fuera hardcode.
- `audit-trail/service.ts`: fuera `FALLBACK_TENANT_V1`.
- Entradas (correo/webhook/cron/voz): resolver antes de encolar; no resuelto = bandeja visible, no silencio.
- Migración de datos: registros con tenant `default`/`code` se reasignan al tenant real o se marcan huérfanos con informe; ninguno se borra en silencio.

## Puertas que pueden fallar

- Test: petición sin identidad en cada entrada → `IDENTITY_UNRESOLVED`, cero escrituras.
- Test: grep de CI prohibiendo `"default"`, `"agntia-laia"` como fallback y `owner:"founder"` fuera de fixtures. Si reaparece, build rojo.
- Test: correo sin actor no genera respuesta ni memoria; aparece en bandeja.
- Test: auditoría de operación sin identidad muestra null + motivo, no tenant inventado.

## Riesgos si se hace mal

- Romper caminos que hoy "funcionan" porque el fallback tapaba huecos: saldrán errores donde antes había silencio. Es el objetivo, pero hay que encenderlo con bandeja de no resueltos visible desde el día uno, o parecerá que el sistema se rompió.
- Migración de huérfanos mal hecha mezcla datos de contextos distintos. Informe antes, reasignación después, reversible.

## Criterio de cierre del gate

Cero fallbacks de identidad en código de producción, verificado por grep de CI; toda entrada resuelve o rechaza con error tipado; bandeja de no resueltos visible en la app.

Siguiente: Gate 3, atribución completa.
