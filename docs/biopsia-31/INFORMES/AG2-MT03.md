# AG2 — MT03 — Integridad transicional

Estado: parcial, no certificado.

- [57e96d48](https://github.com/uniscrolliabrain-cloud/agente/commit/57e96d48ee5b9e81dda4ab5dd76f63697ab777d2): reserva idempotente fail-closed si faltan listado, transacción o lock; filtro tenant en fallback de listado. Cambio deliberado de compatibilidad: callers sin lock ahora fallan; coordinador debe comprobar wiring y dobles de prueba.
- [f7e5fcaf](https://github.com/uniscrolliabrain-cloud/agente/commit/f7e5fcaf8147a3b941aa2e8debdf88f87a700af4): export snapshot verifica ámbito, límite de thoughts y estructura; usa transacción disponible. No garantiza aislamiento repeatable-read sin contrato del adaptador.

Leídos contexto central, propiedad, protocolo, adenda, arqueología, MT03 e informes MT01/02. No completada lectura de las 30 biopsias ni contraste histórico adicional (CORE01–10 ya ancestros según mapa; NO_EVALUADO por ruta). Se preserva validación previa de replay y reglas, sin duplicarlas. Pruebas y typecheck no ejecutados (API). Pendientes concurrencia real, precedencia, referencias externas, CAS import y compatibilidad de exportaciones. Sin merge ni cambios fuera de propiedad. No se afirma cierre.
