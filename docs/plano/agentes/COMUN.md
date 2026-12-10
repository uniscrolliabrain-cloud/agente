# Común a los cinco agentes (AG1–AG5)

> Léelo entero antes de tu prompt. Vale para todos los carriles de
> [07-REPARTO-5-AGENTES](../07-REPARTO-5-AGENTES.md).

## 1. Qué estamos construyendo (una línea)

AgntiaPro: empresas que funcionan con empleados digitales humanizados. **Slow propone →
Kernel autoriza → Runtime ejecuta → Fast comunica.** Los LLM casi no hacen nada: las
capacidades son deterministas, se desarrollan en repos hijos y se instalan en el padre.
Tres empresas propias para dogfooding: agntia, agntia-iadev, agntia-sevende.

## 2. Lectura obligatoria (una vez, al arrancar)

1. [07-REPARTO-5-AGENTES](../07-REPARTO-5-AGENTES.md) (carriles, dependencias, reglas).
2. [README](../README.md), [00](../00-PLANO-CONCEPTO-FINAL.md), [01](../01-CONTEXTO-TRANSVERSAL.md).
3. [04-CONTRATOS](../04-CONTRATOS-COMPARTIDOS.md), [05-COORDINACION](../05-COORDINACION.md),
   [06-GUIAS-EJECUTOR](../06-GUIAS-EJECUTOR.md).
4. `AGENTS.md` y `docs/agent-context/LECCIONES.md`.
5. [Bitácora](../informes/BITACORA.md) (últimas 30 líneas) y tu ledger `informes/LEDGER-AGx.md`.

En cada macroturno lee **solo** la ficha del aspecto (`docs/plano/aspectos/<ID>-*.md`)
y, si es un B, su audit (`docs/plano/audits/NN.md`). No releas todo el plano.

## 3. Reglas que no se negocian

- No des herramientas ejecutables a ningún modelo. Nada de stores, colas, buses ni
  motores de permisos nuevos. El tenant sale solo de la sesión.
- **Nunca perder capacidades**: `pnpm test:capacidades` verde siempre.
- Código dormido no es código muerto: no borres nada de la lista protegida (01 §3);
  borrar solo en A22 y con confirmación del founder.
- Protegidos: **Agntia Code** (fluidez: watchdog, timing, recibos; depende de piezas
  del kernel V1), **latencia de Fast** (`cognition_turn_timing`), voz, Observer.
- Las listas permitidas de `tests/arquitectura/reglas.test.ts` solo se reducen.
- El plano manda sobre los audits y sobre la documentación antigua.
- Test rojo primero, arreglo mínimo, suite verde. Rojo y verde en el mismo macroturno.
- Sin merge a `main`, sin despliegues, sin tocar `fly.toml` ni secretos: eso es del founder.
- Nunca toques la rama de otro agente. No borres ramas ni crees etiquetas.

## 4. Zona y ficheros compartidos

Solo modificas tu zona (tabla §2 de 07). Ficheros calientes con dueño (07 §4.3):
`chat()`, `cognition-v2.ts`, `policies.ts` → AG2 · `sop-executor.ts`, `sop.ts`,
`sop-fence.ts`, `capability-runner.ts`, `actions.ts` → AG1 · `schemas.ts` → solo añadir
tipos versionados · `app.ts` → solo líneas de montaje, avisando en la bitácora y con
rebase justo antes del PR. Si necesitas algo de la zona de otro: línea en la bitácora
`necesito de AGx: …` y sigue con lo que no dependa de ello.

## 5. Ciclo de un macroturno

1. `git fetch origin && git checkout -b plano/agX-<aspecto>-<slug> origin/main`
   (si el reparto aún no está en `main`, desde tu rama de carril).
2. Bitácora: `| fecha | AGx · <ID> | rama | empiezo |`.
3. Trabajo por patchsets (test rojo → arreglo → verde), agrupados por fichero.
4. Gates (abajo). Push. PR a `main` con título `AGx · <ID> · <qué>` y el informe en la
   descripción. **Crea el PR tú**: es la vía de integración acordada.
5. Informe ≤ 60 líneas en `docs/plano/informes/<ID>.md` con la
   [plantilla](../PLANTILLA-INFORME.md); una fila en tu ledger; línea `termino` en la bitácora.
6. Sigue con el siguiente macroturno sin esperar al merge, salvo que dependa de él.
   Tras cada merge en `main` (de cualquiera), rebase de tu rama abierta.

## 6. Gates de cada macroturno

`pnpm typecheck` · `pnpm --filter @agente/web exec tsc --noEmit` · `pnpm test` ·
`pnpm test:capacidades` · `pnpm test:arquitectura` · 7 auditorías ·
`pnpm verify:slice --only smoke`. Más los del aspecto: latencia (si tocas `chat()` o
el camino de Fast), QA canónica web (si tocas la web), `test:code-pmv` (si tocas Code).
Los 8 fallos de entorno conocidos se identifican por nombre; cualquier otro bloquea.

## 7. Decisiones del founder

No las tomas tú (07 §5, F2–F9). Anótalas en §2 de tu ledger con lo que bloquean y
sigue con lo siguiente.

## 8. Eficiencia (lo que más tiempo hizo perder antes)

Un macroturno = una rama = un PR. Nada de una rama por residual. Pocos documentos por
unidad de trabajo. Si algo de la ficha no cuadra con el código, no improvises:
anótalo en el informe y sigue con lo que sí se puede hacer.
