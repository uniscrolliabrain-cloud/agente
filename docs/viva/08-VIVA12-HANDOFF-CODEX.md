# VIVA12 — Dogfooding

Estado: implementación parcial, no certificada. Leer README, protocolo, visión, contraste, ledger y plan 06 de esta rama. Revisar diff real y consumidores antes de editar.

## Superficie focal
apps/web/src/api/client.ts

## Prompt de remate
Verificar rechazo de respuestas de sesión anterior, incluyendo errores y demo; revisar streams y uploads. Conectar escenario real al compilador VIVA06 y vistas VIVA11, sin fixtures silenciosos. Probar cambio de tenant, login, revocación, rollback y verify:slice.

## Gates
Capturar SHA y baseline local; completar wiring y pruebas focales; ejecutar typecheck, gate y gate:cognition-v2 según superficie, infra:readiness y verify:slice cuando proceda. Registrar comandos, resultados, regresiones y rollback. No afirmar pruebas verdes sin ejecución. No main, despliegue, DB real, credenciales ni bypass RLS. LLM propone, kernel dispone, runtime ejecuta. No sustituir motores existentes. Coordinar cambios compartidos con VIVA01.
