# Ledger AG5 · Superficies, canales y Code

> Prompt: [agentes/AG5.md](../agentes/AG5.md) · Reparto: [07](../07-REPARTO-5-AGENTES.md) · Rama de carril: `plano/ag5-superficies` · Base `main` `761686a8`.

## 1. Macroturnos

| Macroturno | Aspecto | Rama | SHA integrado | CI | Estado |
| --- | --- | --- | --- | --- | --- |
| AG5-1 | B09 | — | — | — | PENDIENTE |
| AG5-2 | B10 | — | — | — | PENDIENTE |
| AG5-3 | A15 | plano/ag5-a15-voz-recuperacion | — | pendiente | PARCIAL: recuperación C05, código bf75fae9 |
| AG5-4 | B07 | — | — | — | PENDIENTE |
| AG5-5 | A18 | — | — | — | PENDIENTE |
| AG5-6 | A10 | — | — | — | PENDIENTE |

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
