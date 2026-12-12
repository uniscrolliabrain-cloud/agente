# Contexto común y mandato del founder

## Objetivo
Determinar qué existe, funciona, falta, sobra o necesita reparación en el código acumulado, no solamente en commits recientes ni ledgers. AgntiaPro es una aplicación empresarial agéntica; su arquitectura aprobada conserva Slow propone → Kernel autoriza → Runtime ejecuta → Fast comunica, con cognición, conocimiento, empresa, capacidades, SOPs, profesionales, observabilidad y superficies. El founder quiere usar el sistema de forma mecánica mediante SOPs, instalar capacidades necesarias para el primer mes y corregir las carencias al encontrarlas. Las intervenciones temporales de LLM externos no conceden autoridad ni son prueba de ejecución nativa. No reducir el proyecto ni proponer verticales como sustituto del diseño.

## Referencia congelada
- Código objetivo: `b8e366d4e5c3d3045fd20a52e8827bd1f02b19b2`, candidato de `plano/convergencia-p03-final`, acumulado AG1–AG4 y campañas anteriores. AG5 interfaces generativas aplazado por founder: no traer su rama ni diseñar nuevas superficies generativas.
- Base histórica main: `c80ec7f23141e13dc2391158fa5b9933b86e966b`. La convergencia no está certificada: CI 49034695776 reportó failure al preparar la campaña. No presentar esto como main productivo ni asumir que todo el código reciente está integrado.
- Fuente de orientación: `lo_que_falta.md` del 11 de diciembre y docs/plano/cierre-final-202612/, docs/plano/convergencia-5-agentes/, decisiones del founder, contratos y tests existentes. Son pistas, no verdad absoluta. No marcar pendiente por aparecer en inventario antiguo. No marcar cerrado por commit, ledger o test mock.
- Diseño original: kernel mínimo extensible por datos; primitiva 1-2-3; autoridad deny-by-default, fail-closed, tenant/actor/rol, aprobación exacta, efectos y recibos. Verificar documentos y código vigentes; no inventar axiomas ni expandir siglas dudosas.

## Prioridades de diagnóstico
Identificar mínimo residual del core para operar: Slow, JEV, memorias, autoridad, aprobación, runtime, jobs, SOPs y datos empresariales. Distinguirlo de capacidades del primer mes, configuración de Google/WhatsApp/Composio, integración de hijos, UX futura y certificación posterior. Observabilidad profunda de cada mecanismo, no solo el aspecto 30. El cuaderno digital Mi Empresa debe poder convertirse en datos y alimentar los consumidores apropiados; no asumir que sus cambios externos al SHA están presentes. No ejecutar efectos reales.

## Alcance
Monorepo completo: apps/server, apps/web, apps/ui-lab, apps/worker, apps/computer, packages, tests, scripts, workflows, configuración, contratos y documentación normativa. Cada biopsia cubre las fronteras de su dominio, incluidos código y consumidores fuera de su carpeta. Repos hijos: estudiar bindings en el padre; si falta acceso o revisión de un hijo, registrar dependencia externa. No tocar secretos, proveedores, producción ni desplegar. No certificar la totalidad a partir de treinta informes: los informes servirán para diseñar reparación, refactorización, jardinería y certificación posterior.
