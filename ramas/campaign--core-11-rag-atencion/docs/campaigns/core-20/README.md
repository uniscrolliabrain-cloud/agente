# Campaña core-20 — terminación del core por aspectos

Una rama por aspecto de la auditoría [`audit/product-completion-20`](https://github.com/uniscrolliabrain-cloud/agente/tree/4a902d45cc6f58dd5fecdc34c3a7902a66cb1bfe/docs/audit-product-completion-20).
CORE-01–10 se integraron en `main` por decisión del founder (07c23689); certificación independiente pendiente. Las siguientes ramas se construyen sobre la base convergente y no se fusionan automáticamente.

## Ramas

| Aspecto | Rama | Estado |
|---|---|---|
| 01 Kernel, invariantes, autoridad y gobierno | `campaign/core-01-kernel-autoridad` | terminado: 10/10 patchsets ([informe](01-kernel-autoridad.md)) |
| 02 Identidad, multitenancy y aislamiento | `campaign/core-02-identidad` (sobre core-01) | 4 patchsets (P0 A parcial, B, C, D); E/F/G pendientes ([informe](02-identidad-aislamiento.md)) |
| 03 Runtime determinista y ejecución durable | `campaign/core-03-runtime` (sobre core-02) | 4 patchsets (R02, R05, R06, R08, R10, R11, R21); P0 B y residuales pendientes ([informe](03-runtime-durable.md)) |
| 04 Capacidades, contratos y registro | `campaign/core-04-capacidades` (sobre core-03) | 4 patchsets (C02, C03, C06, C14, C16); P0 C/D y residuales pendientes ([informe](04-capacidades.md)) |
| 05 Procedimientos, SOPs y flujos | `campaign/core-05-sops` (sobre core-04) | 6 patchsets (S11, S17–S19, S27–S29, S31–S33, S35); P0 B, S10, S21/S22, S30 y residuales pendientes ([informe](05-sops.md)) |
| 06 Cognición Slow | `campaign/core-06-cognicion` (sobre core-05) | 3 patchsets, 4 hallazgos; validación ejecutable pendiente ([informe](06-cognicion.md)) |
| 07 Fast y conversación LAIA | `campaign/core-07-fast` (sobre core-06) | 4 patchsets parciales, validación pendiente ([informe](07-fast.md)) |
| 08 Bus y eventos | `campaign/core-08-eventos` (sobre core-07) | 3 patchsets parciales, validación pendiente ([informe](08-eventos.md)) |
| 09 Cinco memorias | `campaign/core-09-memorias` (sobre convergencia 01–08) | 4 correcciones parciales, pruebas pendientes ([informe](09-memorias.md)) |
| 10 Ontología y verificación | `campaign/core-10-ontologia` | 4 correcciones parciales, pruebas pendientes ([informe](10-ontologia.md)) |
| 11 Atención, RAG y ensamblaje contextual | `campaign/core-11-rag-atencion` (sobre main convergente) | 6 patchsets focales, validación pendiente ([informe](11-rag-atencion.md)) |
| 12–20 | `campaign/core-NN-<tema>` | pendiente |

## Método por aspecto

1. **Verificar**: cada hallazgo del informe de auditoría se comprueba en el código antes de tocarlo. Un hallazgo inexacto se anota y no se "arregla".
2. **Test primero**: cada patchset trae un test que falla con el código anterior y pasa con el nuevo (se comprueba revirtiendo el cambio).
3. **Implementar**: cambio localizado sobre los mecanismos existentes; sin segundo motor de permisos, cola ni almacén.
4. **Regresión**: typecheck completo y suites de los consumidores afectados en cada patchset; suite completa al tocar `app.ts` o fronteras de efecto.
5. **Refactor**: biome limpio en los ficheros nuevos; sin aumentar la deuda de lint en los modificados.
6. **Certificar**: suite completa, suite Cognition V2, typecheck y este informe con evidencia, residuales y dependencias.

Un commit por patchset con el identificador `Campaign core-20 aspect NN, PS-XX`.

## Notas de entorno

- `pnpm test:cognition-v2` usa `--test-isolation=none`, que Node 22.23 no admite. En local se ejecuta como `node --import tsx --import ./tests/setup.ts --test --test-force-exit --test-timeout=90000 tests/cognition-v2-*.test.ts`.
- Ocho tests VIVA/FRACTAL (`viva-c10-reconciliation`, `viva-fractal-catalog`, `viva-representation-inventory`) leen blobs históricos de git y necesitan un clon completo (`fetch-depth: 0`, como en CI). Con un clon parcial fallan por entorno, no por código.

## Convergencia 01–10
Candidato integrado sobre main 1908a9bb, con reconciliación de CORE-06–10 y corrección de SQL. Véase [CONVERGENCIA-01-10.md](CONVERGENCIA-01-10.md). Promovido a main en 07c23689; certificación ejecutable pendiente.
