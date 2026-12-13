# VIVA04 — Observer Gemini

Estado: implementación parcial, no certificada. Leer README, protocolo, visión, contraste, ledger y plan 06 de esta rama. Revisar diff real y consumidores antes de editar.

## Superficie focal
engine/observer/diagnostic-session.ts

## Prompt de remate
Conectar evidencia VIVA03 y proveedor Gemini independiente con corpus versionado, sesiones privadas, autorización antes y después de inferencia, cancelación y cuotas. Aplicación separada sin autoridad de ejecución. Probar revocación y ausencia de herramientas.

## Gates
Capturar SHA y baseline local; completar wiring y pruebas focales; ejecutar typecheck, gate y gate:cognition-v2 según superficie, infra:readiness y verify:slice cuando proceda. Registrar comandos, resultados, regresiones y rollback. No afirmar pruebas verdes sin ejecución. No main, despliegue, DB real, credenciales ni bypass RLS. LLM propone, kernel dispone, runtime ejecuta. No sustituir motores existentes. Coordinar cambios compartidos con VIVA01.
