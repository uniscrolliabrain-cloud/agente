# MT01 — Reconciliación CODE lote 02
Base a2c43e1954c855fc597876d7064d533bda40239f. Fuente campaign/code-ux-redesign. README y checkpoint anterior releídos.
## Cotejo
Ruta apps/web/src/workspaces/code-v1/components/.
- BuildWorkspace.tsx base 6e9b2711f6cb6dded26c3bb7adf447ba3f02a213 fuente 79d40d97eb0518a2aa8fd7a671f89b9f00b0da40. Líneas 2,4,15–18: añade split, estados vacíos, timeline; conserva proyectos, chats, agente y etiquetas sintéticas.
- TechnicalWorkspace.tsx base 491e30cb000b469c7625534fa935aee54b9611de fuente f2f41a80181899e912a410cab520dd50b691e708. Líneas 4,20: split de repositorios; editor, terminal, ramas y revisiones preservados.
- PublishWorkspace.tsx idéntico 3921aee5d2a6cc9f965d775f9d96b6eba2be6677.
- QualityWorkspace.tsx idéntico 33cbd37b6730bb9ecdbb55a7275c5f23e4ac7675.
- LearningWorkspace.tsx idéntico bf4eeb42d45bc5b82f5c3b4c42f0f1c9523d641d.
## A11 refinamiento
Cinco familias existen. Pérdida de montaje en CodeChatShell confirmada estáticamente, alcance global no confirmado. App.tsx no contiene referencias directas buscadas; rastreo de imports indirectos pendiente. Build y Technical son simulaciones explícitas: no confundir pérdida de navegación con pérdida de ejecución real. No reintroducir demos como capacidades operativas.
## A12 deuda funcional, no regresión atribuida
TechnicalWorkspace líneas 18–23: terminal solo guarda comandos en estado local, editor sintetiza contenido, repositorios sin conexión, PR sin registros. BuildWorkspace líneas 14–18: proyecto nuevo deshabilitado, historial sintético. Reproducción propuesta: montar vista y verificar ausencia de efectos externos; NOT_RUN. Para MT08/09, conectar contratos reales bajo autorización o mantener etiquetas demo.
## CI
package.json confirma scripts gate, verify:slice, test:code-pmv, test:cognition-v2 y test:computer separados. Revisar invocación efectiva en workflows; existencia no implica ejecución.
## Checkpoint
13/29 rutas cotejadas, 16 pendientes. MT01 abierto. Siguiente: CodeBrand, CodeMessage, code-shell.css y documentos; rastreo de montaje indirecto y scripts de certificación. Sin cambios productivos ni pruebas ejecutadas.