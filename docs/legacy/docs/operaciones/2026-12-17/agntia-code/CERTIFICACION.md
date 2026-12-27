# Agntia Code, conversaciones: informe de certificación

Fecha: 2026-12-17 (UTC). **Veredicto: integrado y desplegado. Funcionalidad NO certificada: el envío real falló en Maitreya.** El responsable ha aplazado el arreglo del chat.

## Versiones

| Elemento | Valor |
| --- | --- |
| PR | #154, rama `closure/agntia-code-conversations` |
| HEAD recibido | `a9e1b4879365e73692c4654b5bfeec128ddbb038` |
| HEAD integrado | `53ea40b77acfb0de5373f0bf3d522e974021287e` |
| Merge en main | `7ccfef67c7ed5f9dca30020a4ff47512603a6e5e` |
| Web en producción | `7ccfef67` (comprobado en `/version.json`) |
| API en Fly antes | imagen `bd700a7`, versión 56, actualizada el 2026-12-15 |
| API en Fly ahora | imagen `7ccfef6`, versión 57, 1 de 1 comprobaciones en verde |

`bd700a7` está contenido en main (0 commits fuera), así que el despliegue no pierde código. No procedía del workflow certificado: la última ejecución anterior fue la de `de7378c3`, el 2026-12-10.

## Defecto corregido

La cabecera de Code tapaba el botón «Opciones» del chat canónico (agente y rol) e interceptaba el clic. Ahora ocupa su propio espacio. `qa-canonical-web.mjs` lo comprueba en escritorio y móvil: falla con la versión anterior y pasa con la corregida.

## Pruebas

| Prueba | Resultado | Evidencia |
| --- | --- | --- |
| CI del PR (`53ea40b7`) | PASS | ejecución 50044477280 |
| QA de navegador del PR | PASS | ejecución 50044477239 |
| CI de main (`7ccfef67`), con integración y release gate | PASS | ejecución 50046578807 |
| Vercel, con QA sobre el dominio público | PASS | ejecución 50046578622 |
| Despliegue certificado de la API en Fly | PASS | ejecución 50051807701 |
| Suite completa local | PASS: 2269 pasadas, 0 fallos, 29 omitidas, 5 TODO | no archivada |
| Recorrido local con API simulada: envío, historial, recuperación, dos tenants, móvil | PASS (sintética) | no archivada |
| UI Lab, typecheck | FAIL, también en `154adf31`, anterior al PR | ejecución 50046579205 |

La suite local se lanzó sobre PR más main, justo antes del arreglo de la cabecera.

## Criterios de la misión

| Criterio | Estado |
| --- | --- |
| Reutiliza el chat canónico, con un solo compositor | PASS |
| Sin llamadas al antiguo `/api/code` desde la sesión real | PASS (navegador, API simulada) |
| Code se abre en Maitreya, producción | PASS |
| Opciones y lista de profesionales en Maitreya, producción | PASS |
| Envío y respuesta en Maitreya, producción | **FAIL** |
| Historial y recuperación con respuestas reales | NOT_RUN |
| Founder, producción | NOT_RUN |
| Aislamiento entre tenants, producción | NOT_RUN (solo prueba sintética) |

## Bloqueo abierto

Con LAIA elegida en Maitreya, el turno terminó en «No se ha podido completar la respuesta.». El mensaje sale de `apps/server/src/engine/cognition/v2/runtime.ts`. Causa desconocida: el código está en los logs de Fly, evento `cognition_turn_failed`. La prueba se hizo con la API `bd700a7` y **no se ha repetido** con `7ccfef6`.

## Otras observaciones

- `useCodeLive.ts` conserva referencias a `/api/code`, aunque la sesión real no las usa.
- `code-conversations-qa.yml` solo se ejecuta para la rama ya integrada. La misma prueba sigue en `vercel-web.yml`.
- UI Lab falla porque a `src/registry.tsx` le faltan `onOpenSettings` e `inChat`.
- Los profesionales de Maitreya se presentan como «de Agntia».
- El enlace público «Crear nueva cuenta» lleva al alta específica de Maitreya.

## Ramas conservadas

- `ux-first/agntia-code` (PR #147): `38314b0f85187afb6dd99c056d7aae34ead791fa`
- `recovery/agntia-code-governed` (PR #141): `6077c72877564150fe771cfeea5887395b39de90`

## Vuelta atrás de la API

Lanzar `deploy-api-certified.yml` con un SHA de main cuyo CI esté en verde. La imagen anterior era `agntiapro-api:bd700a7`.
