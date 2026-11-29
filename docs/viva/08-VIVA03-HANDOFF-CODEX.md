# VIVA03 — Expediente cognitivo

Estado: implementación parcial, no certificada. Leer README, protocolo, visión, contraste, ledger y plan 06 de esta rama. Revisar diff real y consumidores antes de editar.

## Superficie focal
human-turns.ts, prompts.ts, turn-evidence.ts

## Prompt de remate
Conectar lector a journal y runtime; recuperar respuesta, propuesta Slow, decisión kernel, recibos, propagación y vistas mediante referencias durables. Resolver correlación raíz/runKey por binding persistido. Separar TTL de snapshot y evidencia histórica. Probar revocación, aislamiento y ausencia de evidencia.

## Gates
Capturar SHA y baseline local; completar wiring y pruebas focales; ejecutar typecheck, gate y gate:cognition-v2 según superficie, infra:readiness y verify:slice cuando proceda. Registrar comandos, resultados, regresiones y rollback. No afirmar pruebas verdes sin ejecución. No main, despliegue, DB real, credenciales ni bypass RLS. LLM propone, kernel dispone, runtime ejecuta. No sustituir motores existentes. Coordinar cambios compartidos con VIVA01.
