# VIVA05 — Fast y Equipo

Estado: implementación parcial, no certificada. Leer README, protocolo, visión, contraste, ledger y plan 06 de esta rama. Revisar diff real y consumidores antes de editar.

## Superficie focal
engine/agents/personas/conversation-profile.ts

## Prompt de remate
Reconciliar roster canónico con instancias persistidas. Conectar selección autorizada al runtime Fast y chat de Equipo; mantener permisos fuera de personalidad. Probar actor, tenant, perfil inactivo y conversación persistente.

## Gates
Capturar SHA y baseline local; completar wiring y pruebas focales; ejecutar typecheck, gate y gate:cognition-v2 según superficie, infra:readiness y verify:slice cuando proceda. Registrar comandos, resultados, regresiones y rollback. No afirmar pruebas verdes sin ejecución. No main, despliegue, DB real, credenciales ni bypass RLS. LLM propone, kernel dispone, runtime ejecuta. No sustituir motores existentes. Coordinar cambios compartidos con VIVA01.
