# Ledger AG5 · Superficies, canales y Code

> Prompt: [agentes/AG5.md](../agentes/AG5.md) · Reparto: [07](../07-REPARTO-5-AGENTES.md) · Rama de carril: `plano/ag5-superficies` · Base `main` `761686a8`.

## 1. Macroturnos

| Macroturno | Aspecto | Rama | SHA integrado | CI | Estado |
| --- | --- | --- | --- | --- | --- |
| AG5-1 | B09 | — | — | — | PENDIENTE |
| AG5-2 | B10 | — | — | — | PENDIENTE |
| AG5-3 | A15 | plano/ag5-a15-voz-recuperacion | — | pendiente | PARCIAL: recuperación C05, código bf75fae9 |
| AG5-4 | B07 | plano/ag5-a15-voz-recuperacion | — | 1151 en curso | PARCIAL: protección de vistas 8871cefe |
| AG5-5 | A18 | — | — | — | BLOQUEADO: C4/C5/C6 no acreditados en main |
| AG5-6 | A10 | — | — | — | BLOQUEADO: A04/A05/A01-bis y equivalencia V1/V2 | 
| AG5-7 | Consolidación | plano/ag5-a15-voz-recuperacion | — | pendiente | Handoff parcial; no cierre B11/A22 |

## 2. Decisiones del founder anotadas

| Fecha | Decisión | Bloquea | Estado |
| --- | --- | --- | --- |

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
