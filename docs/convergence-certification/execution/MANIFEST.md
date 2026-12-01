# Grafo y navegación

Cada fase contiene tres microturnos mínimos (investigación/ejecución/report) y su report precreado. Dependencias fuertes indicadas; C04 y C06 pueden avanzar en paralelo tras C01; C05 depende C02/C04; fan-in C07. No confundir gate de completitud del report con PASS funcional. Un report con FAIL puede alimentar diagnóstico, pero no certificar dependencia crítica. Supervisor registra excepción y ruta segura. Todos los destinos se encuentran en esta rama.

| ID | Dependencias | Instrucción | Report |
|---|---|---|---|
| C00 | ninguna | [Freeze y adquisición de contexto](phases/C00.md) | [C00](reports/C00.md) |
| C01 | C00 | [Mapa de dependencias y propiedad](phases/C01.md) | [C01](reports/C01.md) |
| C02 | C01 | [Trans y Cognition V2](phases/C02.md) | [C02](reports/C02.md) |
| C03 | C01, C02 | [VIVA W0–W7](phases/C03.md) | [C03](reports/C03.md) |
| C04 | C01 | [FRACTAL y representación](phases/C04.md) | [C04](reports/C04.md) |
| C05 | C02, C04 | [AGNTES G01–G49](phases/C05.md) | [C05](reports/C05.md) |
| C06 | C01 | [CODE y verticales](phases/C06.md) | [C06](reports/C06.md) |
| C07 | C02, C03, C04, C05; C06 informativo | [Diseño de convergencia](phases/C07.md) | [C07](reports/C07.md) |
| C08 | C07 | [Integración controlada](phases/C08.md) | [C08](reports/C08.md) |
| C09 | C08 | [Testing integral](phases/C09.md) | [C09](reports/C09.md) |
| C10 | C09 | [Hardening y reauditoría](phases/C10.md) | [C10](reports/C10.md) |
| C11 | C10 | [Certificación final y handoff](phases/C11.md) | [C11](reports/C11.md) |

[Diagnóstico](diagnosis/REVIEW.md) · [Simulación](simulation/PATCHSETS.md) · [Gate](gates/GATE.md) · [Calendario y report](REPORTING.md) · [Evidencia](evidence/README.md) · [Handoff](handoff/FINAL.md). 

## Revisión de dependencias
C06 es una dependencia informativa no bloqueante: report PARTIAL/DEFERRED_CODE válido si documenta límites; jamás condición de integración de CODE. C11 certifica únicamente alcance sin CODE, sin dogfooding real.

[Recuperación del patrimonio TRANS](TRANS-PRESERVATION.md) y [cartografía transversal](CARTOGRAPHY.md) son entradas obligatorias C01/C02/C07. La primera ronda termina en R05 antes de C08 salvo autorización expresa del paquete concreto.

[Fronteras S00–S07](SEAMS.md) · [Rutas T00–T07](TEST-ROUTES.md) · [Ledger de pruebas](reports/SEAM-TESTS.md). C02–C05 consumen las rutas focales; C07 reconcilia S00–S07 y matriz; C09–C10 ejecutan candidato y recertifican. R05 es barrera de autorización de cambios.
