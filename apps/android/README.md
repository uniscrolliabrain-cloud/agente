# AgntiaPro Android

## MT01 — APK interno

Cliente del monorepo, no runtime alternativo. Reutiliza el build de `@agente/web` mediante Capacitor; Kotlin únicamente para capacidades nativas. La autoridad permanece en Slow → Kernel → Runtime → Fast.

## Secuencia de entrega

1. Auditar cliente HTTP, autenticación, CORS y almacenamiento de sesión; el proxy Vite `/api` es solo de desarrollo y no existe en el APK.
2. Generar proyecto Capacitor Android con versiones compatibles y lockfile reproducible. Empaquetar assets locales, nunca habilitar tráfico HTTP ni navegación arbitraria en la WebView.
3. Compilar APK debug en CI con JDK y Android SDK fijados. Instalar en dispositivo y comprobar login, chat streaming, cambio de empresa, archivos y teclado.
4. Incorporar cámara, micrófono, selector de archivos y notificaciones con consentimiento contextual.
5. Diseñar registro de dispositivo y adaptador de ejecución Android: órdenes acotadas autorizadas por Kernel, vinculadas a tenant/usuario/dispositivo, caducidad, idempotencia, aprobación local y recibo auditable. Denegar por defecto; no aceptar comandos arbitrarios ni credenciales del servidor.
6. Evaluar accesibilidad y automatización de otras apps por separado; no habilitarlas por defecto ni asumir compatibilidad con Google Play. No usar ADB remoto en producción.

## Criterio de aceptación

APK instalable, sesión real, conversación con backend real, aislamiento entre empresas, permisos revocables, sin secretos empaquetados y sin cambios en main. El control de otras apps requiere certificación propia.

## Estado

Rama inicial creada. APK, dependencias, integración y pruebas aún pendientes. No se afirma que exista un binario funcional.
