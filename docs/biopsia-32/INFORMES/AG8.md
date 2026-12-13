# AG8 — Procedure V2 y conexión

Estado: implementación parcial, no certificada. Base 25d5cf5673161941278c7a62c391652e1790cdd2. HEAD c3bf9d3eef23e327f5efbfbe5fc9f2a279f8ca71. Comparación API: 2 commits, 2 archivos asignados exclusivamente.

- 10710d9482008bc902d83ace31ea1be41658bcc8: no convertir excepciones accepted/unknown (code, status u outcome.status) de pasos opcionales en omisión; conserva checkpoint y required.
- c3bf9d3eef23e327f5efbfbe5fc9f2a279f8ca71: binding opcional de generación al entregar token, CAS de refresh incluye generación, membership atribuida fail-closed, consentimiento sin scopes acumulados y scopes efectivos limitados a grant explícito.

## Residuales y convergencia
- El runner retorna unknown sin discriminante contractual local; no interpretar resultados arbitrarios como recibos. En consumidor gobernado, convertir accepted/unknown del envelope contractual a excepción con code outcome_accepted/outcome_unknown antes de retornar datos a runStep. No avanzar checkpoint ni reintentar efectos inciertos sin reconciliación durable. Recibos estructurados y replay deben comprobarse en runner, fuera de propiedad.
- En llamada gobernada sustituir accessToken(owner, connection.id) por accessToken(owner, connection.id, connection.generation) tras rechazar generación null. Mantener compatibilidad de callers legacy hasta integración. CAS no elimina carrera posterior a entrega del token; gate debe revalidar inmediatamente antes de efecto.
- Scope ausente se proyecta vacío de forma conservadora; comprobar compatibilidad OAuth. La recuperación de refresh token anterior y revocación concurrente requieren pruebas adicionales.
- Leídos README/AG8 B32 y README/ADDENDUM/ARQUEOLOGIA/PROPIEDAD/AG3 PROMPT/MT03 B31. Intentos de BIO-02/03/04/07/21/24 por nombre corto devolvieron 404; no se afirma lectura de informes completos. No se recuperaron ramas históricas ya ancestrales.
- Tests y typecheck no ejecutados (solo API). Sin efectos externos, merge ni despliegue. Informe actualizado con CAS blob 8f59b5168d4f6ea056e306e5b5c9bd492102e6cd.
