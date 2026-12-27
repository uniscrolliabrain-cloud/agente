# Lo que ha preparado el servidor

Para la campaña de cierre. Solo hechos comprobados.

Copia recuperada: sí, 26 de diciembre de 2026.

## 1. Copias

- **Hecho el 26 de diciembre de 2026.** La base de producción está en la misma máquina que la app: sí. Antes había un volcado diario de la base, sin archivos.
- Ahora hay una copia diaria, a las 04:15, con las dos bases, los archivos de la app, el trabajo de Agntia Code y los ajustes. Se guardan 7 y solo las ve el administrador.
- Comprobado: recuperada en un Postgres temporal y comparada fila a fila, por tabla y por empresa: 31 tablas y 20.400 filas, todo igual. El Postgres temporal se borró.
- Falta: una copia fuera del servidor. No hay ningún sitio configurado.
- Confirmado el fallo de `apps/server/src/backup.ts`: las copias que hace la propia app no llevan la base. Es el bloque 1.

## 2. Sprints

- **Hecho el 26 de diciembre de 2026.** Planes, propuestas, citas e informes exportados al repositorio privado de la empresa, en una rama con PR abierto. Comparado con lo subido: igual. En la base no se ha borrado nada.
- Las conversaciones no se han exportado: siguen en la base y en su copia.

## 3. Instalación autónoma

- **Hecho el 26 de diciembre de 2026.** Dirección: https://autonoma.agntiapro.com
- Sigue la rama `produccion`, como la app. Versión comprobada: `48cae85b5`.
- Tiene su propio usuario, carpeta, Postgres, base, archivos y servicios. Comprobado con su contraseña y con su usuario de sistema: no entra en las bases de producción ni de la antesala, y los de ellas no entran en la suya.
- Una empresa de prueba y una persona. Claves de sesión y cifrado nuevas. Sin claves de correo, WhatsApp, teléfono ni modelos: el chat no responde, a propósito. Trabajos de fondo apagados.
- Comprobado desde fuera: responde, se entra con la clave buena, y se rechaza la clave mala, el registro y entrar sin sesión.
- Caben las tres: memoria disponible, de 7,4 a 7,3 GB; disco libre, de 197 a 196 GB.
- Pendiente: la variable que la marca como autónoma, cuando exista (bloque 3).

## 4. Claves de la aplicación

- **Hecho el 26 de diciembre de 2026.** Los cuatro secretos `ANDROID_…` están en GitHub. El archivo de firma es PKCS12 y usa la misma contraseña para el almacén y la clave. Comprobado con Java: se abre, firma y la firma se verifica.
- Huella SHA-256 de la firma: `F6:5C:9A:75:0E:65:48:F8:0B:55:F7:13:CA:EB:D6:7D:A0:AA:D6:38:F8:C9:16:0D:5C:DE:F8:14:2B:B9:2A:A3`
- Par VAPID creado en el servidor, sin poner aún en ninguna instalación. Pendiente: los nombres de las variables (bloque 5).
