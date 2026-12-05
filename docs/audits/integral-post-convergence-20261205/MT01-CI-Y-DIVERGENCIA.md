# MT01 — CI y divergencia UX
Base a2c43e1954c855fc597876d7064d533bda40239f. Protocolo README releído.

## Hallazgos
- A05 P2: `.github/workflows/ci.yml`, job release-gate: `needs: [unit, worker]` omite web e integration. El gate puede finalizar satisfactoriamente antes de esos jobs o aunque fallen; no demuestra que el despliegue ignore sus resultados. Reproducción estática: revisar DAG. Propuesta: incluir web e integration y verificar dependencias del workflow de publicación. NOT_RUN.
- A06 P2: job integration y release-gate tienen `if: github.ref == 'refs/heads/main'`; los PR no ejecutan estos jobs. Riesgo de detectar regresiones de integración después del merge; revisar protección de ramas y añadir gate premerge aislado. NOT_RUN.
- A07: CI exige lockfile, typecheck, pruebas, siete auditorías y smoke. No hay continue-on-error en esos pasos. Verificar scripts reales y logs antes de certificar.
- A08: compare main...campaign/code-ux-redesign devuelve 29 rutas: CodeApp.tsx, CodeTransport.ts, componentes BuildWorkspace, CodeBrand, CodeChatShell, CodeComposer, CodeMessage, CodePermissions, LearningWorkspace, PublishWorkspace, QualityWorkspace, TechnicalWorkspace, WorkspacePrimitives; useCodePreview.ts; code-shell.css y workspace-system.css; UX-HANDOFF y cinco auditorías; docs/ux/HANDOFF-45-50 y campañas UX-45 a UX-50. Comparación es desde merge-base, no prueba ausencia en main. Intento de cotejo de blobs agotó límite de llamadas; sin resultado verificable. Reintentar en lotes pequeños.

## Checkpoint
MT01 abierto. Siguiente: cotejo SHA/contenido de 29 rutas en lotes, inspección de scripts package.json y publicación, inventario completo de ramas y merges. No se ejecutaron tests ni se modificó código productivo. No declarar GO.