# 07 · Reparto de todo lo que queda (salvo jardinería) entre 5 agentes

> 2026-12-10 · Autor: supervisor · Base `main` `761686a8`.
> Sustituye la ejecución secuencial de un solo agente (handoff v1/v2) para **todo lo
> que queda de la campaña: aspectos A y B, cierre incluido**. **La jardinería (J00–J19)
> queda fuera**: se rediseñará
> al cerrar esta etapa. Las reglas, gates e invariantes del handoff v2 (§3, §5)
> siguen vigentes para los cinco agentes.

## 1. Estado de partida (verificado)

En `main` (`761686a8`):

- **Oleada 1 integrada** (PR #64): A01 MT01–05, A19, A20 PS0–PS5 (salvo PS3), A21,
  B01 R01–R05 y las guías del supervisor.
- **MT-01**: recuperación durable y mantenimiento con la empresa física (R16 y familia).
- **MT-02**: RLS de `records` cableado y probado en PostgreSQL 17 real (7/7 + 5 nuevos);
  **no activado** en producción (modo compartido apagado).

En curso: **MT-03** (resto de B01) en `plano/b01-resto`.

Pendiente: B01 resto, A01-bis, A20 PS3, A02–A18 (salvo A01/A19/A20/A21),
B02–B11 y A22. Producción sigue en `de7378c3`: **antes de desplegar `main`, el
founder revisa el informe MT-02** (cambia el arranque: ya no ejecuta DDL de RLS).

## 2. Los cinco carriles

| Agente | Carril | Zona de código que posee | Aspectos (en orden) |
| --- | --- | --- | --- |
| **AG1** | Autoridad y runtime (camino crítico) y cierre | `actions.ts`, `engine/worker.ts`, `engine/service.ts`, `engine/authority/`, `capability-runner.ts`, `sop-executor.ts`, `sop-fence.ts`, `packages/domain/src/sop.ts` | B01 resto (MT-03) → A04 → A05 → A06 → A07 → A13 → B05 → **B11** (cierre) |
| **AG2** | Cognición | `engine/cognition/v2/*` (incl. `runtime.ts` `chat()`), `engine/context/*`, `engine/rag.ts`, `engine/memory.ts` | A02 → A03 → B02 → A14 → A17 |
| **AG3** | Capacidades y repos hijos | `engine/capabilities/*`, `tests/capacidades/*`, `CAPACIDADES.md`, `packages/integrations/*`, `computer.ts` | A01-bis → A08 (cargador) → A09 → B06 → B08 → **A22** (limpieza de muertos confirmados) |
| **AG4** | Empresa y organización | `packages/domain/src/*` (definición de empresa), `scripts/lib/viva-*`, `build-applier.ts`, `company-routes.ts`, `engine/agents/personas/*`, `clientes/*` | A20 PS3 → A11 → B03 → B04 → A12 → A16 |
| **AG5** | Superficies, canales y Code | `apps/web/*` (incl. `connected-spaces.ts`), `apps/ui-lab/scripts/qa-canonical-web.mjs`, `apps/server/src/code/*`, `voice-routes.ts`, `engine/voice-v2/*`, `engine/observer/*`, `whatsapp-*` | B09 → B10 → A15 → B07 → A18 → A10 |

**Cierre de la campaña**: **B11** (audit 20, convergencia de punta a punta en las
tres empresas) lo hace AG1 cuando los cinco carriles hayan terminado; **A22**
(limpieza de muertos confirmados por el founder) lo hace AG3 después de A10 (AG5).
Con B11 y A22 cerrados, termina esta etapa y se rediseña la jardinería.

## 3. Dependencias entre carriles

| Consumidor | Necesita | De | Mientras tanto |
| --- | --- | --- | --- |
| AG2 · A17 | C4 conectado a Slow (A04) | AG1 | A02, A03, B02, A14 primero |
| AG3 · A08 (uso en SOPs) | Paso de SOP = capacidad (A07) | AG1 | A08 PS1–PS3: cargador, registro y activación por bundle, sin SOPs |
| AG3 · A09 | A08 | AG3 | — |
| AG4 · A16 | A07 (SOPs con disparador) | AG1 | A11, B03, B04, A12 primero |
| AG5 · A18 | A05 (puerta de autoridad) | AG1 | B09, B10, A15, B07 primero |
| AG5 · A10 | A04 + A05 + A01-bis | AG1, AG3 | último del carril |
| AG3 · A22 | A10 (V1 retirado) y confirmación del founder | AG5, founder | último del carril |
| AG1 · B11 | los cinco carriles terminados | todos | último de todo |
| AG5 · A15 | A02 (Slow encendido) y decisiones F6 | AG2, founder | B09, B10 primero |
| AG1 · A04 | A02 (observación de Slow) | AG2 | B01 resto primero |

El camino crítico es **AG1**: A04 → A05 → A07. Si AG1 se retrasa, los demás siguen
con lo que no depende de él (columna "mientras tanto").

## 4. Reglas de coordinación de los cinco

1. **Cada agente solo modifica su zona** (tabla §2). Si necesita tocar la de otro,
   lo pide en la bitácora y espera o lo hace el dueño.
2. **`apps/server/src/app.ts` es compartido**: solo líneas de montaje de rutas o
   servicios, nunca lógica. Antes de tocarlo, línea en la bitácora
   ("toco app.ts: montaje de X"); rebase sobre `main` antes de certificar el candidato.
3. **Ficheros calientes con dueño único** (resto de la tabla de `05-COORDINACION` §1):
   - `runtime.ts` `chat()`, `packages/domain/src/cognition-v2.ts` y `authz/policies.ts`
     son de **AG2**. AG1 (A04) y AG5 (A15, A10) los consumen; si necesitan un cambio,
     lo piden en la bitácora y lo hace AG2 o lo acuerdan por escrito allí.
   - `sop-executor.ts`, `sop.ts`, `sop-fence.ts`, `capability-runner.ts` y `actions.ts`, `worker.ts`, `service.ts`
     son de **AG1**. AG3 (A08, A09, B06) y AG4 (A16) piden el punto de enganche.
   - `engine/events/schemas.ts` es compartido solo para **añadir** tipos nuevos
     versionados (AG1, AG2): nunca se modifica uno existente; línea en la bitácora.
4. **Contratos** (`04-CONTRATOS-COMPARTIDOS.md`): C4/C5/C6/C7 los produce AG1;
   C2/C3/C10 AG2; C1/C8 AG3; C9 AG4. Nadie redefine el contrato de otro.
5. **Un macroturno = una rama = integración directa certificada a `main`**.
   Rama `plano/<agente>-<aspecto>-<slug>`. Sin PR obligatorio ni intervención del founder.
   Los cinco agentes tienen autorización expresa para integrar sus propios incrementos.
6. **Integración**: aplicar el protocolo de [05-COORDINACION](05-COORDINACION.md).
   Certificar el SHA candidato sobre el último `main`, integrar por fast-forward sin force;
   si cambia la base, rebase y repetir gates. No integrar si falla un gate o el merge
   dispararía un despliegue productivo no autorizado. Prioridad AG1 > AG2 > AG3 > AG4 > AG5.
7. **Bitácora viva única**: `plano/reparto-5-agentes:docs/plano/informes/BITACORA.md`.
   Cada agente consulta esa referencia remota y publica allí sus eventos mediante commits
   append-only y actualización fast-forward; si hay carrera, relee y añade de nuevo.
   No editar copias de bitácora en las ramas de ejecución ni mezclar ramas de otros agentes.
8. **Ledger por agente**: `docs/plano/informes/LEDGER-AGx.md` (una fila por
   macroturno, SHA y evidencia). El ledger de Codex anterior queda como histórico.
9. **Decisiones del founder**: anótalas en tu ledger y sigue con trabajo independiente.
10. **Conectores**: AG3 y AG5 consumen el inventario y evidencias de
    `campaign/external-infrastructure-readiness` de Codex. No repetir pruebas con
    credenciales ni modificar los mismos adaptadores simultáneamente.

## 5. Decisiones del founder pendientes

| # | Decisión | Afecta a |
| --- | --- | --- |
| F2 | Principal y permisos de reacciones evento → SOP y disparadores cron/email | AG1 (A07), AG4 (A16) |
| F3 | Migración de filas antiguas de hilos y proyectos | cierre de A19 |
| F4 | Activar RLS / modo compartido (y DSN restringido en Supabase) | despliegue |
| F5 | Activar Observer en producción | AG5 (B10) |
| F6 | ElevenLabs autorizado; certificar compatibilidad con Anam y región UE de ambos y de Fast | AG5 (A15) |
| F7 | Cerrar PR antiguos (#32, #34, #47) y revisar #19 #20 #23 #24 #28; cerrar #53 #56 #62 #63 ya integrados o sustituidos | higiene |
| F8 | Aprobar el diseño de la definición de empresa | AG4 (A11 PS2 en adelante) |
| F9 | Revisar MT-02 antes del próximo despliegue y **verificar en Supabase** (SQL editor, solo lectura) el rol efectivo de producción, si tiene `BYPASSRLS`/superusuario, sus privilegios sobre `records` y las políticas instaladas. Codex no pudo conectarse a prd (Doppler solo identificó Supavisor). Ningún agente lo hace: requiere credenciales de producción | producción, F4 |

## 6. Prompts y ramas

| Agente | Prompt | Rama de carril (contexto + ledger) |
| --- | --- | --- |
| AG1 | [agentes/AG1.md](agentes/AG1.md) | `plano/ag1-autoridad` |
| AG2 | [agentes/AG2.md](agentes/AG2.md) | `plano/ag2-cognicion` |
| AG3 | [agentes/AG3.md](agentes/AG3.md) | `plano/ag3-capacidades` |
| AG4 | [agentes/AG4.md](agentes/AG4.md) | `plano/ag4-empresa` |
| AG5 | [agentes/AG5.md](agentes/AG5.md) | `plano/ag5-superficies` |

Todas parten de `plano/reparto-5-agentes` (= `main` `761686a8` + este reparto).
La rama de carril es el punto de partida. Los cinco ledgers se inicializan en el reparto;
tras integrarlo, el ledger vigente de cada agente se actualiza en main. Cada
macroturno abre su propia rama desde `main` actualizado, una vez integrado este reparto,
y la integra directamente tras certificación. Para arrancar un agente: abrir una
sesión nueva y pegarle el bloque de su prompt.
