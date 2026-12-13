# AG5-MARCA — registro de instalación efectiva

Mandato rectificado 2026-12-13: instalación real, sin expansión funcional.
Base observada: main, biopsia-33-convergencia y repo-hijo en 253b17a728069f338f203e0df7801ca4f4e54772.

## Trabajo recuperado
Hijo: faca5423 (integridad), bf97cf0f (gate), e48dacb4 y 64093c9c (compilador y export), 3e40a820 (tests).
Padre: 66adf37d (integridad), 5255b2c9 (C8), ffbe787f (tests), 74316c44 y 6c850f7f (vertical), 53ca3825 (fuente), 1fcaa775 (handoff), 918f0d72 (hash y receipt), 27229141 (tests).
Handoff anterior: https://github.com/uniscrolliabrain-cloud/agente/blob/campaign/install-ag5-branding/docs/operations/AG5-BRANDING-HANDOFF.md

## Evidencia nueva
PR hijo https://github.com/uniscrolliabrain-cloud/agntia-branding/pull/3 abierto como borrador para activar CI existente. No merge. No evidencia aún de CI ni instalación.
Bootstrap real localizado en apps/server/src/engine/service.ts: bootstrapCapabilities, buildToolExecutors y CapabilityRunner comparten registry y mapa. La instalación debe incorporarse allí sin alterar autorización. La dependencia binaria y lockfile aún no están materializados. El lector tipado de identidad aprobada no está montado. No DONE.
