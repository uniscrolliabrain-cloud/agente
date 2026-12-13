# VIVA08 — Propagación

Estado: implementación parcial, no certificada. Leer README, protocolo, visión, contraste, ledger y plan 06 de esta rama. Revisar diff real y consumidores antes de editar.

## Superficie focal
cognition/v2/projector.ts

## Prompt de remate
Verificar guard de revocación, transacciones y replay, activar consumidores por tenant mediante configuración existente. Probar dependencias revocadas, edges, cursor, dead letter y evidencia VIVA03. No alterar física cromática.

## Gates
Capturar SHA y baseline local; completar wiring y pruebas focales; ejecutar typecheck, gate y gate:cognition-v2 según superficie, infra:readiness y verify:slice cuando proceda. Registrar comandos, resultados, regresiones y rollback. No afirmar pruebas verdes sin ejecución. No main, despliegue, DB real, credenciales ni bypass RLS. LLM propone, kernel dispone, runtime ejecuta. No sustituir motores existentes. Coordinar cambios compartidos con VIVA01.
