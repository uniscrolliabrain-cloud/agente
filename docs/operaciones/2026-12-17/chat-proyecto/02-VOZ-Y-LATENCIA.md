# Voz, cara y latencia: qué rescatar

Búsqueda del 2026-12-17 en las 445 ramas, por nombres de archivo y mensajes de commit desde el 15 de noviembre, más lectura de las candidatas. Solo inventario: no se ha movido código ni ejecutado sus pruebas.

## La rama principal: `feat/voice-avatar-scaffold` (`f530eee1`, 11-12 de noviembre)

Nunca llegó a `main`. Está unos 4.486 commits por detrás: **se rescata por piezas, no se fusiona**.

| Pieza | Qué hace |
|---|---|
| `docs/08-auditorias/latencia-anam-2026-11-11.md` | Informe de latencia: 14 cuellos de botella, objetivos y plan. Hay copia en `docs/legacy` de `main` |
| `docs/08-auditorias/avatar-voz-scaffold-2026-11-11.md` | Qué se construyó y cómo conectar Anam y ElevenLabs |
| `voice/snapshot.ts` | Contexto preparado una vez al abrir la llamada, una lectura por turno y refresco en segundo plano |
| `voice/llm.ts`, `harness.ts` | Puente en streaming para que Anam use nuestro agente; 900 ms hasta la primera palabra |
| `voice/providers.ts` | Token de Anam y voz de ElevenLabs en streaming |
| `voice/sessions.ts` | Vida de la llamada, coste, cortes por silencio y duración |
| `voice/agents.ts` | Voz y cara por agente |
| `useAvatarCall.ts`, `ConferenceRoom.tsx` | Sala de videollamada, voz por frases e interrupción |
| `tests/avatar-voice.test.ts` | Pruebas del conjunto |

Según su propio informe, no se probó con cuentas reales de Anam o ElevenLabs y la sala no se abrió en un navegador.

## Otras piezas

| Dónde | Qué aporta | Estado |
|---|---|---|
| `feat/continuacion-c05-voz-cognition-v2` (PR 28) | Voz sobre Cognition V2: rutas de sesión, consentimientos, interrupción y capacidades por rol | `main` tiene parte de `voice-v2`, pero ninguna ruta la usa. Faltan `voice-session-routes.ts` y `media-capabilities.ts` |
| `audit/cognition-v2-independent-20261123` (`b26f5af8`) | Frontera de conectores JEV, Anam y ElevenLabs | Fuera de `main` |
| `probe/conectores-4` (`3acef45c`) | Sonda para saber si la clave de Anam responde | Fuera de `main` |
| `plano/p03-ag2-cognicion` (`6cf0c762`) | Mide la primera palabra y el total de Fast | Fuera de `main`; sus pruebas constan como no ejecutadas |
| `feat/avatar-engine-install` (PR 115) | Instala Avatar Engine, con demo | Abierta |
| Repo `agntiapro-avatar-engine` | Motor de avatar | Sin revisar: otro repositorio |

## Qué encaja con el plan del chat

El informe de noviembre llegó a la misma conclusión que la medición de hoy: el tiempo se pierde antes de llamar al modelo. Noviembre lo estimó para V1 (15-25 viajes en frío); hoy se midió en V2 (hasta 1.231).

| Idea de noviembre | Resuelve en el plan actual |
|---|---|
| Contexto preparado, una lectura por turno | Paso 4: velocidad |
| Límite corto hasta la primera palabra | Hueco 1: la reserva no salta si el modelo se cuelga |
| Lanzar un segundo modelo a los 600 ms si el primero no habla | Igual, más rápido. Gasta dos llamadas: solo para voz |
| Cortar al agente cuando la persona habla | Voz |
| Base de datos en `eu-central-1` | Sigue pendiente de comprobar |

## Cuidado al traerlo

1. **Entra por V1.** `harness.ts` usa `ConversationAgent`. Debe conectarse a V2, como plantea la PR 28.
2. **Dos diseños de voz.** Propuesta: las sesiones y permisos de la PR 28, con el contexto preparado, los proveedores y la sala de noviembre.
3. **El contexto preparado dura 10 minutos** y no se entera si se retira un permiso. Necesita la época de autoridad de `01-EVALUACION.md`.
4. **Cambia `conversation.ts`, `db.ts` y `rag.ts` de hace un mes.** Esas partes hay que releerlas, no copiarlas.

## Orden propuesto

1. Chat de texto estable y rápido (pasos 1 a 4 del [plan](README.md)).
2. Traer el contexto preparado al chat de V2: sirve a texto y voz.
3. ElevenLabs: voz por frases e interrupción.
4. Anam: cara y sala de videollamada.

Objetivo del informe: turno percibido de 1,2 s o menos en la mitad de los casos.
