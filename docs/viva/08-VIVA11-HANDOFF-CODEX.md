# VIVA11 — Vistas

Estado: implementación parcial, no certificada. Leer README, protocolo, visión, contraste, ledger y plan 06 de esta rama. Revisar diff real y consumidores antes de editar.

## Superficie focal
engine/views/workspace-adapter.ts, routes/workspaces.ts

## Prompt de remate
Cerrar inventario exacto de 18 workspaces (no metaapps), preservar UI Lab original, clonar y conectar datos reales. Resolver permisos efectivos, freshness desconocida, estados empty/forbidden/unavailable y validar envelope en cliente. Probar paridad visual y aislamiento.

## Gates
Capturar SHA y baseline local; completar wiring y pruebas focales; ejecutar typecheck, gate y gate:cognition-v2 según superficie, infra:readiness y verify:slice cuando proceda. Registrar comandos, resultados, regresiones y rollback. No afirmar pruebas verdes sin ejecución. No main, despliegue, DB real, credenciales ni bypass RLS. LLM propone, kernel dispone, runtime ejecuta. No sustituir motores existentes. Coordinar cambios compartidos con VIVA01.
