# B01 · Residuales CORE 01–10 · MT01

Fecha 2026-12-10. Continuación del ledger de Codex `f733c437`.
Base `a3def598`. Rama `plano/b01-residuales-core-01-10`.

## Alcance

Iniciar PS1 y PS2 sobre los P0 de autoridad. No se toca producción
hasta demostrar el rojo del residual en un clon completo/CI.
Las ramas A19, A20, A21 y A01 siguen intactas. Antes del arreglo
coordinar el fichero caliente app.ts con A19/A21; integrar por separado.

## Diagnóstico inicial

| ID | Evidencia actual | Estado / siguiente |
| --- | --- | --- |
| CORE01 R01 | app.ts authorizeEffect: getById.catch(() => null); membership válida permite ausente | Vivo por lectura; regresión escrita, CI pendiente |
| CORE01 R02 | actions.ts run: puerto opcional, fallback [owner] si faltan signers | Vivo por lectura; verificar registro durable y binding |
| CORE01 R03 | actions.ts decide valida revisión v2; run valida conexión y CAS status/hash | Vivo por lectura; probar alteración tras aprobación |
| CORE01 R04 | actions.ts settlement y reconciliador | Revalidar contra CORE03 y asignar, sin duplicar motor |
| CORE01 R05 | kernel/lifecycle.ts: lista vacía => auditChainValid=true | Vivo por lectura; readiness y fence son trabajos distintos |

No se da por completada la matriz de 59 residuales. Restan R06–R11,
CORE02–10 y las pruebas de PostgreSQL real. El plano y las guías
del supervisor se mantienen como especificación. Prioridad R01–R03,
R05 y decisión RLS de CORE02 antes de cerrar B01.

## Prueba R01

`tests/actions/effect-authority-composition.test.ts` usa el arnés C1
de main (createApp + PGlite, dos empresas), UserService, membresías
durables, ActionService y workspace sample reales. Cuatro subcasos:
firmante activo, inactivo, borrado con membresía residual y error de
lectura de identidad. La llamada directa al servicio reproduce la
frontera posterior a admisión HTTP, no una autenticación falsa.
Un spy del workspace conserva el efecto sample y cuenta despachos;
no se invoca proveedor externo. Solo se inyecta la lectura fallida.
El test exige éxito del activo y cero efectos de los otros tres.

Se espera rojo en borrado y lectura fallida, **no observado todavía**.
No se cambia código para saltarse la fase roja. PR de borrador para CI.
Tras confirmar logs, arreglo mínimo: distinguir composición gobernada
y compatibilidad legacy explícita; una membresía durable jamás sustituye
la identidad verificada. Un error de lectura debe denegar. Revalidar
los tests legacy sin membresía antes de modificar su compatibilidad.
No inventar aprobador, no ampliar allow, no tocar configuración real.

## Continuación

1. Confirmar CI y caso exacto rojo; arreglar R01 y verificar suite completa.
2. R02: procedencia firmantes, registro durable y sin fallback de owner
   en gobernado. R03: revisión exacta antes del efecto, incluso diferido.
3. R05 y CORE02 RLS: evaluar alcance real; no activar migraciones/flags.
4. Completar matriz de residuales y asignar los solapamientos a A/J.
5. Gates dedicados y CI por SHA, informe y actualización del ledger.

No hay merge ni despliegue. Pruebas y documentación únicamente.

## MT03 · R01 rojo demostrado y arreglo mínimo

CI [48576276364](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48576276364),
job 149257526185, SHA 1e2a1185: 1583 tests, 1550 pass, 3 fail
(dos subtests y su padre), 25 skip, 5 TODO. Active e inactive pasan.
Deleted y read-failure devuelven succeeded en vez de failed.
Typechecks raíz, web y worker verdes. Ningún fallo adicional en suite.

Cambio EFFECT_APPROVER_IDENTITY_V1 en app.ts: el error de lectura ya
no se convierte en ausencia tolerada; una membresía durable exige
identidad activa comprobada. El fallback sin membresías durables queda
limitado a composición legacy y sample/session. No se altera PDP,
store, contrato C5 ni runner. R02 (firmantes vacíos) y R03 (revisión)
siguen separados en PR #59. No se reclama cobertura de estos aquí.

Coordinación: A19 #55 y A21 #57 también tocan app.ts, pero sus bloques
son distintos; revisar combinación y repetir CI antes de integrar.
R01 fix publicado, verde pendiente. No merge ni deploy.
