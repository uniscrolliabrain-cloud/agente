# Seguridad

## Modelo de confianza

La identidad autenticada y la pertenencia empresarial se resuelven en el servidor. El kernel decide la autorización; los modelos, documentos, SDK y resultados externos no tienen autoridad por sí mismos. El runtime controla la idempotencia, las aprobaciones y la evidencia de efectos. Las credenciales y los pins de artefactos proceden de configuración de confianza.

Las garantías de aislamiento, revocación, persistencia y recuperación deben verificarse en el entorno específico. El modo sample, los mocks y PGlite no certifican producción ni RLS en PostgreSQL.

## Reportar una vulnerabilidad

Utiliza un canal privado autorizado por el mantenedor. Si GitHub habilita el reporte privado de vulnerabilidades, puede usarse ese mecanismo; no se presume que esté habilitado. Evita publicar secretos, datos personales o pruebas destructivas en issues. Indica versión/SHA, componente, impacto, pasos mínimos de reproducción en entorno aislado y mitigaciones sugeridas.

## Límites de las pruebas

Las comprobaciones de seguridad se realizan únicamente en sistemas y cuentas autorizados, preferentemente con datos sintéticos. No probar aislamiento con información de clientes reales ni provocar efectos externos sin permiso. Una credencial revocada, una referencia caducada o una respuesta incierta requieren tratamiento explícito; no deben convertirse en permisos implícitos. Si se detecta exposición de secretos, comunicarla por el canal privado y coordinar su revocación con el responsable.

## Respuesta y corrección

Reproducir con datos sintéticos, limitar exposición, preservar evidencia, corregir y verificar regresiones antes de activar. Rotar credenciales mediante el operador autorizado si procede. No declarar plazos de respuesta ni versiones soportadas que no hayan sido acordados.

Consulta [Kernel](docs/manual/07-KERNEL.md), [Configuración](docs/manual/06-CONFIGURACION.md) y [Operaciones](docs/manual/14-OPERACIONES.md).

## Superficies de riesgo

| Frontera | Control esperado |
|---|---|
| Sesión y tenant | Identidad, pertenencia y revocación verificadas |
| Propuesta y revisión | Contrato, revisión y política vinculados al contenido |
| Ejecución y proveedor | Autorización, idempotencia y evidencia del resultado |
| Datos y conocimiento | Minimización, alcance, procedencia y retención |
| Paquetes y dependencias | Origen, versión, integridad y composición confiable |
| Computer y navegador | Aislamiento, permisos y límites de ejecución |

Los documentos recuperados y las respuestas externas se tratan como datos, no como instrucciones privilegiadas. La aprobación de una operación no concede permisos generales. Las pruebas deben incluir entradas inválidas y revocación, además del recorrido nominal. No presentar esta política como una certificación independiente.
