# VIVA10 — Integraciones

Estado: implementación parcial, no certificada. Leer README, protocolo, visión, contraste, ledger y plan 06 de esta rama. Revisar diff real y consumidores antes de editar.

## Superficie focal
engine/security-v2/sdk-adapter.ts

## Prompt de remate
Inspeccionar tarball fijado y contrato de delegación antes de imponer igualdad de IDs. Integrar registro y ruta gobernada, simular transporte, verificar recibos y revocación. No activar proveedores reales.

## Gates
Capturar SHA y baseline local; completar wiring y pruebas focales; ejecutar typecheck, gate y gate:cognition-v2 según superficie, infra:readiness y verify:slice cuando proceda. Registrar comandos, resultados, regresiones y rollback. No afirmar pruebas verdes sin ejecución. No main, despliegue, DB real, credenciales ni bypass RLS. LLM propone, kernel dispone, runtime ejecuta. No sustituir motores existentes. Coordinar cambios compartidos con VIVA01.
