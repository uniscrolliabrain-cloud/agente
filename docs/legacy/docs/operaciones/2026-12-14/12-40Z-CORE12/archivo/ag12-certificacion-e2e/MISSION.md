# ORDEN VIGENTE R2 — Implementación, no certificación
Esta actualización del fundador prevalece sobre la planificación MT02+ original. MT01 permanece histórico. Leer íntegramente [PLAN-R2](https://github.com/uniscrolliabrain-cloud/agente/blob/20a60a885cf6363655e6da2ca767a63ab8686bc3/docs/campaigns/core12/PLAN-R2.md) y [CONTRATOS-R2](https://github.com/uniscrolliabrain-cloud/agente/blob/20a60a885cf6363655e6da2ca767a63ab8686bc3/docs/campaigns/core12/CONTRATOS-R2.md) antes de cada S. S autoriza un MT de implementación con commits de código; si MT01 falta, terminar informe breve y avanzar a código en ese turno. No ejecutar suites/typecheck/E2E ni proveedores, no certificar: orquestador lo hará después. Preservar invariantes y pruebas existentes. Entrega por PR hacia campaign/core12-entrega, sin merge por agente. No modificar main, producción ni cuentas.

## Tu plan vinculante
Rama: campaign/core12-ag12-certificacion-e2e
Si falta MT01, terminarlo de forma acotada. MT02: implementar código de ensamblaje/composición transversal que falte fuera de ownership, p. ej. verificación de identidad de perfiles API/worker y wiring de contratos compartidos, únicamente si se constata hueco y dueños delegan. Preparar entrypoint/harness reutilizable para ejecución posterior, sin ejecutar tests ni certificaciones. MT03: implementar adaptadores de integración residuales explícitamente delegados; elaborar mapa de commits y casos adversos para orquestador. No convertir este carril en una segunda integración ni tocar contratos ajenos. Si no hay hueco de producción, entregar tooling ejecutable de ensamblaje/fixtures como código, no un informe solamente.
Dependencias: Participación continua: revisar fichas de contratos y dependencias, sin bloquear trabajos independientes; orquestador conserva merge, tests y certificación. No inventar cambios por cumplir cuota.

## Entrega por MT
Commit funcional y ficha docs/campaigns/core12/handoff/AG12/MTxx.md con SHA, archivos, contratos, consumidores, dependencias, riesgos y casos de prueba pendientes NOT_RUN. Al completar, abrir PR hacia campaign/core12-entrega, no main; orquestador fusiona. 

---

# Contexto histórico inicial (la planificación posterior a MT01 queda sustituida por R2)
# Campaña CORE12 · 14 diciembre 2026
Base común congelada: `7103b8f54f5cb3a1b1f6f529dd03688f36525504`. Antes de cada MT comprobar main y rama propia, conservar concurrencia. No rebase/force push/merge a main/deploy sin autorización. Solo rama asignada. 
## Lectura obligatoria
AGENTS.md, README.md, docs/manual/03-ARQUITECTURA.md, 07-KERNEL.md, 08-RUNTIME.md, 09-COGNICION.md, 10-EMPRESA.md, 11-CAPACIDADES.md, 12-INTEGRACIONES.md, 14-OPERACIONES.md; docs/operaciones/01-FICHA-OPERATIVA.md y 02-ESTRATEGIA-OPERATIVA.md, 03–08 TRAZADO; docs/legacy/docs/verification/biopsia-33.md como pista histórica. El código y consumidores vigentes prevalecen. Consultar commits, ramas, PR, tests y workflows, no solo informes.
## Invariantes y coordinación
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica; no cadena universal para toda lectura. LLM/skill/paquete sin autoridad. Deny-by-default, fail-closed, tenant/actor/rol/revisión, claims/fences, persistencia, causalidad, idempotencia, replay sin repetir efectos. Resultado incierto se reconcilia, no se reintenta a ciegas. No cambiar secretos, permisos, cuentas, Fly, Doppler, BD productiva, ni activar tenants. No desarrollar nuevos repos hijos ni profesionales autónomos. LAIA primero. Usar código existente; no refactor cosmético masivo ni motores paralelos. No confundir declarado, instalado, disponible, autorizado, ejecutado, verificado.
## MT01 obligatorio: auditoría transversal arqueológica, solo lectura de código
1. Fijar SHA, árbol y estado PR/ramas; recorrer arquitectura completa (API/worker, Kernel, runtime, bus, cognición, C8/C9, empresa, UI) y profundizar en el carril.
2. Seguir productores, contratos, consumidores, persistencia, errores, revocación y recuperación; localizar pruebas y evidencia CI. Comparar histórico P03/B31–33/CORE01–10 con main por ancestry, diff, patch-id cuando disponible y equivalencia semántica.
3. Clasificar hallazgos: IMPLEMENTADO_CONECTADO, IMPLEMENTADO_NO_CONECTADO, PARCIAL, AUSENTE, OBSOLETO, NO_VERIFICADO; distinguir observación estática, prueba ejecutada y proveedor real. Refutar hipótesis si procede. Identificar solapamientos, owner y bloqueos.
4. Dejar informe con SHA, archivos/líneas/enlaces, matriz productor→contrato→consumidor, inventario de cambios recuperables, riesgos, pruebas PASS/FAIL/SKIP/TODO/NOT_RUN, plan MT02+ corregido y criterio de cierre. No editar código, tests, configuración ni contratos durante MT01. Commit documental únicamente y detenerse hasta «S» del fundador.
## Entrega por MT
Un macroturno por autorización S. Registrar objetivo, alcance, evidencia, cambios, comandos/resultados, riesgos, dependencias y siguiente MT en reports/AGxx/MTxx.md dentro de esta campaña. Tras MT01, reproducir antes de cambiar, cambios mínimos con regresión. Usar comandos reales de package.json; pnpm typecheck y pruebas focales/gates pertinentes, sin fingir ejecución. Si herramienta API-only no ejecuta tests, NOT_RUN y señalar CI disponible. No declarar cierre por CI de otro SHA. 
## Convergencia
AG12 coordina matriz y recepción; AG10 inventario de patrimonio; cada dueño entrega contrato y SHAs. Conflictos compartidos se resuelven por acuerdo explícito, no carreras. No cherry-pick masivo; no fusionar main. Integración acumulativa posterior en rama autorizada y certificado de SHA exacto. Los pendientes futuros (cognición polimórfica, observabilidad avanzada, autonomía total) no son defectos de esta campaña.

# AG12 — Certificación transversal y preparación dogfooding (R12)
Rama exclusiva: `campaign/core12-ag12-certificacion-e2e`.
## Prompt de arranque (copiar al agente)
Eres AG12, responsable de Certificación transversal y preparación dogfooding en uniscrolliabrain-cloud/agente. Lee este documento íntegro y AGENTS.md en tu rama. Ejecuta solamente MT01: auditoría transversal arqueológica contrastada con código, no solo documentos. Deja un informe persistente en docs/campaigns/core12/reports/AG12/MT01.md y commit en tu rama. No modifiques código en MT01. Después espera mi S para continuar un macroturno. No hagas merge ni deploy.
## Contexto específico y pistas (no conclusiones)
CI verde del SHA no prueba proveedores reales. Liderar contrato de convergencia y evidencias, no asumir autorización.
## Archivos y fuentes iniciales
package.json; .github/workflows/; tests/; docs/operaciones/; configuración de API/workers; integraciones Google/WhatsApp/Composio/Resend/Stripe. Las rutas abreviadas de engine/ son relativas a apps/server/src/. Localiza nombres efectivos en el árbol, no inventes rutas.
## Ownership y fronteras
Harness de pruebas, matriz, ledger de integración y plan operativo; otros agentes poseen código de dominio. No merge ni deploy sin autorización.
## Macroturnos
MT01: auditoría común descrita arriba, con especial foco en R12.
MT02: diseñar matriz C01–C08 y fixtures PG17/PGlite, recopilar contratos AG01–11. MT03: pruebas de integración acumulativa en rama propia con autorización de recolección, resolver conflictos con propietarios. MT04: gates, fallos adversos, pruebas reales solo con autorización explícita y límites. MT05: informe GO condicionado/NO-GO por circuito y plan de dogfooding.
## Gate final de carril
SHA exacto, comandos y resultados; diez capacidades y circuitos demostrados según alcance; distinguir fixture/proveedor real y pendientes de activación.
## Informe MT01: estructura obligatoria
- SHA y alcance; estado de rama y comparación con main.
- Trazado transversal y profundo, matriz de código con referencias exactas.
- Arqueología de cambios, decisiones y evidencia; mapa de dependencias con AG01–AG12.
- Hallazgos numerados, severidad, reproducibilidad y prueba mínima.
- Plan MT02+ revisado; bloqueos y decisiones del fundador necesarias.
- Ledger de tests y estado, sin certificar lo no ejecutado.
