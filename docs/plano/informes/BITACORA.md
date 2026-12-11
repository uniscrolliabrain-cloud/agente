# Bitácora compartida de los agentes

> Una línea por evento, en orden cronológico. Léela antes de empezar y antes
> de tocar un fichero caliente (ver `../05-COORDINACION.md`).
>
> Formato: `AAAA-MM-DD · <aspecto> · <rama> · <empiezo | toco <fichero> | necesito <contrato Cn> | bloqueado por <x> | termino>`

| Fecha | Aspecto | Rama | Evento |
| --- | --- | --- | --- |
| 2026-12-09 | plano | docs/plano-agntiapro | Plano, aspectos A/B, jardinería y coordinación creados |
| 2026-12-09 | plano | docs/plano-agntiapro | Contratos C1/C4/C5/C8 en código y tests de arquitectura añadidos (tests/arquitectura, tests/contratos, tests/capacidades) |
| 2026-12-09 | plano | docs/plano-agntiapro | Agntia Code depende de piezas V1: protegido en reglas 4, J03 (PS0 migrar a V2) y A10 |
| 2026-12-09 | plano | docs/plano-agntiapro | Fluidez de Agntia Code (watchdog, timing, recibos) protegida: regla 7 |
| 2026-12-10 | revisión | plano/guias-ejecutor | Revisión del día y pautas: docs/plano/06-GUIAS-EJECUTOR.md (A19 ampliado prioritario; catálogo 100 SOPs = backlog fase 3) |
| 2026-12-10 | A01 | plano/a01-registro-capacidades | Empiezo desde a3def598; solo inventario y tests; ningún fichero de producción. Certificación push de main en curso; no se integrará sin gates. |
| 2026-12-10 | A01 | plano/a01-registro-capacidades | Incremento parcial publicado: inventario V1/bootstrap y tests de espacios; informe A01.md; CI pendiente; no se da A01 por terminado. A19: revisar también main-thread/conversation y consumidores antes de montar tdb. |
| 2026-12-10 | A01 | plano/a01-registro-capacidades | MT02: CI MT01 verde (1558 pass, 0 fail); 9 capacidades verificadas; 3 tests de circuitos publicados y 35 SOPs inventariados; nueva CI pendiente. A01 sigue abierto. |
| 2026-12-10 | A01 | plano/a01-registro-capacidades | MT03: CI MT02 verde (1561 pass, 0 fail); 12 capacidades certificadas; publicados 3 tests de SOP/worker/cron/email; pendiente nueva CI y ejecución individual de 35 SOPs. Sin cambios productivos. |
| 2026-12-10 | A01 | plano/a01-registro-capacidades | Pausa: MT03 verde (1564 pass, 0 fail); 15 capacidades C1. Guías del supervisor leídas. 100 SOPs ajenos, sólo huecos de C1. Un push por incremento. Ver A01-ALINEACION-SUPERVISOR.md. |
| 2026-12-10 | A01 | plano/a01-registro-capacidades | MT04: modo C1 y gate parcial; tests chat V2 y WhatsApp; reacción bloqueada por identidad/idempotencia (A05/A07); CI pendiente; un push. |
| 2026-12-10 | A20 | plano/a20-sop-llm-chunks | PS0 tras hallazgo de MT05. Toco `sop-executor.ts` para recoger texto del SDK. |
| 2026-12-10 | A01 | plano/a01-mt05-sops-reales | Desde MT04 `c2e0feb3`. Tres SOPs empresariales en verde local con A20 PS0. |
| 2026-12-10 | A01 | plano/a01-mt05-sops-reales | Reacción sin principal denegada. Falta identidad de servicio para el camino positivo. |
| 2026-12-10 | A01 | plano/a01-mt05-sops-reales | CI `48560071239` verde en `313458a5`. Se registran 21 capacidades C1 verificadas. |
| 2026-12-10 | A20 | plano/a20-bugs-rapidos | Continúo desde PS0 `83e4fc07`. Toco `actions.ts` únicamente en los títulos de revisión. |
| 2026-12-10 | A19 | plano/a19-multiempresa-pendiente | Empiezo desde `a3def598`. Toco `app.ts` para montar la persistencia por empresa. |
| 2026-12-10 | A19 | plano/a19-multiempresa-pendiente | 29 regresiones verdes. Migración de filas globales pendiente de decisión. |
| 2026-12-10 | A21 | plano/a21-observer-diagnostico | Toco `app.ts` en la composición de Observer y control fundador de Code. |
| 2026-12-10 | A21 | plano/a21-observer-diagnostico | Coordinado con A19 #55. Sus cambios de persistencia quedan en su propio PR. |
| 2026-12-10 | B01 | plano/b01-residuales-core-01-10 | Retomo checkpoint Codex; R01 regresión de autoridad real, solo test; CI roja pendiente. Reservar app.ts para arreglo tras rojo, coordinar A19/A21. |
| 2026-12-10 | B01 | plano/b01-residuales-core-01-10 | MT03: rojo R01 demostrado (CI 48576276364); fix app.ts autoridad de identidad, verde pendiente; coordinar A19/A21. |
| 2026-12-10 | MT-00 | plano/integracion-oleada-1 | Integración acumulativa local completa; CI pendiente; #62/#63 excluidos. |
| 2026-12-10 | MT-01 | plano/b01-recuperacion-scope | MT-00 integrado; R16 rojo-verde 4/4 unitarios, mantenimiento por scope físico; CI pendiente. |
| 2026-12-10 | MT-01 | main | Integrado en `cf8ea544` con CI verde `48634470409`. |
| 2026-12-10 | MT-02 | plano/b01-rls-records | PR #62 reproducido 2/7. RLS 7/7 + 4 regresiones, MT-01 6/6. Supavisor de sesión identificado por Doppler. |
| 2026-12-10 | MT-02 | plano/b01-rls-records | Pendientes CI y rol efectivo de Supabase. Sin migración, activación ni despliegue. |
| 2026-12-10 | MT-02 | plano/b01-rls-records | #66 activa CI. PG17 verde en `57d01ac9`. Diagnóstico histórico Supabase 17.11 con BYPASSRLS. |
| 2026-12-10 | MT-02 | plano/b01-rls-records | Se verifica el heartbeat del worker, la rotación por catálogo y el aislamiento de la suspensión. |
| 2026-12-11 | reparto | plano/reparto-5-agentes | Lo pendiente (A y B, cierre incluido; sin jardinería) se reparte entre AG1–AG5 (07-REPARTO-5-AGENTES). Ramas de carril plano/ag1-autoridad … plano/ag5-superficies. |
| 2026-12-11 | MT-02 | main | CI de `761686a8` verde (unit, web, worker, integration, records-rls, release gate). Pendiente del founder (F9): verificar en Supabase rol efectivo, privilegios y políticas de `records`. |

| 2026-12-10 | Coordinación | plano/reparto-5-agentes | Founder autoriza integración directa certificada AG1–AG5; bitácora viva única, AG1 worker/service, F6 ElevenLabs, handoff Codex. |
| 2026-12-10 | MT-03 | plano/b01-resto | Worker R12 y control S23; rojo-verde local; no DB/RLS. Matriz B01 provisional, CI pendiente. |
| 2026-12-11 | AG2·A02 | plano/ag2-a02-encender-slow | Inicio desde d5cb375c; reserva runtime.ts chat y cognición V2; sin app.ts por ahora. Founder aprueba recuperar mecanismos cognitivos existentes en cinco macroturnos. |
| 2026-12-11 | AG2·A03 | plano/ag2-a03-recibos-memoria | Inicio acumulativo desde a819b89; founder solicita certificación integral al final; consumidor durable C3 en cognición V2, sin modificar schemas ni runtime empresarial. |
| 2026-12-11 | AG2 coordinación | plano/coordinacion-ag1-ag2-ag2 | Informe integral AG2 publicado: docs/plano/informes/COORDINACION-AG2-20261211.md, acbb3b1a. Pausa de nuevos cambios AG2 hasta revisión cruzada AG1 solicitada por founder. CI 1130/1131 rojas en consolidación autobiográfica; AG2 responsable. Solicita contrato canónico de recibos C3/C4 y reserva explícita learning/feedback; no modifica reparto ni ramas ajenas. |
| 2026-12-11 | AG2 propuesta independiente | plano/coordinacion-ag1-ag2-ag2 | 814e2dfc: PROPUESTA-INDEPENDIENTE-MACROTURNOS-AG2-AG1.md; 7 MR propios + 8 MR hipotéticos AG1; inventario anti-huérfanos obligatorio en main e historia. Pendiente contraste con propuesta independiente AG1 y revisión de AG3/4/5. Sin cambiar código ni reparto normativo. |
| 2026-12-11 | AG2 plan de ejecución | plano/coordinacion-ag1-ag2-ag2 | Founder revisó ambos planes y pide conservar recap 46 mecanismos, 13 skills, 7 MR. Plan AG2 publicado en 2810ccf0, docs/plano/informes/PLAN-EJECUCION-AG2-7-MACROTURNOS.md. Siguiente MR01: corregir CI roja y cerrar memoria/aprendizaje; respetar fronteras C2/C3/C4/C10. Sin cambios productivos ni redefinir otros carriles. |
| 2026-12-11 | AG3 MT01 | plano/ag3-mt01-recuperacion | Inicio desde main; reserva registry.ts y tests/capacidades propios. Recuperación C1; sin runner, app.ts ni despliegue. |
| 2026-12-11 | AG3 MT01 | plano/ag3-mt01-recuperacion | PS1 6a008b20 protege contratos C1; matriz 1e7e2791 (103 entradas documentales); CI 48781075662 en curso al consultar. Sin merge ni certificación; arqueología residual pendiente. MT02 podrá avanzar independientemente desde main. |
| 2026-12-11 | AG4 MT02 | plano/ag4-empresa | A11 PS1: diseño C9, reserva docs/plano/DEFINICION-EMPRESA.md y borrador contractual documental. MT01 A20 PS3 sigue abierto; consumidores fuera de zona requieren coordinación. F8 pendiente; sin cambios runtime ni publicación productiva. |
| 2026-12-11 | AG5·A15 | plano/ag5-a15-voz-recuperacion | Inicio candidato desde d5cb375c; recupero media-lifecycle y media-transport históricos y sus pruebas. Sin app.ts, proveedores ni activación F6; MT01/02 pendientes de ejecución. |
| 2026-12-11 | AG3 MT02 | plano/ag3-mt02-cobertura | Inicio desde main; reserva tests/capacidades de SOPs empresariales, sin tocar runtime. MT01 candidato independiente. |
| 2026-12-11 | AG4 F8 | plano/ag4-empresa | Founder aprueba C9 v1 (ampliable posteriormente). Reserva packages/domain/src/company-definition.ts y tests/contratos/company-definition.test.ts. PS2 autorizado; sin grants, publicación ni migración. |
| 2026-12-11 | AG5·B07 | plano/ag5-a15-voz-recuperacion | Incremento acumulativo MT04: panel contextual y presentación de frescura; sin activar escrituras ni editar contratos AG2. A15 aún no certificado. |
| 2026-12-11 | AG3 MT03 | plano/ag3-mt03-paquetes | Inicio C8 desde main; reserva capabilities/ y tests propios. Necesito de AG1 punto de montaje C7/runner para ejecutores C8, y AG4 publicación autorizada de bundle. Sin tocar app.ts ni runner. |
| 2026-12-11 | AG4 MT04 | plano/ag4-empresa | Reserva personas/activity.ts, resolver.ts, routes.ts y tests/core-13/persona-scope.test.ts. Recuperación selectiva CORE13 F25/F27/F28/F31; assignments/service.ts fuera de zona, solicita AG1 revisión de transiciones nativas. MT01/03 no certificados. |
| 2026-12-11 | AG5·B09 | plano/ag5-a15-voz-recuperacion | Segunda pasada: recuperación local Code por actor/tenant verificado y valla de sesión antes de dispatch diferido. Solo web Code, App y composición; sin bridge ni autoridad. |
| 2026-12-11 | AG4 MT05 | plano/ag4-empresa | Reserva scripts/lib/viva-domain-plan.ts, viva-owner-preflight.ts, agency-bootstrap.ts y tests/core-12 y tests/contratos propios. Recupera CORE12 pendiente y conecta preview C9 sin aplicar efectos. BuildApplier requiere aprobación nativa AG1; sin app.ts ni despliegue. |
| 2026-12-11 | AG3 MT04 | plano/ag3-mt04-verticales | B06 desde main. Adaptador C8 de lecturas cyber existentes en capabilities/, sin modificar hijo ni security-v2. Necesito de AG1 resolución confiable de identidad/delegación y claim C7. |
| 2026-12-11 | AG5·B10 | plano/ag5-a15-voz-recuperacion | Reserva diagnostic-session.ts y regresiones Observer: cancelación durante lectura de historial; sin activar F5. |
| 2026-12-11 | AG3 MT05 | plano/ag3-mt05-vm-skills | A09 desde main; adaptador de skills en capabilities/; sin activar Computer. Necesito de AG1 C7 claim y de AG5 resolución de sandbox e identidad, sin tocar Code. |
| 2026-12-11 | AG5·A15 | plano/ag5-a15-voz-recuperacion | Segunda pasada: reserva fast-adapter.ts y tests C13; cancelación durante drenaje de texto, sin modificar chat() ni proveedores. |
| 2026-12-11 | AG3 MT06 | plano/ag3-mt06-conectores | C8 de conectores: reutilizo clientes existentes, sin secretos/sondas externas. Coordino con campaign/external-infrastructure-readiness; AG1 mantiene montaje y autoridad. |
| 2026-12-11 | AG4 MT06 | plano/ag4-empresa | Reserva packages/domain/src/company-schedule.ts, personas/agenda.ts y tests/contratos/company-agenda.test.ts. Proyección pura de agenda a partir de C9 y parseCron existente; F2 pendiente, AG1 conserva dispatch, AG5 representación; sin scheduler nuevo. |
| 2026-12-11 | AG4 MT07 | plano/ag4-empresa | Reserva build-applier.ts y tests/contratos/build-applier-gate.test.ts: cierre mínimo fail-closed de ready_for_review y tenant divergente. Aprobación durable exacta y validación por kind pendientes de AG1; no habilitar publicación. |
| 2026-12-11 | AG5·A10 | plano/ag5-a15-voz-recuperacion | Reserva lector SSE y tests core-07: validar inicio/terminal correlacionados sin retirar V1 ni cablear superficies empresariales. |
| 2026-12-11 | AG4 cierre | plano/ag4-empresa | Founder mueve certificación a rama conjunta de cinco campañas con main. Reserva mínima A20 PS3 en db-tenant.ts (solo acceso company schema), business/graph.ts, form-builder.ts, workspace/generator.ts, admin-routes.ts (solo schema), build-applier.ts, agency-bootstrap.ts y test propio. Clave física tenant:tenant compatible con RLS, sin migración legacy F3. Revisar solapes en convergencia. |
| 2026-12-11 | AG5 convergencia | plano/convergencia-5-agentes | Entrega 3687049b comparada con 86c8963e, sin diferencias en los 19 archivos del candidato. Reservo media-lifecycle.ts y test propio para fence de cancelación tras revalidación; AG2/AG4: confirmar mapping agentId/roleId a persona publicada antes de pasar prepared.personaId al Fast. Sin F6 ni app.ts. |
