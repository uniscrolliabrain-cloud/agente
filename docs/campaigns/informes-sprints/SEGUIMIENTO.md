# Seguimiento de la campaña de sprints

Rama `campaign/informes-sprints`, creada desde `campaign/sops-empresa`. No se fusiona a `main`, no se despliega y no se tocan claves.

| Nodo | Estado | Detalle |
|---|---|---|
| N1 · La receta de un sprint | PASS | `hacer-sprint` nativo en `sprint-sop.ts` con `reunir`, `preparar`, `comprobar`, `revisar` (opcional) y `guardar`. Esquema estricto y rechazo de acciones externas en `sprint-report.ts`; modelos gratis 45 s → DeepSeek con tope diario en `sprint-model.ts`. Pruebas en `tests/sprints-runtime.test.ts`. |
| N2 · Que ocurra a su hora | PASS | `evaluateSprints` en `service.ts` (mantenimiento), clave por empresa/sprint/fecha, `state.sprint` como marca, `SPRINTS_RUNTIME` vacío apagado, orden por dependencias y solo jornada de hoy. CLI `pnpm sprints:hacer` con vista previa sin modelo y `--confirmo`. Pruebas de horario y de dependencias en `tests/sprints-runtime.test.ts`. |
| N3 · El recuerdo | PASS | `professional-memories` con ámbito actor en `tenant-records.ts`; guardar idempotente por profesional/sprint/día; `origin` sprint/vivido (detectado por código en el chat); filtrado por profesional y resúmenes de equipo solo para LAIA. No se indexa en la RAG común. Pruebas en `tests/sprints-runtime.test.ts`. |
| N4 · Que el agente lo cuente | PASS | Recuerdos en `WORK_KINDS` y en la ficha (`professional-brief.ts`), versión completa solo si la pregunta toca el sprint o su tema; frases de autoría corregidas en `runtime.ts` y la ficha. Pruebas de ficha en `tests/sprints-runtime.test.ts`. |
| N5 · Que el fundador los vea | PASS | Apartado «Informes» en `ProfessionalSheet.tsx`: hoy arriba, título, resumen, decisiones y faltas a la vista; texto completo bajo petición con `GET /api/profesionales/:person/informes/:id`. |
| N6 · Cierre | PASS | `SPRINTS_RUNTIME` documentado en `.env.example` y `docs/manual/06-CONFIGURACION.md`; flujo en `docs/manual/08-RUNTIME.md` y `09-COGNICION.md`. `tsc --noEmit` PASS; pruebas de `tests/sprints-runtime.test.ts`, `professional-sprints`, `sprint-proposals` y `sops-calidad` PASS. Typecheck completo: ver nota final. |

## Pendiente / notas

- `SPRINTS_RUNTIME` queda vacío en `.env.example`: apagado por defecto.
- La zona horaria del proceso debe ser la del fundador (Canarias); `evaluateSprints` usa el reloj local, igual que la agenda.
- Las tareas de sprint llevan `state.sprint` y no se crean retenidas por aprobación; si en el futuro se añade una pausa por ausencia del fundador, debe exceptuar las tareas con `state.sprint`.
- No hay efectos externos: los pasos leen, redactan y guardan; lo que requiera actuar fuera sale como propuesta.
