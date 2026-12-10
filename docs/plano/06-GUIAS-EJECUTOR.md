# 06 · Guías para el agente ejecutor (revisión del 2026-12-10)

> Revisión de todo lo subido el 2026-12-10 y pautas para seguir. Léelo después
> de `01-CONTEXTO-TRANSVERSAL.md` y antes de tu aspecto. Base: `main` `a3def598`.

## 1. Estado al 2026-12-10

| Hecho | Evidencia |
| --- | --- |
| API desplegada con la conexión de espacios y los arreglos de permisos | Deploy certificado de `de7378c3`, verde (10:34) |
| Plano, aspectos, reglas de arquitectura y contratos en `main` | PR #50 → `a3def598`; CI, Vercel y UI Lab verdes |
| Ramas integradas borradas (agente y tenant); etiqueta del middleware | sin ramas `conexion/*`; tenant `v0.3.0-rc.18` sobre `f069e4b` |
| **A01 en curso** | rama `plano/a01-registro-capacidades`, PR #51 (borrador), CI verde en `84c1a0eb` |
| **Catálogo de 100 SOPs candidatos** (diseño, no ejecutable) | rama `campaign/business-automation-contracts` (`dadbb0bf`), `docs/campaigns/business-automation-contracts/` |

Las reglas de `tests/arquitectura` ya protegen `main`: cualquier PR que las
rompa falla en CI.

## 2. Lo que se hizo bien hoy (repítelo)

1. **A01 trabaja como pide el plano**: reutiliza el arnés (no crea otro),
   prueba con la app real y dos empresas, comprueba aislamiento y denegaciones
   (otra empresa 404, hash equivocado 409, replay idempotente, sin sesión
   401), no toca producción y documenta por incrementos (MT01, MT02) con CI.
2. **Honestidad en los informes**: los tests de caracterización se declaran
   como tales ("no se afirma un rojo previo"); lo no ejecutado se dice;
   A01 no se da por terminado sin cubrir todo.
3. **Hallazgos para otros aspectos se anotan, no se arreglan fuera de alcance**
   (A01 detectó que A19 es más amplio: ver §4).
4. **El catálogo de automatizaciones consume los contratos sin redefinirlos**
   (no añade un tercer `proposer` ni un tercer `target` a C4), respeta Code,
   la latencia y las puertas, y se declara "diseño no ejecutable".

## 3. Lo que hay que corregir o vigilar

| # | Qué | Pauta |
| --- | --- | --- |
| 1 | **Muchos pushes seguidos** (A01: 4 commits en 2 minutos) dejan runs de CI cancelados o a medias | Agrupa los commits de un incremento y haz **un** push; espera a que la CI de ese push termine antes del siguiente |
| 2 | **Documentos con líneas larguísimas y prosa muy densa** (README del catálogo: párrafos de >1.000 caracteres) | Máx. ~120 caracteres por línea; tablas y listas cortas; una idea por línea. Si un humano no lo lee en 2 minutos, está mal escrito |
| 3 | **Diseñar muy por delante de lo construido** (100 SOPs antes de que existan C2–C8) | El catálogo es **backlog de la fase 3**: no se implementa ningún SOP del catálogo hasta que A01–A08 estén en `main` (ver §5) |
| 4 | **PR antiguos abiertos** que confunden | Ver §7: el founder decide cerrarlos |
| 5 | **CAPACIDADES.md crece por secciones "Tests escritos" / "Cubiertas"** | Una fila pasa a "Cubiertas" solo con CI verde de su test en el último push |

## 4. Prioridad inmediata: A19 ampliado (clientes reales)

El founder ya tiene clientes con el bot de WhatsApp. El aislamiento por
empresa del chat es urgente. A01 confirmó que **no es solo `/api/threads`**:

- `threadRoutes(db, …)` en `app.ts` (store crudo).
- `/api/main-thread` y `/api/conversation` también persisten en el store crudo.

Pauta para A19:
1. Inventariar **todos** los caminos de persistencia de hilos y
   conversaciones (rutas, automatizaciones, `automation-thread.ts`,
   `engine/conversation.ts`, consumidores en la web `useThreads`, `useChat`).
2. Test rojo con dos empresas por cada camino.
3. Pasar todos a `tdb`; quitar `/api/threads` de `PERMITIDO_STORE_CRUDO` en
   `tests/arquitectura/reglas.test.ts` (la lista solo se reduce).
4. Informe con la propuesta de migración de los hilos antiguos (no migrar sin
   el founder).

## 5. Cómo usar el catálogo de 100 SOPs

- Es **diseño de la fase 3**, no trabajo de la fase 1. No lo ejecutes.
- Sí sirve ya para dos cosas:
  1. **A01**: comprobar que el registro de capacidades acabará cubriendo las
     operaciones atómicas que esos SOPs necesitan (lista de huecos en el informe).
  2. **Primera vertical de dogfooding** (decisión del founder): elegir de 3 a 5
     SOPs del bot de WhatsApp que ya se vende (candidatos: BA-021 FAQ
     WhatsApp, BA-011 primera respuesta, BA-032 reserva por conversación,
     BA-012 seguimiento) y usarlos como casos de aceptación de A04–A08.
- **Decisión pendiente del founder** que el catálogo destapa: los SOPs
  disparados por **cron o evento** no nacen de Slow ni de un humano. Hoy van
  por `sop-triggers`/`reactions`. Hay que decidir cómo se autorizan
  (identidad de servicio de la empresa, con qué permisos) **sin** añadir un
  tercer `proposer` a C4 por iniciativa de un agente.

## 6. Orden de trabajo actualizado

1. **Terminar A01** (completar "Por cubrir" de CAPACIDADES.md, incluidos los
   35 SOPs de las tres empresas y las 20 herramientas de V1). Mientras tanto:
2. **A19 ampliado** (§4), **A20**, **A21**, **B01** en paralelo (oleada 1).
3. Oleada 2 (A02, A03, B02) **solo con A01 en `main`**.
4. El catálogo de automatizaciones espera a la fase 3 (salvo los usos de §5).

## 7. Higiene de PR (decide el founder)

| PR | Estado observado | Sugerencia |
| --- | --- | --- |
| #47 `fix/ci-code-run-split` | 1 commit; `main` ya divide los tests de code-run (`1908a9bb`) | Verificar que está superado y cerrarlo |
| #32 `Trans01`, #34 `Trans03` | 0 commits por delante de `main` | Cerrar (ya integrados) |
| #19, #20, #28 | 1 commit cada uno, ~2.500 por detrás de `main`, de noviembre | Revisar si queda algo útil; si no, cerrar |
| #23, #24 | prototipos de UI Lab en borrador | Decidir si siguen |
| #51 A01 | borrador, en curso | Seguir |

## 8. Recordatorio de reglas que ya se comprueban solas

`pnpm test:arquitectura` (7 reglas): sin herramientas LLM nuevas, sin rutas
nuevas en el store crudo, tenant solo de la sesión, dormidos protegidos, sin
allow generales, latencia de Fast, fluidez de Agntia Code. Las listas
permitidas solo se reducen. Si un cambio tuyo necesita ampliarlas, **para** y
pide decisión al founder en la bitácora.

## 9. Respuesta del supervisor a los informes (2026-12-10, tarde)

### A01 (MT01–MT03, CI verde en `396fe9cb`)

- Buen trabajo: 15 capacidades con test real, dos empresas, sin tocar producción.
- **Añade una columna "Modo" en CAPACIDADES.md** (`legacy` / `gobernado`): hoy todo
  se prueba en modo legacy (sample). A07 necesitará la versión gobernada de cada
  SOP; así sabrá cuáles le faltan.
- **Criterio para desbloquear la oleada 2 sin esperar al 100 % de A01.** A01 se
  puede integrar en `main` (y la oleada 2 empezar) cuando estén cubiertas, con CI
  verde, las capacidades que tocan A02–A05:
  1. `chat.v2.persona` (turno V2 con recibo, sin herramientas);
  2. `acciones.aprobar-y-ejecutar` (hecho);
  3. `sop.ejecutar` con al menos un SOP real de cada empresa (no solo sintético);
  4. `whatsapp.borrador-aprobacion-envio` y `whatsapp.reconciliar`;
  5. `reacciones.evento-a-sop`;
  6. los disparadores cron y email (hecho).
  El resto ("Por cubrir") sigue en una A01-bis en paralelo con la oleada 2.
- Los 35 SOPs individuales: un test por SOP, agrupados por empresa en un fichero
  cada una; mismo arnés.

### Campaña BA (100 SOPs)

- **Alineación aceptada**: backlog de fase 3, sin implementación hasta A01–A08 en
  `main`; la matriz MT02 (9 D, 43 P, 48 U) es lista de huecos, no de tareas.
- El `INFORME-SUPERVISOR` ya cumple el formato. **`MT02-AUDITORIA.md` y
  `MT02-MATRIZ-REUTILIZACION.md` no**: reescribir con líneas ≤ 120 caracteres y
  párrafos cortos antes de integrarse.
- Hallazgos útiles que pasan a los aspectos propietarios (no los arregla BA):
  - `Files.import` admite ZIP hasta 10 MB sin extracción segura ni inspección real
    de MIME → anotar en A20/B08 (no activar procesamiento de archivos comprimidos).
  - `LeadsService` ya tiene seguimientos, oposición (opt-out), detección de
    respuesta y reserva: **base reutilizable para la vertical de WhatsApp**; no
    crear otro CRM.
  - Los 22 registros de `bootstrap.ts` declaran entradas, salidas y permisos
    vacíos → A07 debe completarlos al convertir pasos en capacidades.
- Antes de cualquier código BA: rehacer la comparación con un clon real (la
  auditoría MT02 usó la API de GitHub con límites, como reconoce el propio informe).
