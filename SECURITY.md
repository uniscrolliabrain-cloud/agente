# Seguridad

## Modelo de confianza

La identidad autenticada y la pertenencia empresarial se resuelven en el servidor. El kernel decide la autorización; los modelos, documentos, SDK y resultados externos no tienen autoridad por sí mismos. El runtime controla la idempotencia, las aprobaciones y la evidencia de efectos. Las credenciales y los pins de artefactos proceden de configuración de confianza.

Las garantías de aislamiento, revocación, persistencia y recuperación deben verificarse en el entorno específico. El modo sample, los mocks y PGlite no certifican producción ni RLS en PostgreSQL.

## Reportar una vulnerabilidad

Utiliza un canal privado autorizado por el mantenedor. Si GitHub habilita el reporte privado de vulnerabilidades, puede usarse ese mecanismo; no se presume que esté habilitado. Evita publicar secretos, datos personales o pruebas destructivas en issues. Indica versión/SHA, componente, impacto, pasos mínimos de reproducción en entorno aislado y mitigaciones sugeridas.

## Respuesta y corrección

Reproducir con datos sintéticos, limitar exposición, preservar evidencia, corregir y verificar regresiones antes de activar. Rotar credenciales mediante el operador autorizado si procede. No declarar plazos de respuesta ni versiones soportadas que no hayan sido acordados.

Consulta [Kernel](docs/07-KERNEL.md), [Configuración](docs/06-CONFIGURACION.md) y [Operaciones](docs/14-OPERACIONES.md).
