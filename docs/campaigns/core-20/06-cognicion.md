# Aspecto 06 — Cognición Slow y razonamiento operativo
Base: core-05 @ 00fbba2cbed6c3fc4983d9df04b35f1fdf33181d. Rama campaign/core-06-cognicion.
Fuente: audit/product-completion-20:docs/audit-product-completion-20/06.md.
Estado: implementación parcial publicada; pendiente de validación ejecutable. No fusionar.

| PS | Hallazgo y verificación estática | Cambio | Commit |
|---|---|---|---|
| 01 | L24: slow.ts guardaba output antes de comprobar subset de evidencia | Mover comprobación antes del UPDATE; preservar fence y digest | 04b2e501 |
| 02 | L04: ruta /slow filtraba card/memory y enviaba 0 o >30 a schema min1/max30 | 409 explícito, sin truncar ni admitir job inválido | 57da76f3 |
| 03 | L19/L23: presión de lane agotaba intentos; JSON inválido, contexto excesivo y capture ausente se reintentaban | Devolver intento ante saturación/cuota, próximo día UTC para cuota, terminal para SyntaxError y configuración/contexto; mantener cargo de shutdown incierto | 465b4610, 69448cc4 |

## Pruebas nuevas
tests/core-06/fabricated-evidence.test.ts (1), slow-admission.test.ts (2), slow-retries.test.ts (3). Se escribieron antes del cambio en commits separados por limitación del conector de contenidos. No se ejecutaron: rojo esperado por inspección, verde no demostrado. PS-03 usa fallo de lane inyectado; complementar con saturación real y cuota durable, no considerarlo certificación.

## Handoff de validación
En clon completo, Node 22, pnpm instalado, ejecutar cada test contra su commit de test anterior al fix (e0704500, f5511172, 9125f9b4), luego contra HEAD. Usar worktree temporal o checkout separado; no reescribir rama publicada.
Comando: npx tsx --import ./tests/setup.ts --test --test-timeout=120000 --test-force-exit tests/core-06/*.test.ts
Typecheck: npx tsc --noEmit -p .
Regresiones: tests/trans02-slow-dependencies.test.ts, tests/cognition-v2-slow-lanes.test.ts, tests/cognition-v2-http.test.ts, tests/cognition-v2-faults.test.ts, tests/trans02-slow-observation.test.ts y consumidores localizados con grep.
Suite completa: npx tsx --import ./tests/setup.ts --test --test-timeout=30000 --test-force-exit "tests/**/*.test.ts"
Revisar especialmente tests existentes que esperen reintentos ante configuración ausente o errores JSON. No cambiar expectativas sin justificar. Revisar si SyntaxError debe tiparse exclusivamente en provider.infer para evitar clasificar errores internos como output inválido. Validar SQL attempts-$7 en PGlite/PG y reloj UTC real de lane frente al reloj inyectado de cola. Cuota configurada a cero puede quedar esperando indefinidamente: configuración inválida requiere decisión/readiness. Validar reanudación después de medianoche y presión repetida, fence concurrente y cancelación. No certificar sin evidencia.

## Residuales
L03/L05/L06/L07/L09: productor selectivo durable, bootstrap longitudinal y origen tipado; no montar bridge con verifier permisivo.
L11/L13/L15/L21/L22/L23: backlog, fairness, lease total, shutdown con prueba de no despacho, separación preflight/dispatch, breaker distribuido, cuota y estado de espera visible. No duplicar TaskWorker.
L17: segmento faltante es hipótesis; verificar manifest antes de cambiar. L18: digest fresco y carrera revocación/commit.
L20/L34: egress y registro exacto de prompt. L26: plazo de classifier. L30/L31/L32/L33: recibos empresariales, handoff operativo, contexto profesional y aprendizaje. L35/L36: estado individual y readiness.
L01/L02/L08/L10/L12/L14/L16/L25/L27/L28/L29: preservar protecciones y certificar integración; no quitar shared RLS gate ni añadir tenants.
L24 histórico: outputs inválidos previamente guardados requieren política de retención/limpieza; no se migran datos aquí.
Dependencias 01/02/03/04/05/07/08/09/10/11/12/13/16/19/20. Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica.
No se ejecutaron pruebas, typecheck, despliegues ni proveedores. No declarar aspecto terminado.
