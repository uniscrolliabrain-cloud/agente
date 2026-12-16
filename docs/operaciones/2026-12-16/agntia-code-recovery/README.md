# Agntia Code — recuperación gobernada

Baseline: 410be41a962fd566844ac7ff350326c4a1e6c5fe. PR #141 (draft).

Mandato: conservar la retirada de /api/code (de079fd1), restaurar workspace sobre conversación canónica y recuperar selectivamente patrimonio sin duplicar autoridades.

## Circuito observado
- App / visual-composition / CodeApp → ChatPanel → chat.send (conversación canónica).
- ChatPanelUX también ofrece delegación humana explícita mediante /api/agent/code-work → AgentService.delegateCodeWork → tarea SOP normal. No confundir esta acción con inferencia Slow.
- AgentService resuelve SOP activo con code_run y rol activo. Requiere checkout explícito o CODE_WORK_DEFAULT_CHECKOUT. La UI actual no selecciona checkout.
- app.ts monta HttpCodeBridge únicamente con CODE_RUN_ENABLED=1 y CODE_BRIDGE_TOKEN. No se verificaron valores de producción.
- listCodeWork y CodeWorkReader proyectan registros por tenant y actor; UI permite responder solicitud estructurada.

## Gate por tenant
Founder y Maitreya: verificar individualmente sesión real, SOP/rol activo autorizado, checkout permitido, bridge operativo, tarea, recibo y presentación. No conceder acceso global ni activar proxy antiguo. Estado: NO CERTIFICADO.

## Patrimonio arqueológico
409 ramas enumeradas, 22 comparadas. campaign/code-implementation (7fcdbabe, 104 commits divergentes): campañas/macroturnos, modelos por thread, ledger de uso, onboarding, sandbox, inventario. code-pmv/rama-por-encargo: work-branch. campaign/agntia-code-sandbox: contrato. campaign/code-shared-attachments y campaign/code-ux-redesign: contrastar por contenido, no importar a ciegas.

CI iniciado mediante PR #141; sin merge ni despliegue. Recuperación histórica pendiente de verificar equivalencia y compatibilidad.

## MT07
Recuperado code-campaign-store.ts desde 7fcdbabe. Diferente de code/campaign.ts (lector de archivos de campaña, no almacén). Añadida comprobación assignedBy al vincular tareas. Conserva CAS, idempotencia y ausencia de autoridad ejecutora. Todavía sin rutas ni UI; pendiente pruebas y conexión a admisión canónica.

## MT15 — bloqueo de lanzamiento por identidad Git
Se ha comprobado el patrimonio de code-pmv/rama-por-encargo (a9b27b41): prepareWorkBranch crea una rama por tarea desde origin/main y rechaza checkout sucio. No satisface por sí solo el contrato de campaña (repositoryId, branch, expectedHead). No habilitar un botón de lanzamiento de macroturno que pueda ejecutar contra otro checkout o revisión. Recuperar la preparación y adaptar el puerto del bridge con comprobación efectiva de identidad de repositorio, rama y HEAD antes del dispatch; mantener autorización y recibos del runtime. La atribución organizativa existente no equivale a ese control.
