# AG5-MARCA — registro de instalación efectiva

Mandato rectificado 2026-12-13: instalación real, sin expansión funcional.
Base observada: main, biopsia-33-convergencia y repo-hijo en 253b17a728069f338f203e0df7801ca4f4e54772.

## Trabajo recuperado
Hijo: faca5423 (integridad), bf97cf0f (gate), e48dacb4 y 64093c9c (compilador y export), 3e40a820 (tests).
Padre: 66adf37d (integridad), 5255b2c9 (C8), ffbe787f (tests), 74316c44 y 6c850f7f (vertical), 53ca3825 (fuente), 1fcaa775 (handoff), 918f0d72 (hash y receipt), 27229141 (tests).
Handoff anterior: https://github.com/uniscrolliabrain-cloud/agente/blob/befeaf4b3af4a87dc5ca76098c065807038ee6e0/docs/operations/AG5-BRANDING-HANDOFF.md

## Evidencia nueva
PR hijo https://github.com/uniscrolliabrain-cloud/agntia-branding/pull/3 abierto como borrador para activar CI existente. No merge. No evidencia aún de CI ni instalación.
Bootstrap real localizado en apps/server/src/engine/service.ts: bootstrapCapabilities, buildToolExecutors y CapabilityRunner comparten registry y mapa. La instalación debe incorporarse allí sin alterar autorización. La dependencia binaria y lockfile aún no están materializados. El lector tipado de identidad aprobada no está montado. No DONE.

## Alineación con patrón común
Leídos 00-PATRON-INSTALACION y handoff/AG05-marca. Tests incorporados al gate canónico: 7ea8330c y befeaf4b. No tocar app.ts, service.ts ni index.ts. Pendiente montaje común AG1.
CI hijo verde: https://github.com/uniscrolliabrain-cloud/agntia-branding/actions/runs/49115883669 . Artefacto 16676389993, ZIP 79475 bytes, SHA256 9acb797b1011696bbe3431316f8248c22fa6fa9108069e00ac4caa73b44c60f7, contrastado con bytes descargados. Siete tarballs y manifest presentes. No se ha transferido a vendor ni generado lockfile. No instalación efectiva. El entorno local no tiene pnpm; el conector requiere transferir blobs base64 y no acepta referencias de archivo directamente. No DONE.
