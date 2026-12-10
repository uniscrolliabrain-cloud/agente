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
| `apps/server/src/engine/worker.ts`, `engine/service.ts` | AG1; B01, A05–A07, B10 | lease, CAS y cancelación; otros agentes solicitan cambios |
| `apps/server/src/actions.ts` | A06, A20, J09 | binding de aprobación intacto |
| `apps/web/src/lib/connected-spaces.ts`, `apps/ui-lab/scripts/qa-canonical-web.mjs` | A18, B07 | QA canónica verde |
| `fly.toml`, secretos | **solo el founder** | — |

## 2. Bitácora viva

Única referencia: rama `plano/reparto-5-agentes`, archivo
`docs/plano/informes/BITACORA.md`. Consultar con:
`git fetch origin plano/reparto-5-agentes && git show FETCH_HEAD:docs/plano/informes/BITACORA.md`.
Publicar inicio, reserva, petición a otro agente, bloqueo y cierre mediante
commit append-only en esa rama (worktree separado o API GitHub). Actualizar
sin force; ante carrera, partir de la nueva punta y repetir el append.
La copia en main o en un carril es una instantánea, no el estado vivo.
No incluir modificaciones de BITACORA.md en ramas de ejecución.
Contratos, código e informes por macroturno siguen en main.

## 3. Ramas e integración directa

- Fase 1: `plano/agX-<aspecto>-<slug>`, desde main actualizado.
  MT-03 continúa excepcionalmente en `plano/b01-resto`.
- Dependencias funcionales deben estar integradas; si faltan, ejecutar trabajo
  independiente. No incorporar una rama ajena no certificada.
- Publicar candidato sobre el último main; registrar SHA y gates de §4.
  Los workflows de CI se disparan en ramas de ejecución sin PR.
- Integración autorizada para AG1–AG5 mediante
  `git push origin <SHA-certificado>:refs/heads/main` sin force
  (o actualización de ref equivalente con force=false).
  Verificar que la base sigue siendo main; si cambió, rebase y repetir gates.
  No usar un merge no certificado ni ignorar un rechazo de rama protegida.
- Verificar SHA en main y CI posterior; si aparece fallo, registrar y
  coordinar arreglo/reversión certificada. No hacer force push.
- No ejecutar despliegues ni promover producción. Si el diff activa un
  workflow automático de despliegue productivo (p. ej. Vercel en main),
  bloquear exclusivamente esa integración hasta que el founder autorice
  la promoción o desacople ese workflow. No cambiarlo unilateralmente.
- La jardinería queda fuera de esta etapa y conserva su propia autorización.

## 4. Definición de hecho (todos los aspectos)

- [ ] Test rojo demostrado antes de cada arreglo; verde después.
- [ ] Typecheck servidor y web limpios.
- [ ] Suite completa verde (salvo los 8 fallos de entorno conocidos).
- [ ] `pnpm test:capacidades` y `pnpm test:arquitectura` verdes.
- [ ] Si tocaste `chat()`: cifras de latencia antes/después.
- [ ] Si tocaste la web: QA canónica verde.
- [ ] Contratos producidos documentados (ver 04).
- [ ] Informe con la [plantilla](PLANTILLA-INFORME.md) y línea en la bitácora.
- [ ] CI del SHA candidato verde y merge directo verificado según §3; sin despliegue no autorizado.
