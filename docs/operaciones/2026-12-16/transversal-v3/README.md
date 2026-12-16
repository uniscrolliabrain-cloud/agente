# Comunicación transversal v3 — campaña de 12 carriles

**Rama base:** `campaign/transversal-v3/base`. Contiene el MT00: contratos congelados y la regla de propiedad.
**Ramas de carril:** `campaign/transversal-v3/ag01` … `ag12`, creadas desde el MT00.
**Base de código:** `main` en `410be41a` (16-12-2026).

## El único objetivo

Que el fundador hable con Fast en el papel de un profesional (LAIA, Ana, Marcos, Pedro, Juan, Antonio…) y que, **hablando con naturalidad**, pueda pedir:

- «Pásame con Marcos.» Cambia el interlocutor de verdad. El chat muestra «Conectando con Marcos…» y Marcos responde con su perfil, sus memorias, su RAG y lo que se acaba de hablar.
- «Vuelve a ponerme con LAIA.» Cambia el interlocutor y conserva la continuidad.
- «Dile a Ana que prepare la campaña con lo que hemos hablado.» Crea un encargo durable y gobernado. El resultado llega aunque el fundador esté hablando con otro.
- «Ponme con Juan» (un humano). Envía un mensaje durable a esa persona aunque esté desconectada.

Quien decide y ejecuta es el **circuito determinista**, no el modelo ni el navegador. El léxico y JEV entienden la petición, el kernel la autoriza, el runtime la aplica con recibo y Cognition compone el nuevo prompt. El chat solo **representa** lo que ha pasado.

## Por qué falló la campaña anterior (R3, 15–16 de diciembre)

1. **Se repartió por capas, no por circuito.** AG01 llevaba identidades, AG02 Fast, AG04 JEV, AG06 runtime, AG09 chat… Cada agente construyó su eslabón, pero ninguno era dueño de la cadena entera. El resultado fue muchos componentes y ninguna llamada de punta a punta. Ver [DIAGNOSTICO.md](DIAGNOSTICO.md).
2. **Los contratos no se congelaron antes de lanzar.** Los agentes tenían que coordinarse sobre la marcha (coaceptaciones, actas, rondas), y eso consumía horas.
3. **Todos tocaban los mismos archivos calientes** (`runtime.ts`, `app.ts`, `useChat.ts`, `schemas.ts`…). De ahí salieron conflictos, un rescate y ramas en FAIL.
4. **El alcance era el negocio entero** (E12 tiene 40 pasos con Drive, imagen, publicación, KPIs y correo), en lugar del circuito de transferencia.
5. **El éxito se medía por CI verde, no por la conversación funcionando.**

## Cómo lo evita esta campaña

| Problema de R3 | Regla de v3 |
|---|---|
| Nadie era dueño de la cadena | **AG11 es dueño del circuito vertical** (el orquestador del turno). Los demás implementan un puerto cada uno. |
| Coordinación durante el trabajo | **Contrato congelado en el MT00** (`packages/domain/src/transversal.ts` y `apps/server/src/engine/transversal/ports.ts`). Nadie lo edita. Si falta algo, se pide en `CONTRACT-REQUEST.md` y se trabaja con lo que hay. |
| Archivos compartidos y conflictos | **Cada carril solo escribe en su carpeta.** `scripts/transversal/check-ownership.mjs` falla si toca otra cosa. Nadie toca el código existente. |
| Cableado a medias | **Nadie cablea durante la campaña.** Cada carril entrega un `WIRING.md` y un `cableado.patch` sin aplicar. El cableado lo hacemos después tú y yo, en el orden de [CABLEADO.md](CABLEADO.md). |
| Alcance infinito | **Solo el circuito de comunicación:** E01 identidad, E02 transferencia, E04 continuidad, E06 humanos, E07 trabajo concurrente y E09 entrega asíncrona. Drive, imagen, publicación y correo quedan fuera. |
| CI verde como meta | **El criterio de aceptación es la conversación.** AG12 escribe los escenarios ejecutables y la sonda real. |

Garantía de no hacer daño: durante la campaña **ningún archivo existente cambia**. Todo el código nuevo vive en `engine/transversal/*`, `apps/web/src/transversal/*` y `tests/transversal/*`, sin importarlo desde ningún sitio. Hasta el cableado, main se comporta exactamente igual. Después, el cableado queda detrás de `TRANSVERSAL_V3=1` y `TRANSVERSAL_V3_TENANTS`.

## Mapa del circuito y carriles

```
 humano: "LAIA, pásame con Marcos"
   │
   ▼
 [AG11 Orquestador del turno] ──────────────────────────────────────────┐
   │ 1. intención           → [AG02 léxico + JEV]                       │
   │ 2. resolver mención    → [AG01 directorio: personas + humanos]     │
   │ 3. propuesta (sin autoridad)                                       │
   │ 4. decisión            → [AG03 autoridad / kernel]                 │
   │ 5. aplicar con recibo  → [AG04 estado durable del hilo]            │
   │ 6. continuidad         → [AG05 puente de contexto]                 │
   │ 7. "Conectando con…"   → [AG06 presentación AG-UI] → [AG07 web]    │
   │ 8. encargo             → [AG08 encargos] → kernel/Slow existentes  │
   │ 9. resultado diferido  → [AG09 entregas]                           │
   │10. humano              → [AG10 canal humano]                       │
   └─ devuelve TurnOrchestration al runtime de Cognition V2 ────────────┘
                       │
 [AG12] escenarios E01/E02/E04/E06/E07/E09, sonda real y censo de lo medio construido en R3
```

## Fases

1. **MT00 (hecho, en esta rama):** contratos, puertos, regla de propiedad, test del contrato y documentos.
2. **Campaña (12 agentes en paralelo, 4 macroturnos cada uno):** ver [MACROTURNOS.md](MACROTURNOS.md) y `agentes/AGxx.md`.
3. **Cableado (tú y yo, secuencial):** se aplican los `cableado.patch` en el orden de [CABLEADO.md](CABLEADO.md), detrás de las banderas.
4. **Certificación:** se ejecutan los escenarios de AG12 contra el código cableado y la sonda contra el entorno real, con tu tenant.

## Cómo lanzar a los 12 agentes

Para cada carril NN de 01 a 12, abre un agente con la rama `campaign/transversal-v3/agNN` y pégale este mensaje:

> Lee y sigue `docs/operaciones/2026-12-16/transversal-v3/PROMPT-MAESTRA.md` y tu misión `docs/operaciones/2026-12-16/transversal-v3/agentes/AGNN.md`. Trabajas solo en la rama `campaign/transversal-v3/agNN`. Ejecuta el macroturno MT1.

Cuando entregue, pídele el siguiente: «Ejecuta el macroturno MT2», luego MT3 y MT4. Los agentes no necesitan hablar entre sí ni esperar a nadie.

## Documentos

- [DIAGNOSTICO.md](DIAGNOSTICO.md): estado real de cada eslabón en main.
- [PROMPT-MAESTRA.md](PROMPT-MAESTRA.md): reglas comunes a los 12.
- [MACROTURNOS.md](MACROTURNOS.md): qué entrega cada MT.
- [CABLEADO.md](CABLEADO.md): la fase posterior.
- `agentes/AG01.md` … `AG12.md`: misiones.
