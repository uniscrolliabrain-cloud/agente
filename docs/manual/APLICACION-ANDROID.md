# Instalar AgntiaPro

## Desde el navegador

1. Abre la instalación HTTPS de AgntiaPro en Chrome para Android.
2. Entra en tu espacio y pulsa **Instalar aplicación**. Si Chrome ofrece la instalación desde su menú, puedes usar también esa opción.
3. El icono abre el espacio a pantalla completa con la misma web. Si no hay conexión verás una pantalla genérica. Se mantiene la comprobación de versiones al volver a la app.

Una instalación autónoma usa su marca publicada. En una instalación compartida el icono y el nombre de la app son los de AgntiaPro. Dentro se ve la marca de la empresa activa.

## Avisos

En **Ajustes**, pulsa **Activar avisos del navegador** y acepta el permiso. Si la instalación no tiene VAPID o el navegador no ofrece Web Push, la opción queda oculta. Al tocar un aviso se abre la bandeja de AgntiaPro. En la pantalla bloqueada solo aparece que tienes algo pendiente. Puedes desactivarlos desde Ajustes o salir de la cuenta.

Para habilitarlos, la instalación debe utilizar sesiones locales y tener `WEB_PUSH_VAPID_SUBJECT`, `WEB_PUSH_VAPID_PUBLIC_KEY` y `WEB_PUSH_VAPID_PRIVATE_KEY`. No expongas la clave privada en el repositorio. La entrega usa las preferencias vigentes, la membresía y la sesión que dio el permiso. No reenvía avisos históricos. Un envío que falla queda en la bandeja de la app.

## APK y Google Play

- **Android App** es el workflow manual para construir el APK y el AAB. Su origen por defecto es `https://app.agntiapro.com`. Para una instalación autónoma, introduce su origen HTTPS.
- El artefacto `android-ensayo` contiene APK y AAB de ensayo. Si están las cuatro claves Android de GitHub, también se genera `android-distribucion` con los binarios firmados. Para publicar una versión preliminar en GitHub, activa **Publicar los binarios firmados** al lanzar el workflow.
- Descarga `app-release.apk` desde esa versión preliminar. El teléfono puede pedir permiso para abrirlo. `app-release.aab` se usa para la publicación en Google Play.
- El servidor necesita `ANDROID_ASSET_LINKS_SHA256` con las huellas SHA-256 indicadas por el certificado de firma. La ruta `/.well-known/assetlinks.json` publica el vínculo con `com.agntiapro.android`. Para una versión distribuida por Google Play usa también la huella de su certificado de firma de aplicaciones. Si falta el vínculo, Android puede abrir el sitio con la barra del navegador.

### Comprobación en el teléfono

Con el APK firmado y el vínculo instalado, abre la app. Prueba acceso local y con Google según la instalación, atrás, un enlace externo, micrófono, cámara, selector de archivos y un aviso de ensayo. Haz la prueba con tu cuenta de ensayo. El emulador del workflow comprueba el arranque en Chrome y guarda una captura. La comprobación de esas funciones en el teléfono es aparte.
