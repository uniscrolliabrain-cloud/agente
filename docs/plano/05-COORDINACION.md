# Coordinación entre agentes

## 1. Ficheros calientes

Ficheros que tocan varios aspectos. **Un solo aspecto a la vez** puede
tener cambios abiertos en cada uno; los demás esperan o se coordinan en la
[bitácora](informes/BITACORA.md).

| Fichero | Aspectos que lo tocan | Cuidado especial |
| --- | --- | --- |
| `apps/server/src/app.ts` | A02, A05, A08, A15, A19, A21, B02–B04, B08–B10 | cambios mínimos de montaje; nada de lógica nueva dentro (J07 la sacará) |
| `apps/server/src/engine/cognition/v2/runtime.ts` (`chat()`) | A02, A10, A15, B02 | **latencia protegida** (contexto §5.9): cifras antes/después |
| `apps/server/src/engine/sop-executor.ts`, `packages/domain/src/sop.ts`, `engine/execution/sop-fence.ts` | A07, A13, A16, B06 | no quitar vallas |
| `apps/server/src/engine/execution/capability-runner.ts` | A05, A07, A08, A09 | no relajar principal, PDP ni binding de aprobación |
| `apps/server/src/engine/events/schemas.ts` | A03, A04, A05, A13 | tipos nuevos versionados; nunca cambiar uno existente |
| `packages/domain/src/cognition-v2.ts` | A04, A14, A17 | contratos C4 y C10 |
| `apps/server/src/engine/authz/policies.ts` | A14, B01 | ningún allow general |
| `apps/server/src/actions.ts` | A06, A20, J09 | binding de aprobación intacto |
| `apps/web/src/lib/connected-spaces.ts`, `apps/ui-lab/scripts/qa-canonical-web.mjs` | A18, B07 | QA canónica verde |
| `fly.toml`, secretos | **solo el founder** | — |

## 2. Bitácora

[informes/BITACORA.md](informes/BITACORA.md), una línea por evento, en
orden: fecha · aspecto · rama · qué (empiezo / toco fichero caliente X /
necesito cambio en contrato Cn / bloqueado por / termino). Leerla antes de
empezar y antes de tocar un fichero caliente.

## 3. Ramas

- Fase 1: `plano/<id>-<slug>` (p. ej. `plano/a02-encender-slow`), desde
  `main` actualizado.
- Fase 2: `jardineria/<id>-<slug>`.
- Si tu dependencia no está en `main`, parte de su rama y dilo en la
  bitácora; al integrarse, rebase.
- Nunca toques la rama de otro agente.

## 4. Definición de hecho (todos los aspectos)

- [ ] Test rojo demostrado antes de cada arreglo; verde después.
- [ ] Typecheck servidor y web limpios.
- [ ] Suite completa verde (salvo los 8 fallos de entorno conocidos).
- [ ] `pnpm test:capacidades` y `pnpm test:arquitectura` verdes.
- [ ] Si tocaste `chat()`: cifras de latencia antes/después.
- [ ] Si tocaste la web: QA canónica verde.
- [ ] Contratos producidos documentados (ver 04).
- [ ] Informe con la [plantilla](PLANTILLA-INFORME.md) y línea en la bitácora.
- [ ] Sin merge a `main` ni despliegue: lo integra el founder.
