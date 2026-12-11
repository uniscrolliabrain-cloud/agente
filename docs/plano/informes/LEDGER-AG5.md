# Ledger AG5 · Superficies, canales y Code

> Prompt: [agentes/AG5.md](../agentes/AG5.md) · Reparto: [07](../07-REPARTO-5-AGENTES.md) · Rama de carril: `plano/ag5-superficies` · Base `main` `761686a8`.

## 1. Macroturnos

| Macroturno | Aspecto | Rama | SHA integrado | CI | Estado |
| --- | --- | --- | --- | --- | --- |
| AG5-1 | B09 | plano/ag5-a15-voz-recuperacion | — | diferida | Incremento da8d67b9: recuperación por actor/tenant; resto B09 pendiente |
| AG5-2 | B10 | plano/ag5-a15-voz-recuperacion | — | diferida | Incremento dbabef5c: fence historial y dos regresiones |
| AG5-3 | A15 | plano/ag5-a15-voz-recuperacion | — | diferida | Recuperación C05 bf75fae9 y drain fence 3c04fdff; proveedores no montados |
| AG5-4 | B07 | plano/ag5-a15-voz-recuperacion | — | diferida | Protección 8871cefe; propuesta 66e1171f; cableado diferido founder |
| AG5-5 | A18 | plano/ag5-a15-voz-recuperacion | — | diferida | Entrega documental 2aa0102f; cableado diferido founder |
| AG5-6 | A10 | plano/ag5-a15-voz-recuperacion | — | diferida | SSE 969d5a93; retirada V1 pendiente de equivalencia | 
| AG5-7 | Consolidación | plano/ag5-a15-voz-recuperacion | — | conjunta | Cierre de pasada de construcción; candidato no certificado |

## 2. Decisiones del founder anotadas

| Fecha | Decisión | Bloquea | Estado |
| --- | --- | --- | --- |
| 2026-12-11 | No cablear superficies hasta core e interfaces funcionales terminados | B07/A18 | vigente |
| 2026-12-11 | Certificación en rama conjunta de cinco campañas con main | gates de integración | diferida, no dispensada |

## 3. Notas para los otros carriles

(dependencias entregadas, enganches pedidos o concedidos)

### A15 · Recuperación 2026-12-11

- Base `d5cb375c`; recuperados `media-transport.ts` y `media-lifecycle.ts` de `40bd64ea` / `bda6582f` y cinco pruebas históricas; añadida regresión de apertura parcial fallida.
- Productor: coordinador durable existente; consumidor: futuro transporte verificado, todavía no montado. No se afirma reproducción audiovisual.
- Seis casos escritos, no ejecutados en esta sesión; rojo/verde, typecheck, PG17 si procede y gates pendientes. No integrar ni activar F6.
- MT01 y MT02 siguen pendientes de implementación y certificación.

### Handoff MT07 — 2026-12-11

- Candidato funcional observado `8871cefe` sobre `d5cb375c`: 6 commits, 6 archivos, CI 1151 en curso, estado Vercel success. No equivale a certificación integral.
- B07: panel contextual y helper de presentación filtran acciones por canAct/frescura; faltan regresiones específicas, QA canónica y Equipo real. No se conectaron escrituras.
- B09: lectura inicial únicamente; recuperar y probar continuidad, motores, gateway, adjuntos, Plan/Code y dependencias V1.
- B10: binding Observer existente, consentimiento, historial y límites; sin cambios funcionales. Activación F5 reservada.
- A15: transporte histórico recuperado, no montado; falta C2, autoridad de agente, integración media, pruebas proveedor y residencia F6.
- A18: AG1 debe entregar C4/C5/C6; no crear puerta alternativa. A10: AG1 A04/A05 y AG3 A01-bis, equivalencia y test Code obligatorios.
- AG2: consumir chat y A17/C10, no redefinir. AG4: consumir perfiles C9. AG3: no retirar V1 ni iniciar A22 por este handoff. AG1: B11 sigue pendiente.
- Gates comunes, Code PMV, QA web, timing y pruebas de aislamiento pendientes; no merge ni despliegue. Los MT01–07 no están terminados.

## 4. Entrega para convergencia (sustituye el estado de los handoffs anteriores)

Candidato previo a este cierre: `969d5a93`, base `d5cb375c`, comparación GitHub: 20 commits ahead, 0 behind, 19 archivos. No es una certificación. Cierre de la pasada por decisión founder, no completitud funcional de cada aspecto.

1. Incorporar el candidato acumulativo `plano/ag5-a15-voz-recuperacion` a la futura rama de convergencia, no directamente a main. Revalidar base y resolver conflictos por propietario. No incorporar por separado los commits de bitácora transversal como si fueran código AG5.
2. Revisar especialmente App.tsx y visual-composition.tsx con AG2/AG4, y interfaces de voz/Observer con AG2. No fusionar por resolución automática un conflicto que suprima garantías.
3. B09: comprobar identidad actor/tenant de recuperación, cambio de sesión, borradores legacy no migrados, envío pendiente/idempotencia, adjuntos, continuidad de motor y Code PMV. No se completó el cambio de motor en conversación ni Plan/Code ni automatización de prompts. No alterar UX aprobada.
4. B10: dos regresiones de revocación/cancelación durante historial; F5 no activada. Diagnóstico UI completo pendiente.
5. A15: seis pruebas de lifecycle (cinco históricas y una nueva), regresión de cancelación durante drain, media transport no montado; no afirmar audio/avatar certificado. F6 y proveedor real pendientes.
6. B07/A18: aplicar la decisión de cableado diferido y leer `AG5-MT04-AUDITORIA-CABLEADO-DIFERIDO.md` y `AG5-MT05-ESCRITURAS-DIFERIDAS.md`. No elevar registro de espacios ni activar comandos por integrar este candidato.
7. A10: dos regresiones SSE; validar productor V1 y V2, continuidad, recibos y C11. No desmontar V1 ni autorizar A22 sin equivalencia.
8. Certificación conjunta: typecheck raíz/web, test:code-pmv, tests core-07 y VIVA04, voz C13/lifecycle, QA canónica, test:capacidades, test:arquitectura, pnpm test, smoke, PG17 RLS cuando corresponda, tres empresas, latencias. Añadir regresiones específicas Code y vistas todavía no escritas. No se acreditan resultados verdes en este cierre.
9. AG1 C4/C5/C6 y recibos, AG2 C2/chat/A17/C10, AG3 Computer/capacidades/A01-bis, AG4 C9/perfiles. B11 y A22 pendientes de convergencia. F5/F6 y despliegue siguen reservados al founder.
