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
5. [Bitácora viva](https://github.com/uniscrolliabrain-cloud/agente/blob/d8d664958da61808dcd87d19a698b37053e9dcbd/docs/plano/informes/BITACORA.md) (últimas 30 líneas) y tu ledger `informes/LEDGER-AGx.md`.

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
- Test rojo primero, arreglo mínimo, suite verde. Rojo y verde en el mismo macroturno. Si ya era verde, caracteriza el comportamiento sin inventar un rojo. No introducir caminos legacy ni duplicar componentes; retirar un camino anterior solo tras probar su sustituto y respetar la lista protegida.
- Merge directo certificado autorizado por el founder para AG1–AG5; sin force push, despliegues, cambios de `fly.toml` ni secretos.
- Nunca toques la rama de otro agente. No borres ramas ni crees etiquetas.

## 4. Zona y ficheros compartidos

Solo modificas tu zona (tabla §2 de 07). Ficheros calientes con dueño (07 §4.3):
`chat()`, `cognition-v2.ts`, `policies.ts` → AG2 · `sop-executor.ts`, `sop.ts`,
`sop-fence.ts`, `capability-runner.ts`, `actions.ts` → AG1 · `schemas.ts` → solo añadir
tipos versionados · `app.ts` → solo líneas de montaje, avisando en la bitácora y con
rebase antes de certificar el candidato. `worker.ts` y `service.ts` → AG1. Si necesitas algo de la zona de otro: línea en la bitácora
`necesito de AGx: …` y sigue con lo que no dependa de ello.

## 5. Ciclo de un macroturno

1. Consulta la bitácora viva desde `origin/plano/reparto-5-agentes` y tu ledger vigente en main.
2. Crea la rama de macroturno desde `origin/main` actualizado. AG1 continúa MT-03 en su rama existente.
3. Publica inicio y reservas de ficheros en la bitácora común; no edites su copia local.
4. Trabajo por patchsets, rojo → verde; informe ≤ 60 líneas y ledger en el candidato.
5. Push de la rama y gates del SHA exacto. Integra directamente según 05-COORDINACION:
   fast-forward de main sin force ni PR, solo si base y evidencia siguen vigentes.
6. Verifica main y publica SHA integrado, gates y liberación de ficheros en la bitácora.
   Si hay bloqueo, registra evidencia y sigue con trabajo independiente.

## 6. Gates de cada macroturno

`pnpm typecheck` · `pnpm --filter @agente/web exec tsc --noEmit` · `pnpm test` ·
`pnpm test:capacidades` · `pnpm test:arquitectura` · 7 auditorías ·
`pnpm verify:slice --only smoke`. Más los del aspecto: latencia (si tocas `chat()` o
el camino de Fast), QA canónica web (si tocas la web), `test:code-pmv` (si tocas Code).
Los 8 fallos de entorno conocidos se identifican por nombre; cualquier otro bloquea.
Si el cambio toca persistencia/RLS, ejecuta además el workflow B01 isolated PostgreSQL RLS
en el SHA candidato. Para Code, usa también CODE PMV isolated tests (workflow_dispatch).

## 7. Decisiones del founder

No las tomas tú (07 §5, F2–F9). Anótalas en §2 de tu ledger con lo que bloquean y
sigue con lo siguiente.

## 8. Eficiencia (lo que más tiempo hizo perder antes)

Un macroturno = una rama = integración directa certificada. Nada de una rama por residual. Pocos documentos por
unidad de trabajo. Si algo de la ficha no cuadra con el código, no improvises:
anótalo en el informe y sigue con lo que sí se puede hacer.
