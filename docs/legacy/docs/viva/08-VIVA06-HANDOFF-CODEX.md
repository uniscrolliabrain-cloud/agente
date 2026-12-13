# VIVA06 — Compilador

Estado: implementación parcial, no certificada. Leer README, protocolo, visión, contraste, ledger y plan 06 de esta rama. Revisar diff real y consumidores antes de editar.

## Superficie focal
scripts/lib/viva-owner-preflight.ts, engine/tenant.ts

## Prompt de remate
Reutilizar provision-vertical-slice y agency-bootstrap. Verificar UUID del owner existente, no cambiar primary implícitamente, preservar histórico y ACME. Manifest con procedencia, dry-run, reserva atómica, reconciliación de commit incierto, activación e hidratación. Probar dos tenants y rollback sin producción.

## Gates
Capturar SHA y baseline local; completar wiring y pruebas focales; ejecutar typecheck, gate y gate:cognition-v2 según superficie, infra:readiness y verify:slice cuando proceda. Registrar comandos, resultados, regresiones y rollback. No afirmar pruebas verdes sin ejecución. No main, despliegue, DB real, credenciales ni bypass RLS. LLM propone, kernel dispone, runtime ejecuta. No sustituir motores existentes. Coordinar cambios compartidos con VIVA01.
