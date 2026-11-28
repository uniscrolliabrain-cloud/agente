# VIVA07 — Semántica

Estado: implementación parcial, no certificada. Leer README, protocolo, visión, contraste, ledger y plan 06 de esta rama. Revisar diff real y consumidores antes de editar.

## Superficie focal
ontology-instance-validation.ts, capabilities/registry.ts

## Prompt de remate
Instanciar dominios y relaciones desde manifest aprobado, conservar ontología cromática. Persistir versiones y referencias, resolver capacidades por tenant sin confundir disponibilidad con autorización. Probar duplicados, referencias, caché y consumidores.

## Gates
Capturar SHA y baseline local; completar wiring y pruebas focales; ejecutar typecheck, gate y gate:cognition-v2 según superficie, infra:readiness y verify:slice cuando proceda. Registrar comandos, resultados, regresiones y rollback. No afirmar pruebas verdes sin ejecución. No main, despliegue, DB real, credenciales ni bypass RLS. LLM propone, kernel dispone, runtime ejecuta. No sustituir motores existentes. Coordinar cambios compartidos con VIVA01.
