# Entrada ejecutable

Leer ../00-MANDATO.md, ../CONTEXT.md, ../SOURCES.md, ../../../SOP_CODE_AGENTS.md, MANIFEST.md y STATE.md. Comprobar autorización, HEAD, herramientas y trabajo concurrente. Esta rama es control documental; los checkouts de pruebas son aislados. No empezar por merge. Si estás retomando, verificar último report y SHA, seguir next_node de STATE. Si no hay estado previo, abrir phases/C00.md. No pedir «sigue» tras cada nodo; recorrer los independientes hasta barrera real. Si no hay terminal, producir únicamente evidencia estática y registrar NOT_RUN. Si una fuente cambió, volver a C00 con delta.

Antes de C00, leer revisión de alcance en ../00-MANDATO.md. **CODE_READ_ONLY:** campaign/code y sus hijos son fuentes móviles de consulta, no miembros del candidato. No instalar, compilar, ejecutar tests de CODE, modificar, aplicar patches, merge, rebase ni incorporar sus deltas. Solo leer contratos y documentar incompatibilidades futuras. La certificación del resto no espera a CODE; registrar DEFERRED_CODE y recertificar las fronteras afectadas después de autorización y freeze. Detener antes de C08 hasta aprobar paquete C07.

Leer [TRANS-PRESERVATION](TRANS-PRESERVATION.md) y [CARTOGRAPHY](CARTOGRAPHY.md) antes de C00. El siguiente paso debe seguir STATE.md y los gates efectivos.

Leer [SEAMS](SEAMS.md) y [TEST-ROUTES](TEST-ROUTES.md) antes de C01. El ledger [SEAM-TESTS](reports/SEAM-TESTS.md) es destino persistente de resultados.

Entrada definitiva de lanzamiento: [LAUNCH.md](LAUNCH.md). Leer [DESIGN-REVIEW.md](DESIGN-REVIEW.md) para criterios de precedencia y estados. Mandato y revisión final prevalecen frente a textos históricos; si una discrepancia no está resuelta, registrar bloqueo específico.
