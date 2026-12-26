# AG01 — Ciberseguridad
Repositorio: uniscrolliabrain-cloud/agntia-ciberseguridad
Rama de trabajo: campaign/dogfooding-02/ag01
Referencia anterior abreviada: 0e2ef3cd (resolver y verificar SHA completo antes de trabajar; no es pin de artefacto).
Lee README.md y CONTRATOS.md de la campaña común.

## Misión
Recuperar SDK alpha.4 y sus cuatro capacidades C8; verificar tarball, contrato y procedencia; componer puerto de identidad delegada y autorización fresca. No renovar artificialmente catálogo de revisión vencido.

## Identificadores iniciales (no exhaustivos)
security.configuration.evaluate, security.assets.read, security.findings.read, security.jobs.read

## Macroturnos
- MT01: verificar base y exportaciones, localizar deuda concreta, primer commit de código.
- MT02: completar implementación de la misión, tests de contrato y negativos, entregar interfaz/artefactos preliminares a AG11.
- MT03: consumo real reproducible, pruebas de integración y autorización, entregar evidencia a AG11/AG12.
- MT04: corregir regresiones, finalizar PR e informe con SHA completo, comandos, bloqueos y recibos. No declarar producción.

Entrega común: docs/operaciones/2026-12-15/DOGFOODING-02/recepcion/AG01/MT01.md a MT04.md y FINAL.md en campaign/dogfooding-02/cierre del padre. Código en rama propia. No tocar main, ni archivos de otros agentes sin coordinación. Criterio: software ejecutable y evidencia verificable, no solo documentación.
