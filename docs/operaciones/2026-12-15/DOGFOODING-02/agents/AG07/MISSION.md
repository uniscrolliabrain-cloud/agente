# AG07 — Google e integraciones
Repositorio: uniscrolliabrain-cloud/agente
Rama de trabajo: campaign/dogfooding-02/ag07
Referencia anterior abreviada: d7426827 (resolver y verificar SHA completo antes de trabajar; no es pin de artefacto).
Lee README.md y CONTRATOS.md de la campaña común.

## Misión
Preservar convergencia #114; comprobar búsqueda y lectura gobernadas de Drive 2.0.0, pin nativo, permisos, revocación y cancelación; aceptación real solo con cuenta autorizada y sin exfiltrar contenido.

## Identificadores iniciales (no exhaustivos)
search_drive_files, read_drive_file

## Macroturnos
- MT01: verificar base y exportaciones, localizar deuda concreta, primer commit de código.
- MT02: completar implementación de la misión, tests de contrato y negativos, entregar interfaz/artefactos preliminares a AG11.
- MT03: consumo real reproducible, pruebas de integración y autorización, entregar evidencia a AG11/AG12.
- MT04: corregir regresiones, finalizar PR e informe con SHA completo, comandos, bloqueos y recibos. No declarar producción.

Entrega común: docs/operaciones/2026-12-15/DOGFOODING-02/recepcion/AG07/MT01.md a MT04.md y FINAL.md en campaign/dogfooding-02/cierre del padre. Código en rama propia. No tocar main, ni archivos de otros agentes sin coordinación. Criterio: software ejecutable y evidencia verificable, no solo documentación.
