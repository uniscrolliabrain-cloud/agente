# AG04 — Clientes
Repositorio: uniscrolliabrain-cloud/agntia-clientes
Rama de trabajo: campaign/dogfooding-02/ag04
Referencia anterior abreviada: b2afd039 (resolver y verificar SHA completo antes de trabajar; no es pin de artefacto).
Lee README.md y CONTRATOS.md de la campaña común.

## Misión
Integrar paquete final con CaseOpeningService, repositorio PG y host de confianza; comprobar idempotencia, autorización y reconciliación; no habilitar mutaciones sin permiso.

## Identificadores iniciales (no exhaustivos)
clientes.case.read, clientes.case.prepare, clientes.case.open, clientes.case.reconcile

## Macroturnos
- MT01: verificar base y exportaciones, localizar deuda concreta, primer commit de código.
- MT02: completar implementación de la misión, tests de contrato y negativos, entregar interfaz/artefactos preliminares a AG11.
- MT03: consumo real reproducible, pruebas de integración y autorización, entregar evidencia a AG11/AG12.
- MT04: corregir regresiones, finalizar PR e informe con SHA completo, comandos, bloqueos y recibos. No declarar producción.

Entrega común: docs/operaciones/2026-12-15/DOGFOODING-02/recepcion/AG04/MT01.md a MT04.md y FINAL.md en campaign/dogfooding-02/cierre del padre. Código en rama propia. No tocar main, ni archivos de otros agentes sin coordinación. Criterio: software ejecutable y evidencia verificable, no solo documentación.
