# AgntiaPro — Audio multitarea: conversación con agentes y multimedia simultánea
Fecha: 2026-12-03. Estado: requisito de producto y plan de validación; NO implementado ni certificado.

## Experiencia requerida
Mientras una persona conversa por voz con LAIA u otro agente, puede continuar escuchando Spotify, YouTube, audiolibros u otras aplicaciones; también puede seguir viendo vídeo en YouTube o Prime Video. La conversación no debe exigir abandonar la aplicación o interrumpir necesariamente el contenido. Ofrecer controles independientes para volumen de voz del agente, micrófono/monitorización si aplica y multimedia cuando el sistema operativo lo permita; ducking opcional, recuperación del volumen, mezcla simultánea y perfiles conversación prioritaria / multimedia prioritaria / simultáneo. No prometer control por aplicación donde no esté autorizado o soportado.

## Separación de responsabilidades
- Cliente/dispositivo: captura y reproducción, audio focus/session, mezcla, salida, ducking, latencia, Bluetooth/auriculares, interrupciones y controles accesibles.
- Sesión conversacional: streaming STT/TTS, barge-in, turnos y estado de voz; Fast comunica y representa, sin atribuirse control arbitrario sobre apps ajenas.
- Kernel/runtime: solo intervienen para operaciones empresariales protegidas solicitadas durante la conversación; los ajustes locales de volumen no son SOPs empresariales ni deben pasar por Slow/Kernel.
- Slow: puede proponer acciones de negocio a partir de conversación; autoridad y ejecución siguen el circuito canónico Slow propone → Kernel valida → Runtime ejecuta → Fast comunica.
- UX: ajustes persistentes por usuario/dispositivo, indicadores de micrófono, privacidad, salida activa y controles independientes disponibles. No inventar capacidades del SO.

## Restricciones y compatibilidad
Auditar Android, iOS, web y escritorio por separado. Web: políticas de autoplay, permisos de micrófono y audio focus limitado; no controlar volumen de otras pestañas/apps sin API/autorización. Android: audio focus y restricciones de volumen por aplicación/fabricante; iOS: categorías y opciones AVAudioSession, restricciones sobre audio de terceros. DRM y plataformas como Prime Video no conceden por defecto control de su reproducción/volumen. Verificar comportamiento real de Spotify, YouTube, reproductores de audiolibros y vídeo, con y sin auriculares, y en segundo plano.

## Campaña técnica propuesta, sin modificar código aún
A0 inventario: localizar apps/web, clientes móviles/escritorio si existen, chat/voz, TTS/STT, settings, permisos y pruebas. Registrar rutas, SHAs y capacidades reales; distinguir demo de integración.
A1 contrato UX/audio: preferencias, perfiles de mezcla, volumen de agente, ducking cuando sea posible, estados de sesión y fallback cuando el SO impida mezclar/controlar audio ajeno.
A2 prototipo por plataforma: conversación continua + reproducción multimedia externa, sin APIs privadas ni saltos de DRM.
A3 robustez: interrupciones, llamadas, notificaciones, Bluetooth, auriculares, cambios de salida, mute, privacidad, accesibilidad, reconexión y latencia.
A4 certificación: matriz plataforma × aplicación × primer/segundo plano × dispositivo de salida; evidencia de mezcla, continuidad, volúmenes y recuperación. GO/NO_GO por plataforma, sin declarar soporte universal.

## Criterios de aceptación
1. Usuario conversa por voz sin que la app externa deba cerrarse.
2. Cuando el sistema lo permita, multimedia y voz son audibles simultáneamente; si no, UX explica la limitación.
3. Volumen de voz del agente ajustable de forma independiente dentro de AgntiaPro; control externo solo donde el SO lo soporte.
4. Ducking opcional y reversible, sin cambios permanentes involuntarios.
5. Vídeo permanece visible y reproducible en escenarios permitidos (multiventana/PiP/segundo plano según plataforma y app).
6. Micrófono y permisos transparentes; no capturar ni transcribir contenido de otras apps sin consentimiento y soporte explícito.
7. No confundir propuesta documental con implementación certificada.

## Encaje con DOGFOODING
Probar primero con cuentas/dispositivos propios mientras se usan workspaces empresariales y agentes por voz; registrar incidencias y matriz de compatibilidad. Posteriormente parametrizar por usuario/tenant las preferencias y permisos empresariales, sin convertir el volumen local en recurso multitenant ni mezclar sesiones.
