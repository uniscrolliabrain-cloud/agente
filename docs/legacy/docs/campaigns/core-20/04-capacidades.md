# Aspecto 04 — Capacidades, contratos y registro operativo

Rama `campaign/core-04-capacidades`, base `campaign/core-03-runtime` @ `e9e772ae` (encadenada sobre 01→02→03).
Fuente: [informe 04](https://github.com/uniscrolliabrain-cloud/agente/blob/4a902d45cc6f58dd5fecdc34c3a7902a66cb1bfe/docs/audit-product-completion-20/04.md).
Estado: **4 patchsets aplicados** (P0 A parcial, P0 B parcial, P1 E parcial, C16). No fusionado en `main`.

## Patchsets

| PS | Hallazgos | Verificación previa (test en rojo) | Cambio | Commit |
|---|---|---|---|---|
| PS-01 | C02 colisión de IDs · C03 normalización | **Confirmado, con un caso real:** `refund.issue` lo declaran los workspaces **stripe** y **shopify**; el catálogo plano se quedaba con el último (238 declaraciones, 237 IDs). `register` hacía `Map.set` y sobrescribía cualquier contrato | El contrato se parsea al registrar. Comprobado: no cambia ninguno de los 256 actuales, así que los digests publicados no derivan. El mismo contrato se re-registra sin efecto; uno distinto lanza `CAPABILITY_ID_COLLISION` (en el núcleo, fallo de arranque). El puente no registra IDs declarados por más de un módulo y los avisa al arrancar; el comando sigue disponible dentro de su workspace (los workspaces no tienen executor genérico) | `0bfde5fa` |
| PS-02 | C06 PUT de bundle en modo published | **Confirmado:** en published el owner podía escribir `active` sin publicación ni historial (200), y la siguiente resolución daba `VIVA_DOMAIN_PUBLICATION_DRIFT` | 409 `CAPABILITY_BUNDLE_PUBLICATION_REQUIRED` antes de escribir y dentro de la transacción. Los modos tenant y legacy no cambian | `86052ab0` |
| PS-03 | C14 compatibilidad SOP | **Confirmado:** `sopCompatible` solo comprueba el enum de herramientas; `prepare_email` salía compatible y el compilador de patrones lo publicaba aunque el executor gobernado lo deniega siempre | Los predicados del fence pasan a una función compartida, `governedSopPath()` (`runner`, `direct` o `null`). El catálogo expone `sopGovernedPath` y el estado `not-sop-executable`; el compilador rechaza con `PATTERN_CAPABILITY_NOT_EXECUTABLE`. `sopCompatible` sigue significando "sintaxis válida". Los fences (digest del contrato) no cambian. El fixture de `viva-pattern-integrity` usaba `requiresApproval: true` como "cambio cualquiera" y ahora usa `description`, porque `requiresApproval` vuelve no ejecutable a `ask_user` | `2ed239e7` |
| PS-04 | C16 fuente de `query_business` en el SOP | **Confirmado:** `source: "sheet"` (errata) consultaba postgres | Si se omite la fuente, se usa postgres (el valor por defecto documentado); si es inválida, `SOP_INVALID_PARAM` antes de tocar ningún backend | `727768e5` |

## Pruebas nuevas

`tests/core-04/`:
- `registry-collisions` (3)
- `bundle-published-mode` (1)
- `sop-governed-path` (2)
- `sop-query-source` (2)

Regresiones dirigidas:
- Capacidades, bundles, publicación, inventario y runner: 341 tests, 339 en verde y 2 skips previos.
- Patrones, SOP e inventario: 331/331.
- `query_business` y SOP: 29/29.

## Evidencia

Local, PGlite, Node 22.23, rama en `727768e5`.

| Comprobación | Resultado |
|---|---|
| `tsc --noEmit -p tsconfig.json` | 0 errores |
| Suite completa (`tsx --test "tests/**/*.test.ts"`) | 1498 tests · 1468 pass · **0 fail** (el resto son skips/todo previos) |
| Incluye los aspectos 01, 02 y 03 | sí (base encadenada) |

## Residuales (no tocados)

- **P0 C, resultados de lectura tipados (C17):** el plan genérico descarta el resultado de una lectura. Hace falta un contrato de resultado con presupuesto y enlace explícito de outputs a inputs. Es diseño de runtime y se coordina con los aspectos 05 y 08.
- **P0 D, alias de acciones y aprobación de un solo uso (C19, C21):** `action:<kind>` frente a los composites `send_email`/`create_calendar_event`, y aprobación consumida por CAS en un único claim. Es un gate obligatorio antes de añadir un handler externo. Va con los aspectos 01, 03 y 16.
- **C08, catálogo contextual:** el planner recibe IDs sin cruzar con handler, rol ni conexión.
- **C12/C13, cobertura del puente:** el puente declara contratos con entradas y salidas vacías. De los 20 de bootstrap, 8 no tienen wrap en `tool-executors`.
- **Esquemas de entrada:** C16 (resto de coerciones `String(...)` en los executors) y C23 (idempotencia real por adapter).
- **C04, digest de contrato:** en modo tenant la selección no fija el digest del contrato; un upgrade del registro cambia su significado sin subir versión.
- **C22/C27:** clasificación real de efectos, y compensación ligada al contrato y al recibo.
- **P1 F/G/H:** reconciliación de FRACTAL, AGNTES e hijos (aspecto 15), comandos de workspace por el runtime (aspecto 17) y observabilidad (aspecto 19).
- **Decisión pendiente:** ID canónico para las operaciones de varios workspaces (por ejemplo `stripe.refund.issue`). Hoy no están en el catálogo plano.

## Dependencias

01 (autoridad en el efecto) · 03 (claims y conciliación) · 05 (SOP) · 08 (outbox) · 12 (compilador) · 15 (hijos) · 16 (proveedores) · 17 (workspaces y UI) · 19 (observabilidad).
