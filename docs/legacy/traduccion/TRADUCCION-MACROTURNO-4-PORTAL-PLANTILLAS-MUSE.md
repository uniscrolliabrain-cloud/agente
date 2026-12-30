# Traducción — Macroturno 4: portal público y plantillas (simulación Muse)

2026-12-28. Solo lectura, patchset simulado, nada construido.

## Audit

51 sitios con `lang="es"` o fecha `es` fija entre web y servidor (portal de fichas, HTML de login OAuth, chat servido). Correo: `mail/service.ts` y tipos propios, asuntos generados por agentes o por el usuario, sin catálogo de plantillas de sistema localizado. WhatsApp saliente por cliente Meta real, texto redactado por agente. No hay biblioteca de plantillas i18n: lo que sale fuera lo redacta el modelo o está hardcodeado en español.

## Diagnóstico

Dos naturalezas distintas. **Superficie pública** (portal, login): interfaz para terceros, se cataloga igual que la web, con locale del enlace/visitante (Accept-Language + selector), fechas `Intl`. Es la cara que ve un cliente griego o francés: prioridad alta aunque sean pocos textos. **Mensajes salientes** (correo, WhatsApp, notificaciones): el cuerpo lo redacta el agente en la lengua del destinatario, eso ya funciona por prompt; lo que necesita catálogo es el envoltorio del sistema: asuntos de aviso, pies, botones, textos legales, "por aprobar", recordatorios automáticos.

## Patchset simulado

- Portal/login: claves `portal.*` y `login.*` en el mismo catálogo, `lang` y `dir` dinámicos, fecha por locale del visitante.
- Envoltorio saliente: claves `saliente.*` con locale del destinatario guardado en su ficha; si no consta, lengua de la conversación; nunca la del emisor por defecto.
- Textos legales y de consentimiento: traducción revisada por humano, fuera de la cadena automática.
- Puertas: página pública sin `lang` dinámico; plantilla saliente sin locale de destinatario; texto legal generado sin revisión marcada.

**Gate 4:** informe en chat. Sin "sigue" no hay Macroturno 5.
