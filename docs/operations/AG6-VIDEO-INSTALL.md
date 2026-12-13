# AG6-VIDEO — instalación controlada (MT01)

1. Descargar el ZIP del artefacto agntia-typescript-package del [run 49113271144](https://github.com/uniscrolliabrain-cloud/agntia-video/actions/runs/49113271144), commit 8638a35661460310547fe2053cc4878c27984a05, artifact ID 16675164290. El instalador comprueba el SHA-256 publicado por GitHub del ZIP, no del tarball interno.
2. En el padre, ejecutar bash scripts/install-ag6-video.sh /ruta/al/artefacto.zip. No reconstruir con dependencias flotantes: el hijo carece de lockfile.
3. Revisar y versionar tarball, package.json y lockfile juntos. Registrar SHA256 del tarball como evidencia; no derivar el pin de confianza del propio paquete durante bootstrap.
4. Arrancar el Dockerfile existente del hijo con un volumen persistente independiente por tenant, un único worker, token exclusivo de al menos 32 caracteres y sin claves externas. No publicar el motor en Internet.
5. El SDK parentReadiness verifica disponibilidad autenticada. No es autorización de tenant ni confirma que el volumen sobreviva a reinicios.
6. No montar el router Hono genérico en el padre: su autorización actual no comprueba propiedad de cada proyecto. No exponer herramientas de chat, análisis, exportación ni importación global.
7. MT02/03: implementar preview con referencias autorizadas, snapshot de revisión, claim e idempotencia; resultado accepted mientras se renderiza, unknown ante pérdida de respuesta, confirmed únicamente con artefacto validado. No relanzar automáticamente una mutación incierta. Cancelar polling no cancela FFmpeg.
8. Registrar contrato y ejecutor con installCapabilityPackages y pin C8 de origen confiable; publicar para tenant solo después de comprobar el aislamiento y el circuito gobernado.

Estado: CI del hijo verde (Python, SDK, integración real y pack); instalación padre, persistencia del servicio dedicado, registro C8 y despliegue no ejecutados/certificados. Ningún gasto externo autorizado.
