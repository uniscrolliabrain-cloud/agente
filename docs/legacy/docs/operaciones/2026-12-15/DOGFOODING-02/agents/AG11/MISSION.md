# AG11 — Instalación y composición
Repositorio: uniscrolliabrain-cloud/agente
Rama de trabajo: campaign/dogfooding-02/ag11
Referencia anterior abreviada: d7426827 (resolver y verificar SHA completo antes de trabajar; no es pin de artefacto).
Lee README.md y CONTRATOS.md de la campaña común.

## Misión
Dueño exclusivo de capability-installations.ts, app.ts composición, entrypoints API/worker, dependencias raíz, vendor y pins. Integrar factories y artefactos reales entregados por AG01–10; validar manifiestos, digest y procedencia, reemplazar legados sin duplicar, staging y pruebas de arranque. No crear pins ficticios ni activar ports de prueba en producción.

## Identificadores iniciales (no exhaustivos)
34 candidatos iniciales, inventario no exhaustivo

## Macroturnos
- MT01: verificar base y exportaciones, localizar deuda concreta, primer commit de código.
- MT02: completar implementación de la misión, tests de contrato y negativos, entregar interfaz/artefactos preliminares a AG11.
- MT03: consumo real reproducible, pruebas de integración y autorización, entregar evidencia a AG11/AG12.
- MT04: corregir regresiones, finalizar PR e informe con SHA completo, comandos, bloqueos y recibos. No declarar producción.

Entrega común: docs/operaciones/2026-12-15/DOGFOODING-02/recepcion/AG11/MT01.md a MT04.md y FINAL.md en campaign/dogfooding-02/cierre del padre. Código en rama propia. No tocar main, ni archivos de otros agentes sin coordinación. Criterio: software ejecutable y evidencia verificable, no solo documentación.
