# Lo que hace Claude del servidor

Encargado por el responsable el 26 de diciembre de 2026, para la [campaña de cierre](README.md). Se hace en paralelo a Codex.

**Reglas:** no enciendas agentes ni trabajos de fondo. No borres ni cambies datos de producción. No escribas claves, direcciones internas ni datos de personas en el repositorio, que es público. Si algo puede cortar el servicio, pregunta antes al responsable.

## 1. Copia de la base, recuperada de verdad

Es lo primero: sin esto Codex no pasa nada a producción.

- Mira si `DATABASE_URL` apunta a la misma máquina (di solo sí o no) y si existe alguna copia real de la base. La de la aplicación puede no llevarla: [tema 1 del mapa](../../mapa/MAPA.md#1-copias-de-seguridad-que-se-puedan-recuperar).
- Haz un volcado con `pg_dump` de cada base de producción y una copia de los archivos.
- Recupéralo en una base aparte y compara cuántas filas hay por tabla y por empresa. Después borra solo esa base de prueba, que has creado tú.
- Deja una copia diaria automática, con las últimas 7 guardadas y permisos solo para el administrador. Si hay sitio fuera del servidor ya configurado, llévala también allí; si no, dile al responsable qué hace falta.

## 2. Guardar los sprints

- Exporta los planes, los informes y las propuestas de sprints al repositorio privado de la empresa, en una carpeta con su fecha. No los borres de la base.

## 3. Segunda instalación, la autónoma

- La misma aplicación, con otra carpeta, puerto, usuario de base, base vacía, archivos y servicios. Se puede hacer como la antesala: [publicar.sh](../../../infra/servidor/publicar.sh) con otra configuración, siguiendo la rama `produccion`.
- El usuario de esa base no puede entrar en las otras, y al revés.
- Dirección propia, con certificado. Si no puedes crear el registro del dominio, dile al responsable exactamente cuál poner.
- Una sola empresa, de prueba. Claves de sesión y de cifrado nuevas, nunca las de producción. Sin claves de correo, WhatsApp ni teléfono, para que no pueda enviar nada.
- Trabajos de fondo apagados.
- Comprueba que caben las tres instalaciones: memoria, disco y procesador antes y después.
- Cuando Codex termine el bloque 3, pon la variable que la marca como autónoma. Está en su [handoff](HANDOFF.md).

## 4. Claves para la aplicación

- **Firma de Android.** Créala en el servidor, guarda una copia segura con permisos 600 y ponla en los secretos de GitHub `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` y `ANDROID_KEY_PASSWORD`. Si se pierde, la app no se puede actualizar: dile al responsable dónde está guardada.
- **Avisos.** Crea el par de claves VAPID. Los nombres de las variables los pone Codex en el bloque 5: ponlas en el servidor cuando estén.

## 5. Avisar a Codex

Escribe `docs/pendientes/campana/PREPARACION.md` en la rama `campana/preparacion`, creada desde `antesala`, y actualízalo al terminar cada punto. Solo hechos: qué está hecho, cuándo y cómo se comprobó; la dirección pública de la instalación autónoma y la huella SHA-256 de la firma, que son públicas. Nada más.

La frase que Codex busca es: «Copia recuperada: sí», con la fecha.
