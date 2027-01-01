# Auditoría reencuadrada: coherencia de la inteligencia distribuida de AgntiaPro

**Estado:** revisión arquitectónica y metodológica.  
**Base:** `main` en `5cfb4031225fe37275a2e1b1172310ee9a09b7f7`.  
**Alcance:** documentación únicamente. No se modifica código productivo ni se declara ningún defecto nuevo como confirmado sin evidencia reproducible.

## Aviso sobre la auditoría anterior

La rama `audit/coherencia-ui-agentica-runtime` partía de una base antigua y utilizaba un modelo demasiado lineal: UI → Kernel → Runtime → recibo. Ese modelo no representa adecuadamente la arquitectura distribuida de AgntiaPro. Sus 35 puntos no deben utilizarse como backlog de bugs ni como instrucciones de refactorización. Esta revisión los sustituye como marco de interpretación.

## Modelo correcto de análisis

AgntiaPro es una inteligencia distribuida de tenant: humanos, LAIA, agentes efímeros, departamentos, aplicaciones, capacidades, procesos, memoria, conocimiento y servicios externos cooperan mediante contratos y autoridad compartidos.

- La cognición puede estar distribuida y tener varias superficies y ritmos.
- Los departamentos son composiciones de SOPs, capacidades, contexto y agentes; no necesariamente runtimes independientes.
- Las personas/agentes representados no son automáticamente principales autorizados.
- La UI puede ofrecer varias vistas del mismo sistema sin ser una fuente de verdad.
- Kernel y Runtime tienen responsabilidades diferenciadas, pero no constituyen una tubería única por la que deba pasar todo dato o evento.
- Los ledgers, eventos, memorias y proyecciones pueden ser distintos si sus contratos y relaciones están claros.

## Documentos

- [Modelo arquitectónico y vocabulario](./01-MODELO-ARQUITECTONICO.md)
- [Relectura y retirada de los hallazgos anteriores](./02-RECLASIFICACION-HALLAZGOS.md)
- [Método de auditoría y matriz de verificación](./03-METODO-Y-VERIFICACION.md)

## Regla de uso por otros agentes

No convertir una hipótesis de auditoría en cambio de código. Primero identificar la intención arquitectónica, propietario del estado, contrato, ruta real, configuración activa y evidencia. Si no se puede demostrar una violación de un invariante aplicable, registrar una pregunta o brecha de cobertura, no un bug.

## Seguridad de cambios

Esta rama contiene documentación. No es una campaña de implementación, no autoriza refactors, migraciones, cambios de flags, cambios de runtime ni merge a `main`.
