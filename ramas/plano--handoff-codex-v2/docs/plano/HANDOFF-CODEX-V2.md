# Handoff v2 para el agente Codex de convergencia y jardinería

> 2026-12-10 (tarde) · Autor: agente supervisor · Base `main` `a3def598`.
> **Sustituye en lo operativo** al handoff v1
> (`origin/handoff/codex-convergencia-jardineria:docs/plano/HANDOFF-CODEX-AUTONOMO.md`),
> que sigue valiendo para reglas, gates e invariantes (sus §2–§3). Este documento
> fija **estado verificado, macroturnos cerrados y reglas de eficiencia**.
> Ledger anterior: `origin/plano/coordinacion-codex:docs/plano/informes/LEDGER-CODEX.md`
> (se quedó a las 14:06; no recoge B01 posterior).

## 0. Cómo usar este documento

1. Lee esto entero, luego `docs/plano/README.md`, `01-CONTEXTO-TRANSVERSAL.md`,
   `05-COORDINACION.md` y **solo** la ficha del aspecto del macroturno en curso.
2. Ejecuta los macroturnos **en el orden de §4**, uno cada vez.
3. Al cerrar cada macroturno: un push, CI verde, informe corto, línea en el ledger.
   Pasa al siguiente sin pedir permiso, salvo que el macroturno diga "founder".

## 1. Estado verificado por el supervisor (16:30)

Todas las ramas parten de `main` `a3def598`. `main` no ha cambiado: **nada de esto
está integrado**.

| Aspecto | Rama | PR | CI | Estado real |
| --- | --- | --- | --- | --- |
| Guías | `plano/integrar-guias-ejecutor` | #54 | verde | listo para integrar |
| A01 MT01–04 | `plano/a01-registro-capacidades` | #51 | verde | contenido en MT05 |
| A01 MT05 | `plano/a01-mt05-sops-reales` (incluye MT01–04 y A20 PS0) | #53 | verde | 21 capacidades; **32 SOPs individuales pendientes**; reacción positiva = decisión founder |
| A20 PS0 | `plano/a20-sop-llm-chunks` | #52 | verde | `llm_generate` conserva el texto en streaming |
| A20 PS1/2/4/5 | `plano/a20-bugs-rapidos` (sobre PS0) | #56 | verde | títulos, reingesta RAG, diagnóstico de objetivos, README stubs; **PS3 pendiente** (`business-schemas`) |
| A19 | `plano/a19-multiempresa-pendiente` | #55 | verde | conversación por empresa; quitó `/api/threads` de la lista permitida (correcto); **migración de filas antiguas = founder** |
| A21 | `plano/a21-observer-diagnostico` | #57 | verde | diagnóstico efectivo solo fundador |
| B01 R01 | `plano/b01-residuales-core-01-10` | #58 | verde | arreglo: aprobador con identidad activa verificada |
| B01 R02/R03 | `plano/b01-integridad-aprobaciones` | #59 | verde | arreglo: aprobación ligada a la partición real |
| B01 R05 | `plano/b01-readiness-auditoria` | #60 | verde | arreglo: readiness exige cobertura de auditoría completa |
| B01 R04 | `plano/b01-settlement-fence` | #61 | verde | arreglo: fence de liquidación por intento |
| B01 CORE03 R16 | `plano/b01-core03-recovery-scope` (sobre R04) | #63 | **rojo** | test rojo a propósito; **falta el arreglo** |
| B01 CORE02 RLS | `plano/b01-core02-rls` | #62 | CI general verde; workflow RLS **rojo 5/7** | caracterización en PostgreSQL 17 real: RLS de `records` no está cableado |

### Ensayo de integración del supervisor

Fusionadas en local, en este orden, todas las ramas de la tabla sobre `main`:

- **Sin conflictos de código.** Solo choca `docs/plano/informes/BITACORA.md`
  (todos añaden al final): resolver por unión de líneas.
- Typecheck raíz y web limpios; `test:arquitectura` 13/13; `test:capacidades`
  19/19; 7 auditorías verdes.
- Suite completa: **1.584 ok, 9 fallos** = los 8 de entorno conocidos + el rojo
  intencional de R16.

Ficheros calientes compartidos (orden de integración importa):
`app.ts` (A19, A21, B01 R01, B01 R02/R03), `actions.ts` (A20, B01 R02/R03, B01 R04),
`sop-executor.ts` (A20 PS0, A20, A01 MT05).

## 2. Decisiones del founder (bloquean lo marcado; no las tomes tú)

| # | Decisión | Bloquea |
| --- | --- | --- |
| F1 | **Integrar en `main` la oleada 1** con el PR de integración de MT-00 | MT-01 en adelante sobre `main` |
| F2 | Principal y permisos de las reacciones evento → SOP y de los disparadores cron/email | caso positivo de A01; A07 |
| F3 | Migración de filas antiguas de hilos y proyectos guardadas por usuario | cierre de A19 |
| F4 | RLS de `records`: cablear y cuándo activar (hoy producción no usa modo compartido) | MT-02 fase de activación |
| F5 | Activar Observer en producción | A21 operativo |
| F6 | Voz (¿ElevenLabs?), región UE de Anam y del modelo de Fast | A15 |
| F7 | Cerrar PR antiguos #32, #34, #47 (propuesta del ledger); revisar #19 #20 #23 #24 #28 | higiene |

## 3. Reglas de eficiencia (lo que más tiempo hizo perder)

1. **Un macroturno = una rama = un PR = un push por incremento.** Nada de una rama
   por residual: en B01 hubo 6 ramas y 6 PR para 7 residuales.
2. **Rojo y verde en el mismo macroturno.** No dejes un PR con test rojo esperando
   (R16): escribe el test, comprueba el rojo en local, arregla, y sube ya en verde.
   El rojo se documenta en el informe con el comando y la salida.
3. **Agrupa por fichero caliente**, no por número de residual.
4. **Lee solo lo necesario**: este documento + README + 01 + 05 + la ficha. No
   releas todo el plano ni todos los informes en cada macroturno.
5. **Informes ≤ 60 líneas**, con la plantilla; el ledger se actualiza al final de
   cada macroturno (una fila), no en commits aparte.
6. **Una rama de integración acumulativa** mientras el founder no integre: cada
   macroturno nuevo parte de la última rama verde, no de `main`, para no rehacer
   conflictos.
7. Si algo necesita decisión del founder, anótalo en §2 del ledger y **sigue con
   el siguiente macroturno**; no esperes.

## 4. Macroturnos (orden de ejecución)

Formato: objetivo · rama · base · trabajo · hecho cuando.

### MT-00 · Integración de la oleada 1 (preparar, el founder fusiona)
- Rama `plano/integracion-oleada-1` desde `main`.
- Fusionar en este orden: #54 guías, #53 A01 MT05 (trae #51 y #52), #56 A20,
  #55 A19, #57 A21, #58 R01, #59 R02/R03, #60 R05, #61 R04. **No** incluir #62 ni #63.
- Bitácora: unión de líneas. Un solo PR hacia `main` con la tabla de §1 en la
  descripción; los PR individuales se cierran al fusionar este.
- Hecho cuando: CI verde en el PR de integración y gates de §5 en local. → F1.

### MT-01 · B01 recuperación con scope físico (R16 y familia)
- Rama `plano/b01-recuperacion-scope` desde `plano/integracion-oleada-1`.
- Arreglar `ActionService.reconcileDispatchIntents` (hoy `scanByStatus`) con
  `scanByStatusWithTenant` + scope de fila verificado + fence R04 (ya en la base).
- Caracterizar y arreglar el mismo patrón en `AgentService.maintain` (expiración
  de acciones, publicación de estados, monitores, ideas, memoria): un test por ruta.
- Traer el test de `plano/b01-core03-recovery-scope`; cerrar #63 al terminar.
- Hecho cuando: R16 y los nuevos tests verdes; suite sin fallos nuevos.

### MT-02 · B01 RLS de `records` (cablear, sin activar)
- Rama `plano/b01-rls-records` desde MT-01.
- Base: el test y el workflow de `plano/b01-core02-rls`.
- Cablear `withTenantRls` en los caminos de `Store`/`TenantScopedStore` que hoy no
  lo usan; backfill con procedencia (no `default`); rol restringido en el test PG17.
- Detrás de la configuración actual: **no activar modo compartido**, no migrar datos.
- Hecho cuando: workflow PG17 7/7 verde y CI general verde. Activación → F4.

### MT-03 · B01 triaje y cierre del resto (≈50 residuales)
- Rama `plano/b01-resto` desde MT-02.
- Una tabla única en `docs/plano/informes/B01.md`: cada residual de
  `audits/RESIDUALES-CORE-01-10.md` → `cerrado (prueba)` / `asignado a Axx` /
  `arreglar aquí` / `founder`.
- Arreglar solo los "arreglar aquí" P0/P1, **agrupados por fichero** (máx. 3–4
  commits por fichero).
- Hecho cuando: los 59 tienen estado y los arreglados tienen test verde.

### MT-04 · A01-bis y A20 PS3
- Rama `plano/a01-bis` desde MT-03.
- Los 32 SOPs individuales pendientes: un fichero de test por empresa con el arnés.
- Resto de "Por cubrir" de `CAPACIDADES.md` (20 herramientas V1, RAG, voz, Code,
  Observer, leads, legado): un fichero por área. Columna "Modo" en todas.
- A20 PS3: `business-schemas` leído por owner y por tenant → unificar a empresa.
- Hecho cuando: "Por cubrir" vacío o cada fila con motivo de no cobertura.

### MT-05 · Oleada 2 · A02 encender Slow
- Ficha A02. Tras el recibo V2, fuera de la transacción y del primer token.
- Gate de latencia: `cognition_turn_timing` antes/después en el informe.

### MT-06 · Oleada 2 · A03 recibos → memoria

### MT-07 · Oleada 2 · B02 integrar CORE-11
- Trasplantar solo los patchsets vigentes de `campaign/core-11-rag-atencion`; gate de latencia.

### MT-08 · Oleada 3 · A04 propuesta operativa (C4 ya existe en código)

### MT-09 · Oleada 3 · A05 puerta de autoridad (implementar `AuthorityPort`)

### MT-10 · Oleada 3 · A06 aprobaciones genéricas

### MT-11 · Oleada 3 · A07 paso de SOP = capacidad
- MT-11a: `llm_generate` y `prepare_email` como adaptadores gobernados.
- MT-11b: los otros 15 adaptadores (uno por commit, una rama).
- MT-11c: los 35 SOPs de las tres empresas en modo gobernado. Disparadores → F2.

### MT-12 en adelante
Mismo orden que la hoja de ruta (`02-INDICE-ASPECTOS.md`, oleadas 4–7) y la
jardinería (orden de §12 del handoff v1). Agrupa por macroturno:
A08+B06 · A09 · B08 · A11 (diseño → founder) · B03+B04 · A12 · A13 · A14 · B05 ·
A10 · A15 (→ F6) · A16 · A17+A18 · B07 · B09 · B10 · B11 · A22 · J00…J19.

## 5. Gates de cada macroturno

`pnpm typecheck` · `pnpm --filter @agente/web exec tsc --noEmit` · `pnpm test` ·
`pnpm test:capacidades` · `pnpm test:arquitectura` · 7 auditorías ·
`pnpm verify:slice --only smoke`. Más los del aspecto (latencia, QA web,
`test:code-pmv`). Los 8 fallos de entorno conocidos: identificarlos por nombre;
cualquier otro fallo bloquea.

## 6. Lo que se hizo bien y hay que mantener

Tests con app real, PGlite y dos empresas; arreglo mínimo con marcador; honestidad
(caracterización ≠ rojo; validación pendiente ≠ certificado); respeto de ficheros
protegidos y de las listas permitidas (solo se reducen); CI verde por rama; ledger
y bitácora. La calidad es buena: lo único que falta es **menos ramas y menos
documentos por unidad de trabajo**.
