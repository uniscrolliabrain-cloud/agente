# Contexto y alcance

Fuente normativa: AGENTS.md, docs/agent-context/{README,ESTADO,LECCIONES,MAPA-WIRING,MODOS}.md, docs/plano/{00-PLANO-CONCEPTO-FINAL,01-CONTEXTO-TRANSVERSAL,04-CONTRATOS-COMPARTIDOS}.md. El inventario lo_que_falta.md (1322 líneas al corte 5faa5def2d0dccd7d27ea5558933ef30a1598586) es un backlog, no evidencia de que cada defecto siga abierto. Los cinco carriles anteriores están integrados en main 0ae5bcff, informes AG1-CIERRE-01/02, HANDOFF-AG2-CONVERGENCIA, LEDGER-AG3, AG4-MT07-HANDOFF, LEDGER-AG5, B01, A19/A20/A21 y MT-02 preservados. Antes de tocar un mecanismo verificar símbolo, consumidor, versión, tests y historia; no rehacer piezas ya presentes.

AgntiaPro es una empresa que se programa hablando. Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica. Un solo PDP, store por empresa, bus, runner, scheduler y registro. Identidad desde sesión, aislamiento, deny-by-default, aprobación exacta, recibos honestos y trazabilidad causal. C1–C11 son contratos compartidos; las seis piezas del nuevo kernel son genéricas y sin dominio. TypeScript/Node22/pnpm, React/Vite, Supabase PostgreSQL17; PGlite para tests, PG17 y pgvector real donde corresponda. Tres empresas de prueba: agntia, agntia-iadev, agntia-sevende.

## Fuera de alcance
- Claude Code: kernel K1–K6 según rama plano/diseno-nucleo-autoridad en e94a6099: contratos v2, regla review, puerta, intérprete de procedimientos y paquete base (17 herramientas), paquete Google y ActionService genérico, circuito kernel. Incluye registro/runner y vallas reservados; no alterar sin acuerdo escrito. Los cinco agentes consumen su entrega, preparan tests y adaptadores externos a su frontera; no construyen alternativas.
- Composio, conexiones/OAuth/credenciales, sondas, proveedores externos y pantallas de conexión: campaña external-infrastructure-readiness / responsables externos. Usar puertos existentes y fixtures, sin abrir conexiones ni realizar efectos. La integración de voz se prueba localmente; F6 queda externa. No tocar Fly, Doppler, Supabase producción ni secrets.
- Campaña de 100 SOPs: otros agentes. Sí terminar los 35 SOPs existentes y las capacidades ya preparadas, sin desarrollar BA-xxx. Repos hijos: no editar; consumir paquetes versionados y ya autorizados, no activar nuevos sin F12.
- AutoWeb/WebStudio y Carla: campañas independientes ya existentes; se preservan y se anota su dependencia, no se absorben (decisión organizativa para evitar duplicar responsables). Dogfooding de las tres empresas sí, con fixtures y sin efectos reales.
- Jardinería destructiva J00–J19/A22, retirada V1 y migración real F3/F4 quedan después de equivalencia y autorización. Se admite inventario de sustituciones y limpieza local no destructiva, no borrar ramas ni mecanismos históricos.

## Decisiones
F8 C9 v1 aprobada. F2/F10 autonomía/principal de sistema se consume de Claude/founder; sin decisión, fail closed. F3/F4/F5/F6/F7/F9/F11/F12 no se presuponen; propietario y bloqueo en bitácora. No aprobar activación de producción por esta campaña. El scope de ejecución de esta campaña sustituye la antigua integración directa de los cinco agentes, no sus invariantes.

## Revisión 2 — 2026-12-12
Leer [UPDATE-KERNEL.md](UPDATE-KERNEL.md), vinculante. C4/C5, procedure v2, task operation, package-tools y puente Slow presentes. No reconstruir. Conservar 35 MT, ledgers y reservas. K-REV01 listado pendiente, Claude dueño. Distinguir admisión de efecto confirmado; riesgos K-REC02/03/K-SEC04/K-C8-05 requieren pruebas. No activar producción.
