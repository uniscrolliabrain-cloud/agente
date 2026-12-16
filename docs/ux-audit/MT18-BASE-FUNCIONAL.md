# MT18 — Base funcional
Rama ux/product-base creada desde main ee57cef032465eab025b33cdf1533e18ee7290cc, después de comprobar ausencia de rama homónima y directorio product en main. Head de implementación 4a926b97dcf8f8230bb9adaddf84085eacec7fb4.
Comparación GitHub: cuatro commits, cuatro archivos añadidos, ninguno existente modificado:
- apps/web/src/product/base/contracts.ts: scope, referencias compuestas con fuente, cobertura, lecturas, intenciones, resultados, puertos desconectados sin éxito ficticio.
- apps/web/src/product/base/language.ts: textos empresariales, cero distinto de desconocido, recuento parcial explícito, admisión distinta de confirmación.
- apps/web/src/product/base/read-controller.ts: control de última lectura, abort, generación y rechazo de respuesta tardía tras cambio de sesión. El consumidor aún debe limpiar estado renderizado y validar respuestas de adaptador.
- apps/web/tests/product-base.test.ts: seis casos de contrato y comportamiento.
No se ejecutaron pruebas ni typecheck: no se localizaron ejecuciones push para el head. No afirmar PASS. Pendiente comprobar contratos con compilador y runner antes de congelarlos definitivamente.
No se tocaron backend, archivos de UX existentes, dependencias, main ni despliegue. Esta base es lógica de frontend, no fuente de autoridad ni persistencia. No se conectó todavía al interfaz. Siguiente MT19: Kanban reutilizable desde esta base, previa verificación de pruebas cuando exista medio de ejecución.
