# AG6-VIDEO — instalación controlada (MT01)

1. Checkout limpio del hijo en b79640ba57dec94799fdbe338c13e75be8f43204.
2. En el padre, ejecutar bash scripts/install-ag6-video.sh /ruta/al/hijo.
3. Revisar y versionar tarball, package.json y lockfile juntos. Registrar SHA256 del tarball como evidencia; no derivar el pin de confianza del propio paquete durante bootstrap.
4. Arrancar el Dockerfile existente del hijo con un volumen persistente independiente por tenant, un único worker, token exclusivo de al menos 32 caracteres y sin claves externas. No publicar el motor en Internet.
5. El SDK parentReadiness verifica disponibilidad autenticada. No es autorización de tenant ni confirma que el volumen sobreviva a reinicios.
6. No montar el router Hono genérico en el padre: su autorización actual no comprueba propiedad de cada proyecto. No exponer herramientas de chat, análisis, exportación ni importación global.
7. MT02/03: implementar preview con referencias autorizadas, snapshot de revisión, claim e idempotencia; resultado accepted mientras se renderiza, unknown ante pérdida de respuesta, confirmed únicamente con artefacto validado. No relanzar automáticamente una mutación incierta. Cancelar polling no cancela FFmpeg.
8. Registrar contrato y ejecutor con installCapabilityPackages y pin C8 de origen confiable; publicar para tenant solo después de comprobar el aislamiento y el circuito gobernado.

Estado: script y SDK comprometidos; instalación, pruebas, persistencia, registro C8 y despliegue no ejecutados/certificados. Ningún gasto externo autorizado.
